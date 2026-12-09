// false にすると、Shopify の認証情報を残したままブランドサイトとして公開できる。
export const STORE_ENABLED = true;

export const META = {
  domain: "store-front-xi-hazel.vercel.app",
  name: "Store Front",
  description: "This is a headless Shopify storefront built with Hydrogen and Next.js.",
  ogp: "/ogp.png",
  twitterCardType: "summary",
} as const;

export const POLICIES = {
  // サイト共通
  cookie: { title: "クッキーポリシー", href: "/policies/cookie-policy" },
  privacy: { title: "プライバシーポリシー", href: "/policies/privacy-policy" },
  // EC用
  refund: { title: "返品・返金ポリシー", href: "/policies/refund-policy" },
  shipping: { title: "配送ポリシー", href: "/policies/shipping-policy" },
  terms: { title: "利用規約", href: "/policies/terms-of-service" },
  legal: { title: "特定商取引法に基づく表記", href: "/policies/legal-notice" },
  contact: { title: "連絡先情報", href: "/policies/contact-information" },
} as const;

export const MENU_LINKS = [
  { title: "Home", href: "/" },
  // ...(STORE_ENABLED ? [{ title: "Products", href: "/products" } as const] : []),
  { title: "Products", href: "/products" },
  { title: "Features", href: "/features" },
  // ...(STORE_ENABLED ? [{ title: "Categories", href: "/collections" } as const] : []),
  { title: "Categories", href: "/collections" },
  { title: "Blog", href: null },
  { title: "About", href: "/about" },
  { title: "Contact", href: "/contact" },
] as const;

export const POLICY_LINKS = [POLICIES.cookie, POLICIES.privacy, POLICIES.refund, POLICIES.shipping];
export const LEGAL_LINKS = [POLICIES.terms, POLICIES.legal];
// export const POLICY_LINKS = [
//   POLICIES.cookie,
//   POLICIES.privacy,
//   ...(STORE_ENABLED ? [POLICIES.refund, POLICIES.shipping] : []),
// ];
// export const LEGAL_LINKS = STORE_ENABLED ? [POLICIES.terms, POLICIES.legal] : [];

export const SOCIAL_LINKS = [
  { name: "Instagram", href: "https://www.instagram.com" },
  { name: "Facebook", href: "https://www.facebook.com" },
  { name: "X", href: "https://x.com" },
] as const;
