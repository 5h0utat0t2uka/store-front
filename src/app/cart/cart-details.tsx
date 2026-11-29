"use client";

import { CartContents } from "@/components/cart/contents";
import { useSuspenseCart } from "@/lib/shopify/cart";

export function CartDetails({ loadFailed }: { loadFailed: boolean }) {
  const isEmpty = useSuspenseCart((state) => state.data.totalQuantity === 0);
  return (
    <>
      <hgroup>
        <h1>Cart</h1>
        {loadFailed ? (
          <p role="alert">カートを取得できませんでした。</p>
        ) : (
          <p>{isEmpty ? "カートに商品はありません。" : "税金と送料はチェックアウト時に計算されます。"}</p>
        )}
      </hgroup>
      {!isEmpty && <CartContents />}
    </>
  );
}
