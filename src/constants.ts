// false にすると、Shopify の認証情報を残したままブランドサイトとして公開できる。
export const STORE_ENABLED = true;

// Cookieの利用目的など、利用者に再同意を求める変更と一緒に更新する。
export const CONSENT_VERSION = "v1";

export type PolicyKey = keyof typeof POLICIES;
export type MenuKey = (typeof MENU_LINKS)[number]["key"];

export const META = {
  domain: "store-front-xi-hazel.vercel.app",
  name: "Store Front",
  ogp: "/ogp.png",
  card_type: "summary",
} as const;

// ブラウザが srcset から画像を選ぶための表示幅の目安。
const MAIN_IMAGE_WIDTH = "min(94vw, 1044px)";
export const IMAGE_SIZES = {
  main: MAIN_IMAGE_WIDTH,
  homeCarousel: "min(100vw, 85rem)",
  featureList: "(min-width: 61rem) min(30vw, 330px), (min-width: 41rem) 46vw, 92vw",
  productCard: "(min-width: 64.75rem) 240px, (min-width: 49rem) 30vw, 44vw",
  productHero: `(min-aspect-ratio: 0.8) min(55vw, 610px), ${MAIN_IMAGE_WIDTH}`,
  collectionHero: "min(92vw, 85rem - 8vw)",
} as const;

export const POLICIES = {
  // サイト共通
  cookie: "/policies/cookie-policy",
  privacy: "/policies/privacy-policy",
  // EC用
  refund: "/policies/refund-policy",
  shipping: "/policies/shipping-policy",
  terms: "/policies/terms-of-service",
  legal: "/policies/legal-notice",
  contact: "/policies/contact-information",
} as const;

export const MENU_LINKS = [
  { key: "home", href: "/" },
  ...(STORE_ENABLED ? [{ key: "products", href: "/products" } as const] : []),
  { key: "features", href: "/features" },
  ...(STORE_ENABLED ? [{ key: "collections", href: "/collections" } as const] : []),
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

export const POLICY_LINKS: readonly PolicyKey[] = [
  "cookie",
  "privacy",
  ...(STORE_ENABLED ? (["refund", "shipping"] as const) : []),
];
export const LEGAL_LINKS: readonly PolicyKey[] = STORE_ENABLED ? ["terms", "legal"] : [];

export const SOCIAL_LINKS = [
  { name: "Instagram", href: "https://www.instagram.com" },
  { name: "Facebook", href: "https://www.facebook.com" },
  { name: "X", href: "https://x.com" },
] as const;
