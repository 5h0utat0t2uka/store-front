import assert from "node:assert/strict";
import test from "node:test";
import { CONSENT_VERSION } from "../src/constants.ts";
import { COOKIE_CHOICE, encodeCookieChoice, ESSENTIAL_ONLY, readCookieChoice } from "../src/lib/cookie-consent.ts";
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
    assert.deepEqual(readCookieChoice(header, "v1"), { analytics, preferences, marketing });
    assert.equal(readCookieChoice(header, "v2"), null);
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
    "_shopify_cmp=cmp",
    "_tracking_consent=legacy",
    "_shopify_analytics=a",
    "_shopify_marketing=m",
  ];
  for (const analytics of [false, true]) {
    for (const preferences of [false, true]) {
      for (const marketing of [false, true]) {
        const choice = { analytics, preferences, marketing };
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
