"use client";

import { CartContents } from "@/components/cart/contents";
import { CartView } from "@/components/cookie/tracking";
import type { Dictionary } from "@/i18n/dictionary";
import { useCart } from "@/lib/shopify/cart";
import styles from "./page.module.css";

type Props = { page: Dictionary["page"]["/cart"] };

export function CartDetails({ page }: Props) {
  const loading = useCart((state) => state.loading);
  const isEmpty = useCart((state) => state.data.totalQuantity === 0);
  const hasError = useCart((state) => state.errors.network.length > 0 || state.errors.cart.userErrors.length > 0);
  const showError = !loading && isEmpty && hasError;

  return (
    <>
      <hgroup>
        <h1>{page.title}</h1>
        {showError ? (
          <p role="alert">{page.error}</p>
        ) : (
          <p role="status">{loading ? page.loading : isEmpty ? page.empty : page.subtitle}</p>
        )}
      </hgroup>
      {!showError && <CartView />}
      {loading && isEmpty && <div className={styles.skelton} />}
      {!isEmpty && <CartContents page={page} />}
    </>
  );
}
