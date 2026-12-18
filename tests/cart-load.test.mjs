import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { configureCartEndpoint, createCartStore, EMPTY_CART_DATA } from "@shopify/hydrogen";
import { getCartLoadPhase } from "../src/lib/shopify/cart.ts";

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
    return next(specifier, context);
  },
});
const { cartHandlers } = await import("../src/lib/shopify/cart-handlers.ts");
hooks.deregister();

configureCartEndpoint("/api/cart");

// refresh() は Promise を返さないので、実際のストアの再取得が完了するまで待つ。
async function refresh(store) {
  store.refresh();
  assert.equal(getCartLoadPhase("loading", store.getState()), "loading");
  return new Promise((resolve) => {
    const unsubscribe = store.subscribe((state) => {
      if (state.revalidating) return;
      unsubscribe();
      resolve(getCartLoadPhase("loading", state));
    });
  });
}

test("初回の429と空カートを区別し、再試行で空カートを確定できる", async (t) => {
  const store = createCartStore({ initialData: { cart: null } });
  t.after(() => store.destroy());
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 429 }));
  assert.equal(getCartLoadPhase("start", store.getState()), "start");
  assert.equal(await refresh(store), "error");
  assert.equal(store.getState().data.totalQuantity, 0);

  fetch.mock.mockImplementation(async () => Response.json({ cart: null }));
  assert.equal(await refresh(store), "ready");
  assert.equal(store.getState().errors.network.length, 0);
  assert.equal(fetch.mock.callCount(), 2);
});

test("通信失敗後に商品を取得し、以降の再検証の失敗では初回エラーに戻らない", async (t) => {
  const store = createCartStore({ initialData: { cart: null } });
  t.after(() => store.destroy());
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("offline");
  });
  assert.equal(await refresh(store), "error");

  const cart = { ...EMPTY_CART_DATA, id: "gid://shopify/Cart/test", totalQuantity: 2 };
  fetch.mock.mockImplementation(async () => Response.json({ cart }));
  assert.equal(await refresh(store), "ready");
  assert.equal(store.getState().data.totalQuantity, 2);

  fetch.mock.mockImplementation(async () => new Response(null, { status: 502 }));
  await refresh(store);
  assert.equal(getCartLoadPhase("ready", store.getState()), "ready");
  assert.equal(store.getState().data.totalQuantity, 2);
});

test("カートなしは正常な空データを返し、GraphQL エラーは詳細を公開せずに502を返す", async (t) => {
  const storefrontClient = {
    requestContext: { markResponseAsPersonalized() {}, i18n: { country: "JP" } },
    graphql: t.mock.fn(async () => ({ errors: [{ message: "upstream error" }], headers: new Headers() })),
  };
  const url = "https://example.com/api/cart";
  const empty = await cartHandlers.get({ request: new Request(url), storefrontClient });
  assert.deepEqual(empty.data, { cart: null });
  assert.equal(storefrontClient.graphql.mock.callCount(), 0);

  const request = new Request(url, { headers: { cookie: "cart=test" } });
  const failed = await cartHandlers.get({ request, storefrontClient });
  assert.equal(failed.status, 502);
  assert.equal(failed.error.code, "cart_load_failed");
  assert.doesNotMatch(JSON.stringify(failed), /upstream error/);
  assert.match(new Headers(failed.headers).get("cache-control"), /no-store/);
});
