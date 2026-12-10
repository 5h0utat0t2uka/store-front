"use client";

import { createContext, type ReactNode, use } from "react";
import { CartProvider, useSuspenseCart } from "@/lib/shopify/cart";
import type { Cart, CartSeedData } from "@/lib/shopify/cart-handlers";

const ServerCart = createContext<Promise<CartSeedData> | null>(null);

type Props = {
  cartData: Promise<CartSeedData>;
  children: ReactNode;
};

export function CartRoot({ cartData, children }: Props) {
  // 事前レンダリングでは購入者の情報が確定しないため、Hydrogen の初期ロードはブラウザでだけ開始する。
  const server = typeof window === "undefined";
  return (
    <ServerCart value={server ? cartData : null}>
      <CartProvider initialData={server ? undefined : cartData}>{children}</CartProvider>
    </ServerCart>
  );
}

// SSR では明細を表示する Suspense 境界の内側だけで待ち、ブラウザでは同じカートの変更を購読する。
export function useCartData<T>(select: (cart: Cart) => T) {
  const initialData = use(ServerCart);
  const initialCart = initialData && use(initialData).cart;
  return useSuspenseCart((state) => select(initialCart ?? state.data));
}
