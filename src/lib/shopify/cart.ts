"use client";

import type { CartState } from "@shopify/hydrogen";
import { createCartComponents } from "@shopify/hydrogen/react";
import type { CartHandlers } from "./cart-handlers";

export const { CartProvider, useCart, useCartActions, useCartForm } = createCartComponents<CartHandlers>();

export type CartLoadPhase = "start" | "loading" | "error" | "ready";

// 初回取得の成功後は、数量変更や再検証が失敗しても取得済みのカートを表示し続ける。
export function getCartLoadPhase(phase: CartLoadPhase, state: CartState): CartLoadPhase {
  if (phase !== "loading" || state.revalidating) return phase;
  return state.errors.network.length ? "error" : "ready";
}
