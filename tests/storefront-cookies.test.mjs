import assert from "node:assert/strict";
import test from "node:test";
import {
  COOKIE_CHOICE,
  encodeCookieChoice,
  ESSENTIAL_ONLY,
  getShopifyCookieHeader,
  readCookieChoice,
  restrictShopifyCookies,
} from "../src/lib/shopify/storefront-cookies.ts";

test("以前の分析への同意を新しい用途に広げない", () => {
  assert.deepEqual(readCookieChoice(`${COOKIE_CHOICE}=allow-analytics`), { ...ESSENTIAL_ONLY, analytics: true });
  assert.deepEqual(readCookieChoice(`${COOKIE_CHOICE}=essential-only`), ESSENTIAL_ONLY);
  assert.equal(readCookieChoice(null), null);
  assert.equal(readCookieChoice(`${COOKIE_CHOICE}=analytics.unknown`), null);
});

test("任意の3用途を独立して保存し、対応するShopify Cookieだけを双方向で通す", () => {
  const cookies = ["cart=id", "_shopify_analytics=a", "_shopify_marketing=m"];
  for (const analytics of [false, true]) {
    for (const preferences of [false, true]) {
      for (const marketing of [false, true]) {
        const choice = { analytics, preferences, marketing };
        const header = [`${COOKIE_CHOICE}=${encodeCookieChoice(choice)}`, ...cookies].join("; ");
        assert.deepEqual(readCookieChoice(header), choice);

        const expected = ["cart=id"];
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
