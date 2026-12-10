"use client";

import { CartContents } from "@/components/cart/contents";
import { CartView } from "@/components/cookie/tracking";
import type { Dictionary } from "@/i18n/dictionary";
import { useSuspenseCart } from "@/lib/shopify/cart";

type Props = { loadFailed: boolean; page: Dictionary["page"]["/cart"] };

export function CartDetails({ loadFailed, page }: Props) {
  const isEmpty = useSuspenseCart((state) => state.data.totalQuantity === 0);
  return (
    <>
      <hgroup>
        <h1>{page.title}</h1>
        {loadFailed ? <p role="alert">{page.error}</p> : <p>{isEmpty ? page.empty : page.subtitle}</p>}
      </hgroup>
      {!loadFailed && <CartView />}
      {!isEmpty && <CartContents />}
    </>
  );
}
