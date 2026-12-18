"use client";

import { createContext, type ReactNode, use, useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/server";
import { type CartLoadPhase, getCartLoadPhase, useCart, useCartActions } from "@/lib/shopify/cart";
import styles from "./initial-load.module.css";

type CartPage = Dictionary["page"]["/cart"];
type Status = Exclude<CartLoadPhase, "start">;

const CartLoadContext = createContext<{ status: Status; page: CartPage; retry: () => void } | null>(null);

export function CartInitialLoad({ page, children }: { page: CartPage; children: ReactNode }) {
  const { refresh } = useCartActions();
  const [phase, setPhase] = useState<CartLoadPhase>("start");
  const loading = useCart((state) => state.loading);
  const result = useCart((state) => getCartLoadPhase(phase, state));

  useEffect(() => {
    if (phase !== "start") return;
    // 親の CartProvider がストアに接続してから開始する。Strict Mode で破棄された実行は取り消す。
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      refresh();
      setPhase("loading");
    });
    return () => {
      cancelled = true;
    };
  }, [phase, refresh]);

  if (phase !== result) setPhase(result);

  const status = phase === "start" || loading ? "loading" : phase;
  return <CartLoadContext value={{ status, page, retry: () => setPhase("start") }}>{children}</CartLoadContext>;
}

export function useCartLoad() {
  const value = use(CartLoadContext);
  if (!value) throw new Error("useCartLoad must be used inside CartInitialLoad.");
  return value;
}

export function CartLoadError({ id }: { id?: string }) {
  const { page, retry } = useCartLoad();
  return (
    <p className={styles.error}>
      <span role="alert" id={id}>
        {page.error}
      </span>
      <button type="button" onClick={retry}>
        {page.retry}
      </button>
    </p>
  );
}
