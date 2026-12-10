import "server-only";
import { type CartDataFromHandlers, createCartServerHandlers } from "@shopify/hydrogen";

// /api/cart の取得（GET）と変更（POST）を処理する。proxy.ts の handleShopifyRoutes に登録する。
export const cartHandlers = createCartServerHandlers();

export type CartLine = CartDataFromHandlers<typeof cartHandlers>["lines"]["nodes"][number];
