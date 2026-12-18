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
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCartLoad } from "@/components/cart/initial-load";
import { useCart } from "@/lib/shopify/cart";
import { reportConsentError, setupConsent, useConsent } from "./consent";
import { createPageVisits } from "./page-visits";

const consent = { mode: "custom-banner", setup: setupConsent } as const;
const pageVisits = createPageVisits();
const getServerVisit = () => null;

function usePageVisit() {
  return useSyncExternalStore(pageVisits.subscribe, pageVisits.getSnapshot, getServerVisit);
}

function pageKey(pathname = window.location.pathname, params = new URLSearchParams(window.location.search)) {
  return `${pathname}?${params}`;
}

export function AnalyticsRuntime({ shop, i18n }: { shop: ShopifyScriptsShop; i18n: ShopifyScriptsI18n }) {
  const { choice, analytics } = useConsent();
  const [globalReady, setGlobalReady] = useState(false);
  const [busReady, setBusReady] = useState(false);
  // 標準のタグ一覧には独立して送信する Perf Kit も含まれる。使用するものだけを出力する。
  const { scripts } = getShopifyScriptTags({ shop, i18n, analytics: { channel: "headless" }, consent });
  return scripts.map(({ attributes, innerHTML }) => {
    const { id, src, crossorigin, ...rest } = attributes ?? {};
    switch (id) {
      case "shopify-global-bootstrap":
        return (
          <Script key={id} id={id} {...rest} strategy="afterInteractive" onReady={() => setGlobalReady(true)}>
            {innerHTML}
          </Script>
        );
      case "shopify-analytics-bus":
        if (!globalReady) return null;
        return (
          <Script key={id} id={id} {...rest} strategy="afterInteractive" onReady={() => setBusReady(true)}>
            {innerHTML}
          </Script>
        );
      case "shopify-consent":
        if (!busReady || choice === null) return null;
        return (
          <Script
            key={id}
            id={id}
            src={src}
            crossOrigin={crossorigin}
            {...rest}
            onReady={() => void initializeShopifyScripts({ consent, webMcp: false })}
            onError={reportConsentError}
          />
        );
      case "shopify-storefront-analytics":
        return analytics && <Script key={id} id={id} src={src} crossOrigin={crossorigin} {...rest} />;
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
export function CartView({ popover = false }: { popover?: boolean }) {
  const { analytics } = useConsent();
  const visit = usePageVisit();
  const cart = useCart((state) => state.data);
  const pending = useCart((state) =>
    Boolean(state.loading || state.revalidating || state.pending.cost || state.pending.note),
  );
  const reportedPopover = useRef(false);
  useEffect(() => {
    if (!analytics) {
      reportedPopover.current = false;
      return;
    }
    const bus = window.Shopify?.analytics;
    if (!bus || pending) return;
    if (popover) {
      if (reportedPopover.current) return;
      reportedPopover.current = true;
    } else if (!pageVisits.markViewed(visit, pageKey(), AnalyticsEvent.CART_VIEWED)) {
      return;
    }
    bus.publish(AnalyticsEvent.CART_VIEWED, {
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
  }, [analytics, cart, pending, popover, visit]);
  return null;
}

export function PageTracking() {
  const pathname = usePathname();
  const params = useSearchParams();
  const url = pageKey(pathname, params);
  const { analytics } = useConsent();
  const { status } = useCartLoad();
  useEffect(() => {
    if (!analytics) {
      pageVisits.setUrl(null);
      return;
    }
    const bus = window.Shopify?.analytics;
    if (bus && url === pageKey() && pageVisits.setUrl(url)) {
      bus.publish(AnalyticsEvent.PAGE_VIEWED);
    }
  }, [analytics, url]);
  // 初回取得した既存の商品を、新しく追加された商品として計測しない。
  return analytics && status === "ready" ? <CartChanges /> : null;
}

type View =
  | { kind: "product"; product: ProductPayload }
  | { kind: "collection"; id: string; handle: string }
  | { kind: "search"; term: string; totalCount: number };

export function ResourceView(view: View) {
  const { analytics } = useConsent();
  const visit = usePageVisit();
  useEffect(() => {
    const bus = window.Shopify?.analytics;
    if (!analytics || !bus) return;
    const id = view.kind === "product" ? view.product.id : view.kind === "collection" ? view.id : view.term;
    if (!pageVisits.markViewed(visit, pageKey(), `${view.kind}:${id}`)) return;
    switch (view.kind) {
      case "product":
        bus.publish(AnalyticsEvent.PRODUCT_VIEWED, { products: [{ ...view.product }] });
        break;
      case "collection":
        bus.publish(AnalyticsEvent.COLLECTION_VIEWED, { collection: { id: view.id, handle: view.handle } });
        break;
      case "search":
        bus.publish(AnalyticsEvent.SEARCH_VIEWED, {
          searchTerm: view.term,
          searchResults: { totalCount: view.totalCount },
        });
        break;
    }
  }, [analytics, view, visit]);
  return null;
}
