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
  const store = { customer: initialState ? customer(initialState) : null, mails: [], updates: [], requests: [] };
  let version = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.redirect, "error");
    if (url.endsWith("/admin/oauth/access_token")) return Response.json({ access_token: "test", expires_in: 600 });
    if (url === "https://api.resend.com/emails") {
      const key = options.headers["Idempotency-Key"];
      assert.match(key, /^newsletter\/[0-9a-f]{64}$/);
      store.requests.push({ key, body: options.body });
      const response = await store.onSend?.();
      if (response) return response;
      store.mails.push(JSON.parse(options.body));
      return Response.json({ id: "test" });
    }
    assert.equal(url, "https://example.myshopify.com/admin/api/2026-10/graphql.json");
    const { query, variables } = JSON.parse(options.body);
    const { input } = variables;
    const reply = (data) => Response.json({ data });
    if (query.includes("query NewsletterCustomer")) return reply({ customerByIdentifier: store.customer });
    if (query.includes("mutation CreateNewsletterCustomer")) {
      store.createInput = input;
      assert.match(query, /userErrors\s*\{\s*field\s*\}/);
      const errors = store.onCreate?.();
      if (errors) return reply({ customerCreate: { customer: null, userErrors: errors } });
      store.customer = customer("PENDING");
      return reply({ customerCreate: { customer: store.customer, userErrors: [] } });
    }
    if (query.includes("query NewsletterVerification")) {
      const response = reply({ customer: variables.id === id ? store.customer : null });
      store.afterRead?.();
      return response;
    }
    if (query.includes("mutation SetNewsletterVerification")) {
      assert.equal(input.ownerId, id);
      assert.equal(input.namespace, "$app:newsletter");
      assert.equal(input.key, "verification");
      assert.equal(input.type, "json");
      if (input.compareDigest !== (store.customer.verification?.compareDigest ?? null)) {
        return reply({ metafieldsSet: { metafields: null, userErrors: [{ code: "STALE_OBJECT" }] } });
      }
      const jsonValue = JSON.parse(input.value);
      if (store.failSent && jsonValue.status === "sent") return new Response(null, { status: 503 });
      const compareDigest = String(++version);
      store.customer.verification = { compareDigest, jsonValue };
      return reply({ metafieldsSet: { metafields: [{ compareDigest, owner: store.customer }], userErrors: [] } });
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
  assert.equal(mail.html.match(/<a\b[^>]*\bhref="([^"]+)"/)?.[1], link.href);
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

for (const [lang, title, label, expiry] of [
  ["ja", "メールマガジン登録の確認", "確認ページを開く", "1時間以内"],
  ["en", "Confirm your newsletter subscription", "Open confirmation page", "within one hour"],
]) {
  storeTest(`購読確認メール (${lang}) のボタンとテキストは同じ確認ページを開く`, async (t) => {
    const store = setup(t);
    assert.equal((await signup(lang)).status, "accepted");
    const [mail] = store.mails;
    codeFrom(mail, lang === "ja" ? "" : "/en");
    assert.equal(mail.subject, `${META.name} — ${title}`);
    assert.ok(mail.html.includes(`lang="${lang}"`));
    assert.ok(mail.html.match(/<a\b[^>]*>[\s\S]*?<\/a>/)?.[0].includes(label));
    assert.ok(mail.html.includes(expiry));
    assert.ok(mail.text.includes(expiry));
  });
}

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

storeTest("顧客作成が拒否された場合は対象項目だけを記録し、確認メールを送らない", async (t) => {
  const store = setup(t);
  const log = t.mock.method(console, "error", () => {});
  store.onCreate = () => [{ field: ["emailMarketingConsent", "marketingOptInLevel"], message: `Rejected: ${email}` }];
  assert.deepEqual(await signup(), { status: "error" });
  assert.equal(store.requests.length, 0);
  assert.equal(log.mock.callCount(), 1);
  const logged = log.mock.calls[0].arguments.join(" ");
  assert.match(logged, /customerCreate: emailMarketingConsent\.marketingOptInLevel/);
  assert.ok(!logged.includes(email));
});

storeTest("同時申込で顧客作成が競合した場合は再取得した顧客に確認メールを送る", async (t) => {
  const store = setup(t);
  store.onCreate = () => {
    store.customer = customer("PENDING");
    return [{ field: ["input", "email"] }];
  };
  assert.deepEqual(await signup(), { status: "accepted" });
  assert.equal(store.mails.length, 1);
});

storeTest("新規申込は仮登録で、同時に確認しても一度だけ購読に切り替わる", async (t) => {
  const store = setup(t);
  assert.deepEqual(await signup(), { status: "accepted" });
  assert.deepEqual(store.createInput, {
    email,
    emailMarketingConsent: { marketingState: "PENDING", marketingOptInLevel: "CONFIRMED_OPT_IN" },
  });
  assert.equal(store.updates.length, 0);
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

storeTest("送信状態のない旧リンクは再送制限中も有効", async (t) => {
  const store = setup(t);
  await signup();
  delete store.customer.verification.jsonValue.status;
  assert.equal((await signup()).status, "accepted");
  assert.equal(store.requests.length, 1);
  assert.equal(await confirmNewsletter(codeFrom(store.mails[0])), "confirmed");
});

for (const [status, name] of [
  [503, "api_error"],
  [429, "rate_limit_exceeded"],
  [409, "concurrent_idempotent_requests"],
]) {
  storeTest(`Resend の ${name} は同じ本文と冪等キーで1回だけ再試行する`, async (t) => {
    const store = setup(t);
    store.onSend = () => {
      if (store.requests.length === 1) return Response.json({ name }, { status, headers: { "Retry-After": "0" } });
    };
    assert.equal((await signup()).status, "accepted");
    assert.equal(store.requests.length, 2);
    assert.deepEqual(store.requests[0], store.requests[1]);
    assert.equal(store.mails.length, 1);
    assert.equal(store.customer.verification.jsonValue.status, "sent");
    await signup();
    assert.equal(store.requests.length, 2);
  });
}

for (const [status, name] of [
  [422, "validation_error"],
  [429, "daily_quota_exceeded"],
  [429, "monthly_quota_exceeded"],
]) {
  storeTest(`Resend の ${name} は自動再試行せず、すぐに再申込できる`, async (t) => {
    const store = setup(t);
    t.mock.method(console, "error", () => {});
    store.onSend = () => Response.json({ name }, { status });
    assert.equal((await signup()).status, "error");
    assert.equal(store.requests.length, 1);
    assert.equal(store.customer.verification.jsonValue.status, "failed");
    assert.equal(await confirmNewsletter(codeFrom(JSON.parse(store.requests[0].body))), "invalid");
    store.onSend = undefined;
    assert.equal((await signup()).status, "accepted");
    assert.equal(store.requests.length, 2);
    assert.notEqual(store.requests[0].key, store.requests[1].key);
    assert.equal(await confirmNewsletter(codeFrom(store.mails[0])), "confirmed");
  });
}

storeTest("Retry-After が待機上限を超える場合は指定時刻より早く再試行しない", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  store.onSend = () => Response.json({ name: "rate_limit_exceeded" }, { status: 429, headers: { "Retry-After": "3" } });
  assert.equal((await signup()).status, "error");
  assert.equal(store.requests.length, 1);
  assert.equal(store.customer.verification.jsonValue.status, "failed");
});

storeTest("タイムアウトが続いても再試行は1回のみで、届いた確認リンクは使用できる", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  store.onSend = () => {
    throw new DOMException("Timeout", "TimeoutError");
  };
  assert.equal((await signup()).status, "uncertain");
  assert.equal(store.customer.verification.jsonValue.status, "sending");
  assert.equal((await signup()).status, "uncertain");
  assert.equal(store.requests.length, 2);
  assert.deepEqual(store.requests[0], store.requests[1]);
  assert.equal(await confirmNewsletter(codeFrom(JSON.parse(store.requests[0].body))), "confirmed");
});

storeTest("通信失敗後に再試行が拒否されても初回の受付は未確定で、5分後に再発行できる", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  store.onSend = () => {
    if (store.requests.length === 1) throw new TypeError("Network error");
    return Response.json({ name: "daily_quota_exceeded" }, { status: 429 });
  };
  assert.equal((await signup()).status, "uncertain");
  assert.equal(store.requests.length, 2);
  assert.equal(store.customer.verification.jsonValue.status, "sending");
  store.onSend = undefined;
  store.customer.verification.jsonValue.issuedAt -= 300_000;
  assert.equal((await signup()).status, "accepted");
  assert.equal(await confirmNewsletter(codeFrom(JSON.parse(store.requests[0].body))), "invalid");
  assert.equal(await confirmNewsletter(codeFrom(store.mails[0])), "confirmed");
});

