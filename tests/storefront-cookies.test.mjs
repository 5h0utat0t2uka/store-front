import assert from "node:assert/strict";
import test from "node:test";
import { saveChoice, savePreferredLocale } from "../src/components/cookie/consent.ts";
import { CONSENT_VERSION } from "../src/constants.ts";
import {
  ALL_OPTIONAL,
  COOKIE_CHOICE,
  COOKIE_PURPOSES,
  encodeCookieChoice,
  ESSENTIAL_ONLY,
  LANG_COOKIE,
  readCookieChoice,
} from "../src/lib/cookie-consent.ts";
import { getShopifyCookieHeader, restrictShopifyCookies } from "../src/lib/shopify/storefront-cookies.ts";

test("バージョンのない選択は v1 の間だけ引き継ぐ", () => {
  const legacyChoices = [
    ["essential-only", false, false, false],
    ["allow-analytics", true, false, false],
    ["analytics", true, false, false],
    ["preferences", false, true, false],
    ["marketing", false, false, true],
    ["analytics.preferences", true, true, false],
    ["analytics.marketing", true, false, true],
    ["preferences.marketing", false, true, true],
    ["analytics.preferences.marketing", true, true, true],
  ];
  for (const [value, analytics, preferences, marketing] of legacyChoices) {
    const header = `${COOKIE_CHOICE}=${value}`;
    assert.deepEqual(readCookieChoice(header, "v1"), { analytics, preferences, marketing, sale_of_data: false });
    assert.equal(readCookieChoice(header, "v2"), null);
  }
});

test("販売・共有は従来のCookie設定や全て同意では許可せず、単独でも保存・撤回できる", () => {
  assert.deepEqual(COOKIE_PURPOSES, ["analytics", "preferences", "marketing"]);
  assert.equal(ESSENTIAL_ONLY.sale_of_data, false);
  assert.equal(ALL_OPTIONAL.sale_of_data, false);
  assert.deepEqual(readCookieChoice(`${COOKIE_CHOICE}=v1:analytics.preferences.marketing`, "v1"), ALL_OPTIONAL);
  assert.equal(readCookieChoice(`${COOKIE_CHOICE}=sale_of_data`, "v1"), null);
  for (const cookies of [ESSENTIAL_ONLY, ALL_OPTIONAL]) {
    const choice = { ...cookies, sale_of_data: true };
    const header = `${COOKIE_CHOICE}=${encodeCookieChoice(choice)}`;
    assert.deepEqual(readCookieChoice(header), choice);
    assert.deepEqual(readCookieChoice(`${COOKIE_CHOICE}=${encodeCookieChoice(cookies)}`), cookies);
  }
});

test("同意バージョン更新後は、再回答するまで以前の許可も拒否も未選択として扱う", () => {
  for (const selection of ["analytics", "essential-only"]) {
    assert.equal(readCookieChoice(`${COOKIE_CHOICE}=v1:${selection}`, "v2"), null);
  }
  assert.deepEqual(readCookieChoice(`${COOKIE_CHOICE}=v2:analytics`, "v2"), { ...ESSENTIAL_ONLY, analytics: true });
  assert.deepEqual(readCookieChoice(`${COOKIE_CHOICE}=v2:essential-only`, "v2"), ESSENTIAL_ONLY);
});

test("選択なし、不明な版、不正な選択を同意として扱わない", () => {
  assert.equal(readCookieChoice(null), null);
  for (const value of ["v2:analytics", "v1:", "v1:analytics:marketing", "v1:analytics.unknown", "analytics.unknown"]) {
    assert.equal(readCookieChoice(`${COOKIE_CHOICE}=${value}`, "v1"), null);
  }
});

test("無効な版の回答が残っていても、Shopifyには必須Cookieだけを通す", () => {
  const cookies = ["cart=id", "_shopify_analytics=a", "_shopify_marketing=m"];
  const header = [`${COOKIE_CHOICE}=v0:analytics.preferences.marketing`, ...cookies].join("; ");
  assert.equal(getShopifyCookieHeader(header), "cart=id");
  const response = new Response();
  for (const cookie of cookies) response.headers.append("set-cookie", cookie);
  assert.deepEqual(restrictShopifyCookies(response, readCookieChoice(header)).headers.getSetCookie(), ["cart=id"]);
});

test("任意の3用途を独立して保存し、対応するShopify Cookieだけを双方向で通す", () => {
  const cookies = [
    "cart=id",
    "lang=en",
    "_shopify_cmp=cmp",
    "_tracking_consent=legacy",
    "_shopify_analytics=a",
    "_shopify_marketing=m",
  ];
  for (const analytics of [false, true]) {
    for (const preferences of [false, true]) {
      for (const marketing of [false, true]) {
        const choice = { analytics, preferences, marketing, sale_of_data: false };
        const value = encodeCookieChoice(choice);
        assert.ok(value.startsWith(`${CONSENT_VERSION}:`));
        const header = [`${COOKIE_CHOICE}=${value}`, ...cookies].join("; ");
        assert.deepEqual(readCookieChoice(header), choice);

        const expected = ["cart=id", "_shopify_cmp=cmp"];
        if (analytics) expected.push("_shopify_analytics=a");
        if (marketing) expected.push("_shopify_marketing=m");
        assert.equal(getShopifyCookieHeader(header), expected.join("; "));

        const headers = new Headers();
        for (const cookie of cookies) headers.append("set-cookie", cookie);
        const response = restrictShopifyCookies(new Response(null, { headers }), choice);
        assert.deepEqual(response.headers.getSetCookie(), expected);
      }
    }
  }
});

test("言語は有効なパーソナライズ同意のある選択時に保存し、撤回時に削除する", (t) => {
  let consentCookie = "";
  const writes = [];
  globalThis.document = {
    get cookie() {
      return consentCookie;
    },
    set cookie(value) {
      if (value.startsWith(`${COOKIE_CHOICE}=`)) consentCookie = value.split(";", 1)[0];
      else writes.push(value);
    },
  };
  globalThis.location = new URL("https://example.test");
  t.after(() => {
    delete globalThis.document;
    delete globalThis.location;
  });

  for (const record of ["", "v0:preferences", encodeCookieChoice(ESSENTIAL_ONLY)]) {
    consentCookie = record && `${COOKIE_CHOICE}=${record}`;
    savePreferredLocale("en");
  }
  assert.deepEqual(writes, []);

  const analyticsOnly = { ...ESSENTIAL_ONLY, analytics: true };
  saveChoice({ ...analyticsOnly, preferences: true });
  savePreferredLocale("en");
  savePreferredLocale("ja");
  assert.deepEqual(
    writes.map((value) => value.split(";", 1)[0]),
    [`${LANG_COOKIE}=en`, `${LANG_COOKIE}=ja`],
  );
  saveChoice(analyticsOnly);
  savePreferredLocale("en");
  assert.match(writes.at(-1), /^lang=; Path=\/; Max-Age=0;/);
});
