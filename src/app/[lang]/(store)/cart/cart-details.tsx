"use client";

import { CartContents } from "@/components/cart/contents";
import { useCartData } from "@/components/cart/provider";
import { CartView } from "@/components/cookie/tracking";
import type { Dictionary } from "@/i18n/dictionary";

type Props = { loadFailed: boolean; page: Dictionary["page"]["/cart"] };

export function CartDetails({ loadFailed, page }: Props) {
  const isEmpty = useCartData((cart) => cart.totalQuantity === 0);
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