storeTest("Resend 受付後の Shopify 更新失敗でも届いたリンクを無効にしない", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  store.failSent = true;
  assert.equal((await signup()).status, "accepted");
  assert.equal(store.customer.verification.jsonValue.status, "sending");
  assert.equal(store.requests.length, 1);
  assert.equal(await confirmNewsletter(codeFrom(store.mails[0])), "confirmed");
});

storeTest("送信中の再申込を抑止し、遅れた送信結果が使用済みのコードを上書きしない", async (t) => {
  const store = setup(t);
  let concurrent;
  let confirmed;
  store.onSend = async () => {
    store.onSend = undefined;
    concurrent = await signup();
    confirmed = await confirmNewsletter(codeFrom(JSON.parse(store.requests[0].body)));
  };
  assert.equal((await signup()).status, "accepted");
  assert.equal(concurrent.status, "uncertain");
  assert.equal(confirmed, "confirmed");
  assert.equal(store.requests.length, 1);
  assert.deepEqual(store.customer.verification.jsonValue, { used: true });
});

storeTest("コード検証中に送信状態が sent に変わっても同じコードは一度だけ使える", async (t) => {
  const store = setup(t);
  await signup();
  const code = codeFrom(store.mails[0]);
  const verification = store.customer.verification;
  verification.jsonValue.status = "sending";
  store.afterRead = () => {
    store.afterRead = undefined;
    verification.compareDigest = "sent-version";
    verification.jsonValue.status = "sent";
  };
  assert.equal(await confirmNewsletter(code), "confirmed");
  assert.equal(await confirmNewsletter(code), "invalid");
  assert.equal(store.updates.length, 1);
});

storeTest("同意の反映失敗を成功とせず、再申込で復旧できる", async (t) => {
  const store = setup(t);
  t.mock.method(console, "error", () => {});
  await signup();
  store.failUpdate = true;
  const first = codeFrom(store.mails[0]);
  assert.equal(await confirmNewsletter(first), "error");
  assert.equal(await confirmNewsletter(first), "invalid");
  store.failUpdate = false;
  await signup();
  assert.equal(await confirmNewsletter(codeFrom(store.mails[1])), "confirmed");
});
