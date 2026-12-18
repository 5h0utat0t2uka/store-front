import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { CartInitialLoad } from "@/components/cart/initial-load";
import { CookieConsent } from "@/components/cookie";
// import "gen-interface-jp/400.css";
// import "gen-interface-jp/600.css";
import "@/fonts/gen-interface-jp-variable/variable.css";
import "@/styles/reset.css";
import "@/styles/globals.css";

import { StorefrontScripts } from "@/components/cookie/scripts";
import { PageTracking } from "@/components/cookie/tracking";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Menu } from "@/components/menu";
import { META, STORE_ENABLED } from "@/constants";
// import { genInterface } from "@/fonts";
import { LocaleProvider } from "@/i18n/client";
import { LOCALES } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { CartProvider } from "@/lib/shopify/cart";

// アプリ全体で、App Shell とリンクごとの先読みを静的な出力に限定する。
// リクエストごとの内容は <Suspense> の内側に置き、遷移後にストリームで届ける。
export const ensureStatic = "prefetch";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

const title = { template: `${META.name} ・ %s`, default: META.name };

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getDictionary();
  return {
    metadataBase: new URL(`https://${META.domain}`),
    title,
    description: meta.description,
    openGraph: { siteName: META.name, title, description: meta.description, images: [META.ogp] },
    twitter: { card: META.card_type },
  };
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLocale();
  const { menu, cookie, policies, page } = await getDictionary();

  const content = (
    <>
      <Header />
      {children}
    </>
  );

  return (
    <html lang={lang}>
      <head>
        {STORE_ENABLED && (
          <>
            <StorefrontScripts />
            <Script
              id="shopify-standard-actions"
              src="https://cdn.shopify.com/storefront/standard-actions.js"
              type="module"
              crossOrigin="anonymous"
              strategy="beforeInteractive"
            />
          </>
        )}
      </head>
      <body>
        <LocaleProvider lang={lang}>
          <div id="root">
            <CookieConsent cookie={cookie} cookiePolicyTitle={policies.cookie} />
            <Menu menu={menu} policies={policies} />
            {STORE_ENABLED ? (
              // 自動取得では失敗を検知できないため、初回も CartInitialLoad から refresh() で取得する。
              <CartProvider initialData={{ cart: null }}>
                <CartInitialLoad page={page["/cart"]}>
                  <Suspense fallback={null}>
                    <PageTracking />
                  </Suspense>
                  {content}
                </CartInitialLoad>
              </CartProvider>
            ) : (
              content
            )}
            <Footer />
          </div>
        </LocaleProvider>
      </body>
    </html>
  );
}
