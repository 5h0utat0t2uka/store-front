import type { Metadata, Viewport } from "next";
import Script from "next/script";
// import Link from "next/link";
// import Image from "next/image";
import { Suspense } from "react";
import "gen-interface-jp/400.css";
import "gen-interface-jp/600.css";
import "gen-interface-jp/700.css";
import "@/styles/reset.css";
import "@/styles/globals.css";

import { CartRoot } from "@/components/cart/provider";
import { CookieConsent } from "@/components/cookie";
import { StorefrontScripts } from "@/components/cookie/scripts";
import { PageTracking } from "@/components/cookie/tracking";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Menu } from "@/components/nav/menu";
import { getFooterPolicyData, getShopMetadata } from "@/lib/shopify";
import { seedCart } from "@/lib/shopify/cart-server";

// アプリ全体で、App Shell とリンクごとの先読みを静的な出力に限定する。
// リクエストごとの内容は <Suspense> の内側に置き、遷移後にストリームで届ける。
export const ensureStatic = "prefetch";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  // themeColor: [
  //   { media: "(prefers-color-scheme: light)", color: "#f8f8f8" },
  //   { media: "(prefers-color-scheme: dark)", color: "#161616" },
  // ],
};

export async function generateMetadata(): Promise<Metadata> {
  // キャッシュした結果をビルド時に静的シェルへ含め、cacheLife の間隔で再検証する。
  const shop = await getShopMetadata();
  const title = { template: `${shop.name} ・ %s`, default: shop.name };
  const description = shop.description?.trim() || shop.name;
  const url = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000";

  return {
    metadataBase: new URL(url),
    title,
    description,
    openGraph: { title, description, images: ["/ogp.png"] },
  };
}

async function ShopHeader() {
  const shop = await getShopMetadata();
  return <Header name={shop.name} />;
}

async function ShopFooter() {
  const [shop, { policies, contactHtml }] = await Promise.all([getShopMetadata(), getFooterPolicyData()]);
  return <Footer name={shop.name} policies={policies} contactHtml={contactHtml} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  // await しない。未解決の Promise のままクライアントのストアへ渡し、
  // カートの読み取りで静的なシェルの表示を止めない。
  const cartData = seedCart();

  return (
    <html lang="ja">
      <head>
        <StorefrontScripts />
        <Script
          id="shopify-standard-actions"
          src="https://cdn.shopify.com/storefront/standard-actions.js"
          type="module"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
      </head>
      <body>
        <div id="root">
          <CookieConsent />
          <CartRoot cartData={cartData}>
            <Suspense fallback={null}>
              <PageTracking />
            </Suspense>
            <ShopHeader />
            {children}
            <ShopFooter />
          </CartRoot>
          <Menu />
        </div>
      </body>
    </html>
  );
}
