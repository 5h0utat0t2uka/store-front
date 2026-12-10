"use client";

import { createCartComponents } from "@shopify/hydrogen/react";
import type { cartHandlers } from "./cart-handlers";

// initialData を渡さず、ブラウザでのマウント時に Hydrogen が /api/cart を取得する。
export const { CartProvider, useCart, useCartForm } = createCartComponents<typeof cartHandlers>();
