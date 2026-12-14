import "server-only";
import { gql, type SelectedOption, type StorefrontApi } from "@shopify/hydrogen";
import { cacheLife } from "next/cache";
import { getPagination } from "@/lib/pagination";
import { createCatalogClient } from "./client";
import { PRODUCT_CARD_FRAGMENT, PRODUCT_VARIANT_FRAGMENT } from "./product";

const SHOP_ANALYTICS_QUERY = gql(`
  query ShopAnalytics($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    localization { country { currency { isoCode } } }
    shop { id }
  }
`);

const PRODUCT_IDS_FRAGMENT = gql(`
  fragment ProductIds on ProductConnection {
    nodes { id }
    pageInfo { hasNextPage endCursor }
  }
`);

const HOME_PRODUCTS_QUERY = gql(
  `
  query HomeProducts($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 4) {
      nodes { ...ProductCardFields }
    }
  }
`,
  [PRODUCT_CARD_FRAGMENT],
);

const CATALOG_INDEX_QUERY = gql(
  `
  query CatalogIndex($after: String, $query: String, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 250, after: $after, query: $query) {
      ...ProductIds
    }
  }
`,
  [PRODUCT_IDS_FRAGMENT],
);

const PRODUCT_CARDS_BY_ID_QUERY = gql(
  `
  query ProductCardsById($ids: [ID!]!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      __typename
      ...ProductCardFields
    }
  }
`,
  [PRODUCT_CARD_FRAGMENT],
);

const PRODUCT_CARD_QUERY = gql(
  `
  query ProductCardByHandle($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...ProductCardFields
    }
  }
`,
  [PRODUCT_CARD_FRAGMENT],
);

const COLLECTION_QUERY = gql(
  `
  query CollectionIndex($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      isCampaign: metafield(namespace: "custom", key: "is_campaign") {
        value
      }
      description
      descriptionHtml
      image {
        url
        altText
        width
        height
      }
      seo {
        title
        description
      }
      products(first: 250) {
        ...ProductIds
      }
    }
  }
`,
  [PRODUCT_IDS_FRAGMENT],
);

const COLLECTION_PRODUCT_IDS_QUERY = gql(
  `
  query CollectionProductIds($handle: String!, $after: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 250, after: $after) {
        ...ProductIds
      }
    }
  }
`,
  [PRODUCT_IDS_FRAGMENT],
);

const COLLECTION_LIST_QUERY = gql(`
  query CollectionList($first: Int!, $after: String, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collections(first: $first, after: $after, sortKey: TITLE) {
      nodes {
        handle
        title
        isCampaign: metafield(namespace: "custom", key: "is_campaign") {
          value
        }
        image {
          url
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`);

// requiresSellingPlan から adjacentVariants までは、Hydrogen の商品フォーム
// （バリアントの解決とカートへの追加）が使う。
const PRODUCT_QUERY = gql(
  `
  query ProductDetails(
    $handle: String!
    $selectedOptions: [SelectedOptionInput!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      handle
      title
      description
      descriptionHtml
      tags
      vendor
      requiresSellingPlan
      encodedVariantExistence
      encodedVariantAvailability
      options {
        name
        optionValues {
          name
          firstSelectableVariant {
            ...ProductVariantFields
          }
        }
      }
      selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions) {
        ...ProductVariantFields
      }
      adjacentVariants(selectedOptions: $selectedOptions) {
        ...ProductVariantFields
      }
      category {
        name
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
        maxVariantPrice {
          amount
          currencyCode
        }
      }
      featuredImage {
        url
        altText
        width
        height
      }
      images(first: 20) {
        nodes {
          url
          altText
          width
          height
        }
      }
      seo {
        title
        description
      }
    }
  }
`,
  [PRODUCT_VARIANT_FRAGMENT],
);

const RELATED_PRODUCTS_QUERY = gql(
  `
  query RelatedProducts($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      relatedProducts: metafield(
        namespace: "shopify--discovery--product_recommendation"
        key: "related_products"
      ) {
        # list.product_reference の上限まで、選択された商品をまとめて取得する。
        references(first: 128) {
          nodes {
            __typename
            ...ProductCardFields
          }
        }
      }
    }
  }
`,
  [PRODUCT_CARD_FRAGMENT],
);

// オンラインストアの「ページ」（管理画面のオンラインストア → ページ）。body は HTML で返る。
const PAGE_QUERY = gql(`
  query PageDetails(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    page(handle: $handle) {
      id
      handle
      title
      body
      bodySummary
      seo {
        title
        description
      }
    }
  }
`);

