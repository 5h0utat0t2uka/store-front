import "server-only";
import {
  createShopifyRouteHandler,
  gql,
  type PredictiveSearchData,
  type ShopifyRouteHandlerContext,
  StorefrontApiError,
} from "@shopify/hydrogen";
import { MAX_SEARCH_TERM_LENGTH, SEARCH_SUGGESTIONS_PATH } from "./search";

// 商品は /search と同じ通常検索で取得し、入力キーワードの候補だけを予測検索に問い合わせる。
const SEARCH_SUGGESTIONS_QUERY = gql(`
  query SearchSuggestions($term: String!, $limit: Int!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    search(query: $term, types: [PRODUCT], unavailableProducts: LAST, first: $limit) {
      nodes {
        __typename
        ... on Product {
          id
          title
          handle
          trackingParameters
          selectedOrFirstAvailableVariant(selectedOptions: []) {
            id
            image { url altText width height }
            price { amount currencyCode }
          }
        }
      }
    }
    predictiveSearch(query: $term, types: [QUERY], unavailableProducts: LAST, limit: $limit) {
      queries { __typename text styledText trackingParameters }
    }
  }
`);

export const searchHandlers = {
  suggestions: createShopifyRouteHandler(
    SEARCH_SUGGESTIONS_PATH,
    "GET",
    async ({ request, storefrontClient }: Pick<ShopifyRouteHandlerContext, "request" | "storefrontClient">) => {
      const term = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, MAX_SEARCH_TERM_LENGTH);
      const data: PredictiveSearchData = {
        term,
        total: 0,
        items: { products: [], queries: [], collections: [], pages: [], articles: [] },
      };
      const headers = { "Cache-Control": "private, no-store" };
      if (!term) return { type: "json", data, headers };

      const result = await storefrontClient
        .graphql(SEARCH_SUGGESTIONS_QUERY, { variables: { term, limit: 4 }, signal: request.signal })
        .catch((error: unknown) => {
          if (error instanceof StorefrontApiError && error.status === 429) throw error;
          return null;
        });
      // キーワード候補だけが失敗した場合も、取得できた商品を表示する。
      if (!result?.data?.search || result.errors?.some((error) => error.path?.[0] !== "predictiveSearch")) {
        return {
          type: "error",
          status: 502,
          error: { code: "search_suggestions_failed", message: "候補を取得できませんでした。" },
          headers,
        };
      }
      data.items.products = result.data.search.nodes.filter((node) => node.__typename === "Product");
      data.items.queries = result.data.predictiveSearch?.queries ?? [];
      data.total = data.items.products.length + data.items.queries.length;
      return { type: "json", data, headers };
    },
  ),
};
