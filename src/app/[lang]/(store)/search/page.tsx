import type { Metadata, ResolvingMetadata, Route } from "next";
import Form from "next/form";
import { notFound } from "next/navigation";
import { Suspense, useId } from "react";
import { ProductGrid } from "@/components/card/grid";
import { ResourceView } from "@/components/cookie/tracking";
import { Pagination } from "@/components/pagination";
import { STORE_ENABLED } from "@/constants";
import { getDictionary, getLocale } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { getPageLinks } from "@/lib/pagination";
import { readSearchParams } from "@/lib/shopify/listing";
import { getSearchUrl, MAX_SEARCH_TERM_LENGTH, SEARCH_PATH } from "@/lib/shopify/search";
import { searchProducts } from "@/lib/shopify/search-server";
import styles from "./page.module.css";

type SearchProps = PageProps<`/[lang]${typeof SEARCH_PATH}`>;
type SearchParams = SearchProps["searchParams"];

function readSearch(params: Awaited<SearchParams>) {
  const result = readSearchParams(params);
  if (!result) notFound();
  return result;
}

export async function generateMetadata({ searchParams }: SearchProps, parent: ResolvingMetadata): Promise<Metadata> {
  if (!STORE_ENABLED) notFound();
  const { term, page } = readSearch(await searchParams);
  const title = term ? `「${term}」の検索結果` : (await getDictionary()).page[SEARCH_PATH].title;
  const description = term ? `「${term}」に一致する商品を検索した結果です。` : undefined;
  return createPageMetadata({ title, description, page, url: getSearchUrl(term, page) }, parent);
}

// 現在の言語の検索ページに GET で送信する。
function SearchForm({ term }: { term: string }) {
  const inputId = useId();

  return (
    <search>
      <Form className={styles.form} action={"" as Route}>
        <label htmlFor={inputId}>キーワード</label>
        <div>
          <input
            // defaultValue は初回の描画にしか反映されないため、キーワードが変わったら作り直す。
            key={term}
            id={inputId}
            type="search"
            name="q"
            defaultValue={term}
            maxLength={MAX_SEARCH_TERM_LENGTH}
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <button type="submit">検索</button>
        </div>
      </Form>
    </search>
  );
}

async function Results({ term, page }: { term: string; page: number }) {
  const result = await searchProducts(term, page);
  if (!result) notFound();
  const { products, totalCount, pagination } = result;
  const isJapanese = (await getLocale()) === "ja";
  const view = <ResourceView kind="search" term={term} totalCount={totalCount} />;
  if (products.length === 0) {
    return (
      <>
        {view}
        <p className={styles.message}>
          <q>{term}</q>に一致する商品は見つかりませんでした。
        </p>
      </>
    );
  }

  return (
    <>
      {view}
      <p className={styles.summary}>
        <q>{term}</q>の検索結果：
        {totalCount > products.length ? `${totalCount} 件中 ${products.length} 件を表示` : `${products.length} 件`}
      </p>
      <ProductGrid products={products} heading="h2" />
      <Pagination
        label={isJapanese ? "検索結果のページ送り" : "Search results pagination"}
        {...getPageLinks(SEARCH_PATH, pagination, { q: term })}
      />
    </>
  );
}

// URL のキーワードはリクエストごとの値なので、読む処理は <Suspense> の内側に置く。
async function Search({ searchParams }: { searchParams: SearchParams }) {
  const { term, page } = readSearch(await searchParams);

  return (
    <>
      <SearchForm term={term} />
      {term ? (
        // キーワードやページが変わったら、その検索結果の読み込み状態を表示する。
        <Suspense
          key={getSearchUrl(term, page)}
          fallback={
            <p className={styles.message} role="status">
              検索しています…
            </p>
          }
        >
          <Results term={term} page={page} />
        </Suspense>
      ) : (
        <p className={styles.message}>キーワードを入力して検索してください。</p>
      )}
    </>
  );
}

export default async function SearchPage({ searchParams }: SearchProps) {
  if (!STORE_ENABLED) notFound();
  const { page } = await getDictionary();
  return (
    <main className={styles.main}>
      <h1>{page[SEARCH_PATH].title}</h1>
      {/* キーワードが届くまでは、空の検索フォームを先に表示する。 */}
      <Suspense fallback={<SearchForm term="" />}>
        <Search searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