const PAGE_HANDLES_QUERY = gql(`
  query PageHandles($first: Int!) {
    pages(first: $first) {
      nodes {
        handle
      }
    }
  }
`);

export type ProductSummary = StorefrontApi.ResultOf<typeof HOME_PRODUCTS_QUERY>["products"]["nodes"][number];

export type ProductDetail = NonNullable<StorefrontApi.ResultOf<typeof PRODUCT_QUERY>["product"]>;

export type ContentPage = NonNullable<StorefrontApi.ResultOf<typeof PAGE_QUERY>["page"]>;

// 各関数の結果はビルド時の静的生成に含まれ、cacheLife の revalidate の間隔で再検証される。
// expire を 5 分未満、stale を 30 秒未満、revalidate を 0 にすると静的生成から外れ、
// その部分はリクエストごとの描画になる。
// stale が 5 分未満の結果は静的生成には含まれるが、App Shell（遷移時に先に表示する共通部分）からは外れる。
// ルートレイアウトの計測スクリプトが参照するショップ情報は App Shell に含める。
export async function getShopAnalyticsInfo() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3_600 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(SHOP_ANALYTICS_QUERY);
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  const shopId = result.data?.shop?.id;
  const currency = result.data?.localization?.country?.currency?.isoCode;
  if (!shopId || !currency) {
    throw new Error("Missing shop ID or currency in Shopify Storefront API response.");
  }
  return { shopId, currency, myshopifyDomain: new URL(storefront.storeUrl).hostname };
}

export async function getHomeProducts(): Promise<ProductSummary[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const result = await createCatalogClient().graphql(HOME_PRODUCTS_QUERY);
  if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("\n"));
  const nodes = result.data?.products?.nodes;
  if (!nodes) throw new Error("Missing home products in Shopify response.");
  return nodes;
}

const CATALOG_PAGE_SIZE = 8;

// ProductConnection は総件数を返さないため、タグごとに表示順のまま商品IDをまとめる。
async function getCatalogIndex(tag?: string) {
  "use cache: remote";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const storefront = createCatalogClient();
  // タグ全体を1つの検索値として渡す。空白、引用符、* などを検索演算子として扱わせない。
  const query = tag ? `tag:"${tag.replace(/[\\":()*]/g, "\\$&")}"` : undefined;
  const ids: string[] = [];
  let after: string | undefined;
  for (;;) {
    const result = await storefront.graphql(CATALOG_INDEX_QUERY, { variables: { query, after } });
    if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("\n"));
    const products = result.data?.products;
    if (!products) throw new Error("Missing catalog index in Shopify response.");
    for (const product of products.nodes) ids.push(product.id);

    const { hasNextPage, endCursor } = products.pageInfo;
    if (!hasNextPage) return ids;
    if (!endCursor || endCursor === after) throw new Error("Shopify did not advance the catalog cursor.");
    after = endCursor;
  }
}

async function getProductCards(ids: string[]): Promise<ProductSummary[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const result = await createCatalogClient().graphql(PRODUCT_CARDS_BY_ID_QUERY, { variables: { ids } });
  if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("\n"));
  if (!result.data?.nodes) throw new Error("Missing product cards in Shopify response.");
  return result.data.nodes.filter((node) => node?.__typename === "Product");
}

async function getCatalogPage(ids: string[], page: number) {
  const pagination = getPagination(page, ids.length, CATALOG_PAGE_SIZE);
  if (!pagination) return null;

  const start = (page - 1) * CATALOG_PAGE_SIZE;
  const visible = ids.slice(start, start + CATALOG_PAGE_SIZE);
  const nodes = visible.length ? await getProductCards(visible) : [];
  return { nodes, pagination };
}

export async function getProductPage({ tag, page }: { tag?: string; page: number }) {
  return getCatalogPage(await getCatalogIndex(tag), page);
}

