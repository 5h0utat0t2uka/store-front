import "server-only";
import { gql } from "@shopify/hydrogen";
import { headers } from "next/headers";
import { getPagination } from "@/lib/pagination";
import { createBuyerClient, createBuyerRequestContext } from "./client";
import { PRODUCT_CARD_FRAGMENT } from "./product";

// 検索結果の1ページあたりの件数。
const SEARCH_RESULT_COUNT = 3;

// 商品の項目はカタログ一覧とそろえ、同じ商品カードで表示する。
// search は商品以外（記事・ページ）も返せる union なので、__typename で商品だけを取り出す。
const SEARCH_PRODUCTS_QUERY = gql(
  `
  query SearchProducts(
    $term: String!
    $first: Int!
    $after: String
    $includeProducts: Boolean!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    search(
      query: $term
      first: $first
      after: $after
      types: [PRODUCT]
      unavailableProducts: LAST
    ) {
      totalCount
      pageInfo {
        endCursor
        hasNextPage
      }
      nodes @include(if: $includeProducts) {
        __typename
        ...ProductCardFields
      }
    }
  }
`,
  [PRODUCT_CARD_FRAGMENT],
);

// 検索結果はキーワードごとに変わるため "use cache" には入れず、リクエストごとに問い合わせる。
// 入力中の商品候補と同じく、購入者の IP を Storefront API に渡す。
export async function searchProducts(term: string, page: number) {
  const requestContext = createBuyerRequestContext({
    headers: await headers(),
  });
  const storefront = createBuyerClient(requestContext);
  let remaining = (page - 1) * SEARCH_RESULT_COUNT;
  let after: string | undefined;

  // 指定ページの直前まで最大250件ずつカーソルを進め、商品カードは表示分だけ取得する。
  for (;;) {
    const includeProducts = remaining === 0;
    const first = includeProducts ? SEARCH_RESULT_COUNT : Math.min(remaining, 250);
    const result = await storefront.graphql(SEARCH_PRODUCTS_QUERY, {
      variables: { term, first, after, includeProducts },
    });
    if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("\n"));
    const search = result.data?.search;
    if (!search) throw new Error("Missing search results in Shopify response.");

    const pagination = getPagination(page, search.totalCount, SEARCH_RESULT_COUNT);
    if (!pagination) return null;
    if (includeProducts) {
      if (!search.nodes) throw new Error("Missing search products in Shopify response.");
      const products = search.nodes.filter((node) => node.__typename === "Product");
      return { products, totalCount: search.totalCount, pagination };
    }

    const { hasNextPage, endCursor } = search.pageInfo;
    if (!hasNextPage || !endCursor || endCursor === after) {
      throw new Error("Shopify did not advance the search cursor.");
    }
    after = endCursor;
    remaining -= first;
  }
}
