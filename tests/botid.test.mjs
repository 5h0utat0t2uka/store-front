import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { STORE_ENABLED } from "../src/constants.ts";
import { checkBotId, confirmNewsletter, submitContact, subscribeToNewsletter } from "./server-actions.mjs";

// SDK はブラウザの fetch を変更するので、ここでは渡された設定だけを記録する。
async function loadRoutes(environment) {
  const sdk = `data:text/javascript,export let routes; export function initBotId(config) { routes = config.protect }#${environment}`;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "botid/client/core") return { url: sdk, shortCircuit: true };
      return next(specifier, context);
    },
  });
  const original = process.env.NEXT_PUBLIC_VERCEL_ENV;
  process.env.NEXT_PUBLIC_VERCEL_ENV = environment;
  try {
    await import(`../src/instrumentation-client.ts?${environment}`);
    return (await import(sdk)).routes;
  } finally {
    hooks.deregister();
    if (original === undefined) delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    else process.env.NEXT_PUBLIC_VERCEL_ENV = original;
  }
}

test("ローカルでは BotID を初期化しない", async () => {
  assert.equal(await loadRoutes("development"), undefined);
});

for (const env of ["preview", "production"]) {
  test(`${env} では全パスの POST を BotID Basic の対象にする`, async () => {
    assert.deepEqual(await loadRoutes(env), [{ path: "/*", method: "POST", advancedOptions: { checkLevel: "basic" } }]);
  });
}

function submission() {
  const data = new FormData();
  data.set("email", "reader@example.com");
  data.set("body", "Test message");
  data.set("consent", "agreed");
  return data;
}

test("入力・同意・確認コードの形式が不正な場合は BotID も外部 API も呼ばない", async (t) => {
  process.env.VERCEL_ENV = "production";
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected fetch"));
  checkBotId.mock.resetCalls();
  const data = submission();
  data.delete("consent");
  assert.equal((await submitContact(data)).status, "invalid");
  assert.equal((await subscribeToNewsletter(data)).status, STORE_ENABLED ? "consentRequired" : "error");
  assert.equal(await confirmNewsletter("invalid"), "invalid");
  assert.equal(checkBotId.mock.callCount(), 0);
  assert.equal(fetch.mock.callCount(), 0);
});

test("Bot・判定スキップ・不完全な結果では Shopify と Resend を呼ばない", async (t) => {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_URL = "preview.example.com";
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected fetch"));
  const data = submission();
  for (const verdict of [
    { isBot: true, isHuman: false },
    { isBot: false, isHuman: true, isVerifiedBot: true },
    { isBot: false, isHuman: true, bypassed: true },
    { isHuman: true },
  ]) {
    checkBotId.mock.resetCalls();
    checkBotId.mock.mockImplementation(async () => verdict);
    const result = await submitContact(data);
    assert.deepEqual(result, { status: "error" });
    if (STORE_ENABLED) {
      assert.equal((await subscribeToNewsletter(data)).status, "error");
      assert.equal(await confirmNewsletter(`123.${"a".repeat(43)}`), "retry");
    }
    assert.equal(checkBotId.mock.callCount(), STORE_ENABLED ? 3 : 1);
    for (const call of checkBotId.mock.calls) {
      assert.deepEqual(call.arguments, [{ advancedOptions: { checkLevel: "basic" } }]);
    }
  }
  checkBotId.mock.restore();
  assert.equal(fetch.mock.callCount(), 0);
});

function setupContact() {
  process.env.VERCEL_ENV = "production";
  process.env.RESEND_API_KEY = "test";
  process.env.CONTACT_EMAIL_FROM = "sender@example.com";
  process.env.CONTACT_EMAIL_TO = "support@example.com";
  checkBotId.mock.resetCalls();
}

test("人による問い合わせだけを判定後に Resend へ送信する", async (t) => {
  setupContact();
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(checkBotId.mock.callCount(), 1);
    assert.equal(url, "https://api.resend.com/emails");
    return Response.json({ id: "test" });
  });
  assert.equal((await submitContact(submission())).status, "accepted");
  assert.equal(fetch.mock.callCount(), 1);
});

test("問い合わせがタイムアウトしたら同じ本文と冪等キーで Resend だけ再試行する", async (t) => {
  setupContact();
  const requests = [];
  t.mock.method(globalThis, "fetch", async (_url, { headers, body }) => {
    requests.push({ key: headers["Idempotency-Key"], body });
    if (requests.length === 1) throw new DOMException("Timeout", "TimeoutError");
    return Response.json({ id: "test" });
  });
  assert.equal((await submitContact(submission())).status, "accepted");
  assert.equal(checkBotId.mock.callCount(), 1);
  assert.equal(requests.length, 2);
  assert.match(requests[0].key, /^contact\/[a-f0-9]{64}$/);
  assert.deepEqual(requests[0], requests[1]);
});

for (const [status, name] of [
  [401, "authentication_error"],
  [429, "daily_quota_exceeded"],
]) {
  test(`問い合わせで Resend が ${name} を返した場合は再試行しない`, async (t) => {
    setupContact();
    t.mock.method(console, "error", () => {});
    const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ name }, { status }));
    assert.equal((await submitContact(submission())).status, "error");
    assert.equal(fetch.mock.callCount(), 1);
  });
}

test("問い合わせの自動再試行は1回に限り、同じ内容と送信 ID の手動再送にも同じキーを使う", async (t) => {
  setupContact();
  t.mock.method(console, "error", () => {});
  const keys = [];
  t.mock.method(globalThis, "fetch", async (_url, { headers }) => {
    keys.push(headers["Idempotency-Key"]);
    if (keys.length <= 2) {
      return Response.json({ name: "api_error" }, { status: 503, headers: { "Retry-After": "0" } });
    }
    return Response.json({ id: "test" });
  });
  const data = submission();
  data.set("requestId", crypto.randomUUID());
  assert.equal((await submitContact(data)).status, "error");
  assert.equal(keys.length, 2);
  assert.match(keys[0], /^contact\/[a-f0-9]{64}$/);
  assert.equal(keys[0], keys[1]);

  assert.equal((await submitContact(data)).status, "accepted");
  assert.equal(keys[1], keys[2]);
  data.set("body", "Edited message");
  assert.equal((await submitContact(data)).status, "accepted");
  assert.notEqual(keys[2], keys[3]);
  data.set("requestId", crypto.randomUUID());
  assert.equal((await submitContact(data)).status, "accepted");
  assert.notEqual(keys[3], keys[4]);
  assert.equal(keys.length, 5);
});
