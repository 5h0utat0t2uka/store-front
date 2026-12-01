import { getShopMetadata } from "@/lib/shopify";
import { I18N } from "@/lib/shopify/client";
import { AnalyticsRuntime } from "./tracking";

export async function StorefrontScripts() {
  const shop = await getShopMetadata();
  const domain = process.env.PUBLIC_STORE_DOMAIN;
  if (!shop.id || !domain) return null;

  return (
    <AnalyticsRuntime
      shop={{ shopId: shop.id, myshopifyDomain: domain, storefrontId: "0" }}
      i18n={{ ...I18N.defaultLocale, currency: shop.currency }}
    />
  );
}
