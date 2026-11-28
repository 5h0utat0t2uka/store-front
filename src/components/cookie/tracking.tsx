"use client";

import {
  AnalyticsEvent,
  getShopifyScriptTags,
  initializeShopifyScripts,
  type ProductPayload,
  type ShopifyScriptsShop,
  type ShopifyScriptsI18n,
} from "@shopify/hydrogen";
import { useCartAnalytics } from "@shopify/hydrogen/react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";
import { useCart, useSuspenseCart } from "@/lib/shopify/cart";
import { reportConsentError, setupConsent, useConsent } from "./consent";

const consent = { mode: "custom-banner", setup: setupConsent } as const;

export function AnalyticsRuntime({ shop, i18n }: { shop: ShopifyScriptsShop; i18n: ShopifyScriptsI18n }) {
  const { choice, analytics } = useConsent();
  const hasChoice = choice !== null;
  useEffect(() => {
    if (hasChoice) void initializeShopifyScripts({ consent, webMcp: false });
  }, [hasChoice]);
  // 標準のタグ一覧には独立して送信する Perf Kit も含まれる。使用するものだけを出力する。
  const { scripts } = getShopifyScriptTags({ shop, i18n, analytics: { channel: "headless" }, consent });
  return scripts.map(({ attributes, innerHTML }) => {
    const { id, src, crossorigin, ...rest } = attributes ?? {};
    switch (id) {
      case "shopify-global-bootstrap":
      case "shopify-analytics-bus":
        return (
          <script key={id} id={id} {...rest}>
            {innerHTML}
          </script>
        );
      case "shopify-consent":
        return (
          hasChoice && <Script key={id} id={id} src={src} crossOrigin={crossorigin} onError={reportConsentError} />
        );
      case "shopify-storefront-analytics":
        return analytics && <Script key={id} id={id} src={src} crossOrigin={crossorigin} />;
      default:
        return null;
    }
  });
}

function CartChanges() {
  useCartAnalytics();
  return null;
}

// カート画面の表示と、popover を実際に開いたときだけ呼ぶ。
export function CartView() {
  const { analytics } = useConsent();
  const cart = useSuspenseCart((state) => state.data);
  const pending = useCart((state) => Boolean(state.revalidating || state.pending.cost || state.pending.note));
  const reported = useRef(false);
  useEffect(() => {
    if (!analytics) {
      reported.current = false;
      return;
    }
    if (pending || reported.current) return;
    reported.current = true;
    window.Shopify?.analytics?.publish(AnalyticsEvent.CART_VIEWED, {
      cart:
        cart.id && cart.updatedAt
          ? {
              id: cart.id.split("?")[0],
              updatedAt: cart.updatedAt,
              cost: cart.cost,
              lines: {
                nodes: cart.lines.nodes.flatMap(({ id, quantity, merchandise, cost }) =>
                  merchandise
                    ? [
                        {
                          id,
                          quantity,
                          merchandise: {
                            id: merchandise.id,
                            title: merchandise.title ?? merchandise.product.title,
                            price: cost.amountPerQuantity,
                            product: {
                              id: merchandise.product.id,
                              title: merchandise.product.title,
                              vendor: merchandise.product.vendor,
                            },
                          },
                        },
                      ]
                    : [],
                ),
              },
            }
          : null,
    });
  }, [analytics, cart, pending]);
  return null;
}

export function PageTracking() {
  const pathname = usePathname();
  const params = useSearchParams();
  const url = `${pathname}?${params}`;
  const { analytics } = useConsent();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (!analytics) {
      previous.current = null;
      return;
    }
    if (previous.current === url) return;
    previous.current = url;
    window.Shopify?.analytics?.publish(AnalyticsEvent.PAGE_VIEWED);
  }, [analytics, url]);
  return analytics ? <CartChanges /> : null;
}

type View =
  | { kind: "product"; product: ProductPayload }
  | { kind: "collection"; id: string; handle: string }
  | { kind: "search"; term: string; totalCount: number };

export function ResourceView(view: View) {
  const { analytics } = useConsent();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (!analytics) {
      previous.current = null;
      return;
    }
    const key = view.kind === "product" ? view.product.id : view.kind === "collection" ? view.id : view.term;
    if (previous.current === key) return;
    previous.current = key;
    const bus = window.Shopify?.analytics;
    switch (view.kind) {
      case "product":
        bus?.publish(AnalyticsEvent.PRODUCT_VIEWED, { products: [{ ...view.product }] });
        break;
      case "collection":
        bus?.publish(AnalyticsEvent.COLLECTION_VIEWED, { collection: { id: view.id, handle: view.handle } });
        break;
      case "search":
        bus?.publish(AnalyticsEvent.SEARCH_VIEWED, {
          searchTerm: view.term,
          searchResults: { totalCount: view.totalCount },
        });
        break;
    }
  }, [analytics, view]);
  return null;
}