async function getCollectionIndex(handle: string) {
  "use cache: remote";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(COLLECTION_QUERY, { variables: { handle } });
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }
  if (result.data?.collection === undefined) {
    throw new Error("Failed to fetch collection from Shopify Storefront API: Invalid response format.");
  }
  if (!result.data.collection) return null;

  // コレクションの並び順を保ち、2回目以降は商品IDとカーソルだけを取得する。
  const { products, ...collection } = result.data.collection;
  const ids = products.nodes.map((product) => product.id);
  let pageInfo = products.pageInfo;
  while (pageInfo.hasNextPage) {
    const after: string | null = pageInfo.endCursor;
    if (!after) throw new Error("Missing collection cursor in Shopify response.");
    const batch = await storefront.graphql(COLLECTION_PRODUCT_IDS_QUERY, { variables: { handle, after } });
    if (batch.errors?.length) throw new Error(batch.errors.map((error) => error.message).join("\n"));
    const next = batch.data?.collection?.products;
    if (!next) throw new Error("Missing collection products in Shopify response.");
    if (next.pageInfo.endCursor === after) throw new Error("Shopify did not advance the collection cursor.");
    for (const product of next.nodes) ids.push(product.id);
    pageInfo = next.pageInfo;
  }
  return { collection, ids };
}

export async function getCollectionPage(handle: string, page: number) {
  const index = await getCollectionIndex(handle);
  if (!index) return null;
  const products = await getCatalogPage(index.ids, page);
  return products ? { collection: index.collection, ...products } : null;
}

export async function getProductCardByHandle(handle: string): Promise<ProductSummary | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(PRODUCT_CARD_QUERY, { variables: { handle } });
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }
  if (result.data?.product === undefined) {
    throw new Error("Failed to fetch product card from Shopify Storefront API: Invalid response format.");
  }
  return result.data.product;
}

export async function getProductByHandle(
  handle: string,
  selectedOptions: SelectedOption[] = [],
): Promise<ProductDetail | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(PRODUCT_QUERY, { variables: { handle, selectedOptions } });
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  // 正常な null（商品なし）だけを呼び出し側で notFound() に変換する。
  // 通信障害や不正なレスポンスを商品なしとしてキャッシュしない。
  if (!result.data || result.data.product === undefined) {
    throw new Error("Failed to fetch product from Shopify Storefront API: Invalid response format.");
  }
  return result.data.product;
}

export async function getRelatedProducts(handle: string): Promise<ProductSummary[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const result = await createCatalogClient().graphql(RELATED_PRODUCTS_QUERY, { variables: { handle } });
  if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("\n"));
  if (result.data?.product === undefined) {
    throw new Error("Failed to fetch related products from Shopify Storefront API: Invalid response format.");
  }

  const nodes = result.data.product?.relatedProducts?.references?.nodes ?? [];
  return nodes.filter((node) => node.__typename === "Product");
}

// ビルド時に生成するページの上限。超えた分は最初のアクセスで生成される。
const STATIC_PAGE_COUNT = 50;

async function getCollectionListPage(after?: string) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3_600 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(COLLECTION_LIST_QUERY, { variables: { first: STATIC_PAGE_COUNT, after } });
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  const collections = result.data?.collections;
  if (!collections?.pageInfo || !Array.isArray(collections.nodes)) {
    throw new Error("Failed to fetch collections from Shopify Storefront API: Invalid response format.");
  }
  return collections;
}

export async function getCollectionHandles() {
  const { nodes } = await getCollectionListPage();
  return nodes.map(({ handle }) => ({ handle }));
}

export async function getCollectionLinks() {
  let page = await getCollectionListPage();
  const links = [...page.nodes];
  while (page.pageInfo.hasNextPage) {
    const cursor = page.pageInfo.endCursor;
    if (!cursor) throw new Error("Shopify returned a collection page without a continuation cursor.");
    page = await getCollectionListPage(cursor);
    links.push(...page.nodes);
  }
  return links.filter(({ isCampaign }) => isCampaign?.value !== "true");
}

export async function getPageHandles(): Promise<{ handle: string }[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3_600 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(PAGE_HANDLES_QUERY, {
    variables: { first: STATIC_PAGE_COUNT },
  });
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  const pages = result.data?.pages?.nodes;
  if (!Array.isArray(pages)) {
    throw new Error("Failed to fetch pages from Shopify Storefront API: Invalid response format.");
  }
  return pages;
}

export async function getPageByHandle(handle: string): Promise<ContentPage | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3_600 });

  const storefront = createCatalogClient();
  const result = await storefront.graphql(PAGE_QUERY, {
    variables: { handle },
  });
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  // 正常な null（ページなし）だけを呼び出し側で notFound() に変換する。
  // 通信障害や不正なレスポンスをページなしとしてキャッシュしない。
  if (!result.data || result.data.page === undefined) {
    throw new Error("Failed to fetch page from Shopify Storefront API: Invalid response format.");
  }
  return result.data.page;
}
