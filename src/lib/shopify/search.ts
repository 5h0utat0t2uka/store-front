import { defineShopifyRouteTemplates } from "@shopify/hydrogen";
import { getPageUrl } from "@/lib/pagination";

export { MAX_SEARCH_TERM_LENGTH } from "./listing";

// 検索結果のページ。検索フォームの送信先と、候補から検索結果へ進むリンクに使う。
export const SEARCH_PATH = "/search";
export const SEARCH_SUGGESTIONS_PATH = "/api/search-suggestions";

// 商品ページなどのパスは Shopify の標準（/products/:handle、/search）のまま使うため、上書きしない。
// 候補のリンクを組み立てる getPredictiveSearchItemUrl に渡す。
export const routeTemplates = defineShopifyRouteTemplates({});

export function getSearchUrl(term: string, page = 1) {
  return getPageUrl(SEARCH_PATH, page, { q: term });
}
