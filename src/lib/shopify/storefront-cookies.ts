// 自サイトの選択記録。Shopify には Customer Privacy API で選択を伝える。
export const COOKIE_CHOICE = "storefront_cookie_choice";
export const COOKIE_PURPOSES = ["analytics", "preferences", "marketing"] as const;
export type CookieChoice = Readonly<Record<(typeof COOKIE_PURPOSES)[number], boolean>>;
export const ESSENTIAL_ONLY: CookieChoice = { analytics: false, preferences: false, marketing: false };
export const ALL_OPTIONAL: CookieChoice = { analytics: true, preferences: true, marketing: true };

export function encodeCookieChoice(choice: CookieChoice) {
  return COOKIE_PURPOSES.filter((purpose) => choice[purpose]).join(".") || "essential-only";
}

export function readCookieChoice(header: string | null): CookieChoice | null {
  const prefix = `${COOKIE_CHOICE}=`;
  const entry = header
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix));
  const value = entry?.slice(prefix.length);
  if (!value) return null;
  if (value === "essential-only") return ESSENTIAL_ONLY;
  // 以前の「許可」は分析だけへの同意。
  if (value === "allow-analytics") return { ...ESSENTIAL_ONLY, analytics: true };
  const purposes = value.split(".");
  const choice = {
    analytics: purposes.includes("analytics"),
    preferences: purposes.includes("preferences"),
    marketing: purposes.includes("marketing"),
  };
  return encodeCookieChoice(choice) === value ? choice : null;
}

// Shopify Cookie Policy の Merchant storefronts / Necessary cookies と従来の同意記録。
const essentialCookies = new Set([
  "__Host-Http-shop_binding",
  "_shopify_cmp",
  "_shopify_essential",
  "_shopify_test",
  "_tracking_consent",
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
