import "server-only";
import { type CartDataFromHandlers, createCartServerHandlers, createShopifyRouteHandler } from "@shopify/hydrogen";

// /api/cart の取得（GET）と変更（POST）を処理する。proxy.ts の handleShopifyRoutes に登録する。
const handlers = createCartServerHandlers({
  rateLimitHandling: "response",
});

export type CartHandlers = typeof handlers;
export type CartLine = CartDataFromHandlers<CartHandlers>["lines"]["nodes"][number];

export const cartHandlers = {
  get: createShopifyRouteHandler(
    handlers.get.pathname,
    handlers.get.method,
    async (context: Parameters<CartHandlers["get"]>[0]) => {
      const result = await handlers.get(context);
      // refresh() は HTTP 200 の cart: null を空として扱うため、GraphQL エラーは失敗として返す。
      if (!result.data.errors?.length) return result;
      return {
        type: "error",
        status: 502,
        headers: result.headers,
        error: { code: "cart_load_failed", message: "Could not load the cart." },
      };
    },
  ),
  post: handlers.post,
};
