import assert from "node:assert/strict";
import test from "node:test";
import { META, STORE_ENABLED } from "../src/constants.ts";
import { checkBotId, confirmNewsletter, subscribeToNewsletter } from "./server-actions.mjs";

const email = "reader@example.com";
const id = "gid://shopify/Customer/123";
const customer = (marketingState) => ({
  id,
  defaultEmailAddress: { emailAddress: email, marketingState, marketingUpdatedAt: null },
  verification: null,
});

function setup(t, initialState) {
  Object.assign(process.env, {
    VERCEL: "1",
    VERCEL_ENV: "production",
    VERCEL_URL: "store-front-deployment.vercel.app",
    PUBLIC_STORE_DOMAIN: "example.myshopify.com",
    SHOPIFY_ADMIN_CLIENT_ID: "test",
    SHOPIFY_ADMIN_CLIENT_SECRET: "test",
    RESEND_API_KEY: "test",
    CONTACT_EMAIL_FROM: "sender@example.com",
  });
  const store = { customer: initialState ? customer(initialState) : null, mails: [], updates: [], failEmail: false };
  let version = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.redirect, "error");
    if (url.endsWith("/admin/oauth/access_token")) return Response.json({ access_token: "test", expires_in: 600 });
    if (url === "https://api.resend.com/emails") {
      assert.match(options.headers["Idempotency-Key"], /^newsletter\/[0-9a-f]{64}$/);
      if (store.failEmail) return new Response(null, { status: 503 });
      store.mails.push(JSON.parse(options.body));
      return Response.json({ id: "test" });
    }
    assert.equal(url, "https://example.myshopify.com/admin/api/2026-10/graphql.json");
    const { query, variables } = JSON.parse(options.body);
    const { input } = variables;
    const reply = (data) => Response.json({ data });
    if (query.includes("query NewsletterCustomer")) return reply({ customerByIdentifier: store.customer });
    if (query.includes("mutation CreateNewsletterCustomer")) {
      assert.equal(input.emailMarketingConsent.marketingState, "PENDING");
      store.customer = customer("PENDING");
      return reply({ customerCreate: { customer: store.customer } });
    }
    if (query.includes("query NewsletterVerification")) {
      return reply({ customer: variables.id === id ? store.customer : null });
    }
    if (query.includes("mutation SetNewsletterVerification")) {
      assert.equal(input.ownerId, id);
      assert.equal(input.namespace, "$app:newsletter");
      assert.equal(input.key, "verification");
      assert.equal(input.type, "json");
      if (input.compareDigest !== (store.customer.verification?.compareDigest ?? null)) {
        return reply({ metafieldsSet: { metafields: null, userErrors: [{ code: "STALE_OBJECT" }] } });
      }
      store.customer.verification = { compareDigest: String(++version), jsonValue: JSON.parse(input.value) };
      return reply({ metafieldsSet: { metafields: [{ owner: store.customer }], userErrors: [] } });
    }
    assert.match(query, /mutation ConfirmNewsletter/);
    assert.equal(input.customerId, id);
    assert.deepEqual(store.customer.verification.jsonValue, { used: true });
    store.updates.push(input.emailMarketingConsent);
    if (!store.failUpdate) Object.assign(store.customer.defaultEmailAddress, input.emailMarketingConsent);
    return reply({ customerEmailMarketingConsentUpdate: { customer: store.customer, userErrors: [] } });
  });
  return store;
}

function signup(lang = "ja", consent = "agreed") {
  const data = new FormData();
  data.set("email", email);
  data.set("consent", consent);
  data.set("lang", lang);
  return subscribeToNewsletter(data);
}

function codeFrom(mail, prefix = "", origin = `https://${META.domain}`) {
  assert.deepEqual(mail.to, [email]);
  const link = new URL(mail.text.match(/https?:\/\/\S+/)[0]);
  assert.equal(link.origin, origin);
  assert.equal(link.pathname, `${prefix}/newsletter/confirm`);
  assert.equal(link.search, "");
  assert.match(link.hash, /^#123\.[\w-]{43}$/);
  return link.hash.slice(1);
}

test("同意がない場合と EC 無効時は外部に送信しない", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected fetch"));
  assert.equal((await signup("ja", "")).status, STORE_ENABLED ? "consentRequired" : "error");
  if (!STORE_ENABLED) {
    assert.equal((await signup()).status, "error");
    assert.equal(await confirmNewsletter(`123.${"a".repeat(43)}`), "invalid");
  }
  assert.equal(fetch.mock.callCount(), 0);
});

const storeTest = STORE_ENABLED ? test : test.skip;

storeTest("ローカルの確認リンクは localhost:3000 を使う", async (t) => {
  const store = setup(t);
  delete process.env.VERCEL;
  delete process.env.VERCEL_ENV;
  delete process.env.VERCEL_URL;
  checkBotId.mock.resetCalls();
  await signup();
  assert.equal(checkBotId.mock.callCount(), 0);
  codeFrom(store.mails[0], "", "http://localhost:3000");
});

