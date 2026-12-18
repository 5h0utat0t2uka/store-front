import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { NextRequest } from "next/server.js";

// Node から実際の Proxy と Hydrogen を読み込む。サイト側の公開設定にかかわらず EC 有効で検証する。
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
    if (specifier === "next/server") return next("next/server.js", context);
    if (specifier === "@/constants") {
      return { url: "data:text/javascript,export const STORE_ENABLED=true,META={name:'Test'}", shortCircuit: true };
    }
    if (specifier.startsWith("@/")) {
      return next(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    if (["./storefront-cookies", "./search", "./listing"].includes(specifier)) return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const { proxy } = await import("../src/proxy.ts");
hooks.deregister();

process.env.CREDENTIAL_USERNAME = "user";
process.env.CREDENTIAL_PASSWORD = "pass";
process.env.PUBLIC_STORE_DOMAIN = "test.myshopify.com";
process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = "test-token";

const origin = "https://store.example.com";
const authorization = `Basic ${Buffer.from("user:pass").toString("base64")}`;
const merchandiseId = "gid://shopify/ProductVariant/1";

function request(path, headers = {}, body, method = "POST") {
  return new NextRequest(new URL(path, origin), { method, headers: { authorization, ...headers }, body });
}

test("カート変更は同一オリジンの JSON と通常のフォームを許可する", async (t) => {
  const cart = { id: "gid://shopify/Cart/test" };
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { cartCreate: { cart, userErrors: [], warnings: [] } } }),
  );
  const body = JSON.stringify({ lines: [{ merchandiseId, quantity: 1 }] });
  for (const url of [origin, "https://store-preview.vercel.app", "http://localhost:3000"]) {
    const headers = { "content-type": "application/json", origin: url, "sec-fetch-site": "same-origin" };
    const response = await proxy(request(`${url}/api/cart`, headers, body));
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).cart, cart);
  }

  // Fetch Metadata がないブラウザからのフォーム送信も、Origin が一致すればリダイレクトを維持する。
  const form = new URLSearchParams({ merchandiseId, quantity: "1" });
  const response = await proxy(request("/api/cart", { origin, referer: `${origin}/products/test` }, form));
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), `${origin}/products/test`);
  assert.equal(fetch.mock.callCount(), 4);
});

test("送信元が不明・不一致の場合は本文を読まず、Cookie を発行せずに 403 を返す", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected fetch"));
  for (const headers of [
    {},
    { origin: "null" },
    { origin: "null", "sec-fetch-site": "same-origin" },
    { origin: "https://other.example.com", "sec-fetch-site": "same-site" },
    { origin: "https://external.example.org", "sec-fetch-site": "cross-site" },
    { origin, "sec-fetch-site": "cross-site" },
    { origin, "sec-fetch-site": "same-site" },
    { origin, "sec-fetch-site": "none" },
    { origin: "https://external.example.org", "sec-fetch-site": "same-origin" },
    { origin: "http://store.example.com" },
    { origin: `${origin}:8443` },
    { origin: `${origin}.example.org` },
    { origin: "https://external.example.org", "x-forwarded-host": "external.example.org" },
  ]) {
    const req = request("/api/cart", headers, new URLSearchParams({ merchandiseId }));
    const response = await proxy(req);
    assert.equal(response.status, 403, JSON.stringify(headers));
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.has("set-cookie"), false);
    assert.equal(req.bodyUsed, false);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("AJAX カートの各操作・言語付き URL・汎用プロキシにも同じ検証を適用する", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ items: [] }));
  for (const path of [
    "/en/api/cart",
    "/api/cart/",
    "/cart/add.js",
    "/en/cart/update.json",
    "/fr-ca/cart/change",
    "/ja/cart/clear.js?from=cart",
    "/cart.js",
    "/cart.json",
    "/__shopify/cart/add.js",
    "/__shopify/en/cart/clear.json",
    "/__shopify/cart%2Fupdate.js",
    "/__shopify/cart/%",
  ]) {
    const response = await proxy(request(path, { "sec-fetch-site": "same-site", cookie: "cart=test" }));
    assert.equal(response.status, 403, path);
  }
  assert.equal(fetch.mock.callCount(), 0);
  const allowed = await proxy(request("/en/cart/add.js", { "sec-fetch-site": "same-origin" }));
  assert.equal(allowed.status, 200);
  assert.equal(fetch.mock.callCount(), 1);
});

test("Basic 認証、カート取得、検索、ページの POST、計測、Webhook の処理を維持する", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected fetch"));
  assert.equal((await proxy(request("/api/cart", { authorization: "" }))).status, 401);
  for (const path of ["/api/cart", "/api/search-suggestions"]) {
    assert.equal((await proxy(request(path, {}, undefined, "GET"))).status, 200);
  }
  assert.equal((await proxy(request("/cart"))).status, 200);
  assert.equal((await proxy(request("/__shopify/api/collect"))).status, 204);
  assert.equal((await proxy(request("/api/revalidate", { authorization: "" }))).status, 200);
  assert.equal(fetch.mock.callCount(), 0);
});
