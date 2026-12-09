import { unstable_rethrow } from "next/navigation";
import { getShopAnalyticsInfo } from "@/lib/shopify";
import { I18N } from "@/lib/shopify/client";
import { AnalyticsRuntime } from "./tracking";

export async function StorefrontScripts() {
  const shop = await getShopAnalyticsInfo().catch((error: unknown) => {
    unstable_rethrow(error);
    console.error("Failed to load shop information for Shopify analytics.", error);
    return null;
  });
  if (!shop) return null;

  return (
    <AnalyticsRuntime
      shop={{ shopId: shop.shopId, myshopifyDomain: shop.myshopifyDomain, storefrontId: "0" }}
      i18n={{ ...I18N.defaultLocale, currency: shop.currency }}
    />
  );
}
