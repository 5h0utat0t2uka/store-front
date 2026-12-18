"use client";

import { CartContents } from "@/components/cart/contents";
import { CartLoadError, useCartLoad } from "@/components/cart/initial-load";
import { CartView } from "@/components/cookie/tracking";
import { useCart } from "@/lib/shopify/cart";
import styles from "./page.module.css";

export function CartDetails() {
  const { page, status } = useCartLoad();
  const loading = status === "loading";
  const isEmpty = useCart((state) => state.data.totalQuantity === 0);

  return (
    <>
      <hgroup>
        <h1>{page.title}</h1>
        {status === "error" ? (
          <CartLoadError />
        ) : (
          <p role="status">{loading ? page.loading : isEmpty ? page.empty : page.subtitle}</p>
        )}
      </hgroup>
      {status === "ready" && <CartView />}
      {loading && isEmpty && <div className={styles.skelton} />}
      {status === "ready" && !isEmpty && <CartContents />}
    </>
  );
}