storeTest("BotID の応答が得られなくても確認コードは未使用のまま再試行できる", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  await signup();
  const code = codeFrom(store.mails[0]);
  checkBotId.mock.mockImplementationOnce(async () => {
    throw new Error("BotID unavailable");
  });
  assert.equal(await confirmNewsletter(code), "retry");
  assert.equal(store.updates.length, 0);
  assert.equal(await confirmNewsletter(code), "confirmed");
  assert.equal(store.updates.length, 1);
});

storeTest("Preview の確認リンクは申込時のデプロイ先と言語を使う", async (t) => {
  const store = setup(t);
  process.env.VERCEL_ENV = "preview";
  await signup("en");
  codeFrom(store.mails[0], "/en", "https://store-front-deployment.vercel.app");
});

storeTest("Preview のホストが未設定・不正な場合は仮登録も送信もしない", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  process.env.VERCEL_ENV = "preview";
  delete process.env.VERCEL_URL;
  assert.equal((await signup()).status, "error");
  process.env.VERCEL_URL = "https://example.com/path";
  assert.equal((await signup()).status, "error");
  assert.equal(store.customer, null);
  assert.equal(store.mails.length, 0);
});

storeTest("新規申込は仮登録で、同時に確認しても一度だけ購読に切り替わる", async (t) => {
  const store = setup(t);
  assert.deepEqual(await signup(), { status: "accepted" });
  assert.equal(store.customer.defaultEmailAddress.marketingState, "PENDING");
  const code = codeFrom(store.mails[0]);
  assert.ok(!JSON.stringify(store.customer.verification).includes(code.split(".")[1]));
  assert.equal(await confirmNewsletter(code.replace("123.", "456.")), "invalid");
  assert.equal(await confirmNewsletter(`123.${"a".repeat(43)}`), "invalid");
  assert.equal(store.updates.length, 0);
  const results = await Promise.all([confirmNewsletter(code), confirmNewsletter(code)]);
  assert.deepEqual(results.sort(), ["confirmed", "invalid"]);
  assert.equal(await confirmNewsletter(code), "invalid");
  assert.equal(store.updates.length, 1);
  assert.equal(store.updates[0].marketingState, "SUBSCRIBED");
  assert.equal(store.updates[0].marketingOptInLevel, "CONFIRMED_OPT_IN");
});

storeTest("配信停止は確認まで維持し、再送時には古いリンクを無効にする", async (t) => {
  const store = setup(t, "UNSUBSCRIBED");
  await signup("en");
  await signup("en");
  assert.equal(store.mails.length, 1);
  const old = codeFrom(store.mails[0], "/en");
  store.customer.verification.jsonValue.issuedAt -= 300_000;
  await signup("en");
  assert.equal(await confirmNewsletter(old), "invalid");
  assert.equal(store.customer.defaultEmailAddress.marketingState, "UNSUBSCRIBED");
  assert.equal(await confirmNewsletter(codeFrom(store.mails[1], "/en")), "confirmed");
});

storeTest("期限切れ・宛先変更・配信設定変更後のリンクは無効", async (t) => {
  const store = setup(t, "NOT_SUBSCRIBED");
  await signup();
  const code = codeFrom(store.mails[0]);
  const address = store.customer.defaultEmailAddress;
  address.emailAddress = "other@example.com";
  assert.equal(await confirmNewsletter(code), "invalid");
  address.emailAddress = email;
  address.marketingUpdatedAt = new Date().toISOString();
  assert.equal(await confirmNewsletter(code), "invalid");
  address.marketingUpdatedAt = null;
  store.customer.verification.jsonValue.issuedAt -= 3_600_000;
  assert.equal(await confirmNewsletter(code), "invalid");
  assert.equal(store.updates.length, 0);
});

storeTest("登録済み・配信不能の場合は送信せず、外部への応答は同じにする", async (t) => {
  const store = setup(t, "SUBSCRIBED");
  assert.deepEqual(await signup(), { status: "accepted" });
  store.customer = customer("INVALID");
  assert.deepEqual(await signup(), { status: "accepted" });
  assert.equal(store.mails.length, 0);
  assert.equal(store.customer.verification, null);
});

storeTest("メール送信失敗や同意の反映失敗を成功とせず、再申込で復旧できる", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  store.failEmail = true;
  assert.equal((await signup()).status, "error");
  assert.equal(store.updates.length, 0);
  store.failEmail = false;
  store.customer.verification.jsonValue.issuedAt -= 300_000;
  await signup();
  store.failUpdate = true;
  const first = codeFrom(store.mails[0]);
  assert.equal(await confirmNewsletter(first), "error");
  assert.equal(await confirmNewsletter(first), "invalid");
  store.failUpdate = false;
  await signup();
  assert.equal(await confirmNewsletter(codeFrom(store.mails[1])), "confirmed");
});
