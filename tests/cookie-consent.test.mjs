import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { ALL_OPTIONAL, COOKIE_CHOICE, encodeCookieChoice, readCookieChoice } from "../src/lib/cookie-consent.ts";

const optedIn = { ...ALL_OPTIONAL, sale_of_data: true };

async function browser(t, saved) {
  // 同意ストアはブラウザのページごとに初期化される。
  const consent = await import(`../src/components/cookie/consent.ts?${encodeURIComponent(t.name)}`);
  let cookie = saved ? `${COOKIE_CHOICE}=${encodeCookieChoice(saved)}` : "";
  const writes = [];
  const api = {
    recorded: saved?.sale_of_data ? "yes" : "no",
    allowed: saved?.sale_of_data ?? false,
    async setTrackingConsent(choice) {
      writes.push(choice);
      this.recorded = choice.sale_of_data ? "yes" : "no";
      this.allowed = choice.sale_of_data;
      document.dispatchEvent(new Event("visitorConsentCollected"));
    },
    currentVisitorConsent() {
      return { analytics: "yes", preferences: "yes", marketing: "yes", sale_of_data: this.recorded };
    },
    saleOfDataAllowed() {
      return this.allowed;
    },
    analyticsProcessingAllowed: () => true,
  };
  globalThis.window = Object.assign(new EventTarget(), { Shopify: { customerPrivacy: api } });
  globalThis.location = new URL("https://example.test");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { removeItem() {} } });
  globalThis.document = new EventTarget();
  Object.defineProperty(document, "cookie", {
    get: () => cookie,
    set(value) {
      if (value.startsWith(`${COOKIE_CHOICE}=`)) cookie = value.split(";", 1)[0];
    },
  });
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, writable: true, value: false });
  const stop = consent.observeChoices();
  t.after(() => {
    stop();
    delete navigator.globalPrivacyControl;
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.location;
    delete globalThis.localStorage;
  });
  return { ...consent, api, writes };
}

test("未選択時は送信せず、全て同意・個別許可・撤回をそれぞれShopifyに反映する", async (t) => {
  const { saveChoice, setupConsent, getConsentSnapshot, writes } = await browser(t);
  const ready = setupConsent();
  assert.deepEqual(writes, []);
  saveChoice(ALL_OPTIONAL);
  await ready;
  saveChoice(optedIn);
  await setImmediate();
  assert.equal(getConsentSnapshot().failed, false);
  assert.deepEqual(readCookieChoice(document.cookie), optedIn);
  saveChoice(ALL_OPTIONAL);
  await setImmediate();
  assert.deepEqual(writes, [ALL_OPTIONAL, optedIn, ALL_OPTIONAL]);
  assert.deepEqual(readCookieChoice(document.cookie), ALL_OPTIONAL);
  assert.equal(getConsentSnapshot().analytics, true);
});

test("GPC が有効なら保存済みの許可も新しい許可も無効にし、解除時に復活させない", async (t) => {
  const { setupConsent, saveChoice, getConsentSnapshot, writes } = await browser(t, optedIn);
  navigator.globalPrivacyControl = true;
  window.dispatchEvent(new Event("pageshow"));
  assert.deepEqual(readCookieChoice(document.cookie), ALL_OPTIONAL);
  assert.equal(getConsentSnapshot().gpc, true);
  saveChoice(optedIn);
  await setupConsent();
  assert.deepEqual(writes, [ALL_OPTIONAL]);
  navigator.globalPrivacyControl = false;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(getConsentSnapshot().gpc, false);
  assert.equal(getConsentSnapshot().choice.sale_of_data, false);
});

test("Shopify側の撤回を反映し、外部での許可だけでは有効にしない", async (t) => {
  const { setupConsent, getConsentSnapshot, writes, api } = await browser(t, optedIn);
  await setupConsent();
  assert.deepEqual(writes, []);
  assert.equal(getConsentSnapshot().choice.sale_of_data, true);
  api.recorded = "no";
  api.allowed = false;
  document.dispatchEvent(new Event("visitorConsentCollected"));
  await setImmediate();
  assert.deepEqual(readCookieChoice(document.cookie), ALL_OPTIONAL);
  api.recorded = "yes";
  api.allowed = true;
  document.dispatchEvent(new Event("visitorConsentCollected"));
  assert.equal(getConsentSnapshot().choice.sale_of_data, false);
  assert.deepEqual(writes, []);
});

test("保存後は販売・共有の記録と実際の許可を照合し、未回答や不一致を同期成功にしない", async (t) => {
  const { setupConsent, saveChoice, getConsentSnapshot, api } = await browser(t);
  const ready = setupConsent();
  const send = api.setTrackingConsent;
  for (const [choice, recorded, allowed] of [
    [ALL_OPTIONAL, "", false],
    [ALL_OPTIONAL, "no", true],
    [optedIn, "no", true],
    [optedIn, "yes", false],
  ]) {
    api.setTrackingConsent = async () => {
      api.recorded = recorded;
      api.allowed = allowed;
    };
    saveChoice(choice);
    await setImmediate();
    assert.equal(getConsentSnapshot().failed, true);
    assert.equal(getConsentSnapshot().choice.sale_of_data, false);
    assert.equal(readCookieChoice(document.cookie).sale_of_data, false);
  }
  api.setTrackingConsent = send;
  saveChoice(ALL_OPTIONAL);
  await ready;
  assert.equal(getConsentSnapshot().failed, false);
});
