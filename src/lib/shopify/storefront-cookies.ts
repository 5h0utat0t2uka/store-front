import { type CookieChoice, readCookieChoice } from "../cookie-consent.ts";

// Shopify Cookie Policy の Merchant storefronts / Necessary cookies。
const essentialCookies = new Set([
  "__Host-Http-shop_binding",
  "_shopify_cmp",
  "_shopify_essential",
  "_shopify_test",
  "cart",
  "cart_currency",
  "discount_code",
  "localization",
]);

function isAllowed(name: string, choice: CookieChoice | null) {
  if (name === "_shopify_analytics") return choice?.analytics === true;
  if (name === "_shopify_marketing") return choice?.marketing === true;
  return essentialCookies.has(name);
}

export function getShopifyCookieHeader(cookieHeader: string) {
  const choice = readCookieChoice(cookieHeader);
  return cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .filter((cookie) => isAllowed(cookie.split("=", 1)[0], choice))
    .join("; ");
}

export function restrictShopifyCookies(response: Response, choice: CookieChoice | null) {
  const cookies = response.headers.getSetCookie();
  // Shopify が撤回時に返す期限切れ Cookie は通す。
  const allowed = cookies.filter((cookie) => {
    if (isAllowed(cookie.split("=", 1)[0], choice)) return true;
    if (/;\s*max-age=-?\d+(?:;|$)/i.test(cookie)) return Number(cookie.match(/;\s*max-age=(-?\d+)/i)?.[1]) <= 0;
    const expires = cookie.match(/;\s*expires=([^;]+)/i)?.[1];
    return expires !== undefined && Date.parse(expires) <= Date.now();
  });
  if (allowed.length === cookies.length) return response;
  const headers = new Headers(response.headers);
  headers.delete("set-cookie");
  for (const cookie of allowed) headers.append("set-cookie", cookie);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
