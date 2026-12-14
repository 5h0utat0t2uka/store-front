import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/card/grid";
import { Loading } from "@/components/loading";
import { Pagination } from "@/components/pagination";
import { STORE_ENABLED } from "@/constants";
import Link from "@/i18n/client";
import { getDictionary, getLocale } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { getPageLinks, getPageUrl } from "@/lib/pagination";
import { getProductPage } from "@/lib/shopify";
import { readProductParams } from "@/lib/shopify/listing";
import styles from "./page.module.css";

const pathname = "/products";
type ProductsProps = PageProps<`/[lang]${typeof pathname}`>;

export async function generateMetadata({ searchParams }: ProductsProps, parent: ResolvingMetadata): Promise<Metadata> {
  if (!STORE_ENABLED) notFound();
  const params = readProductParams(await searchParams);
  if (!params) notFound();
  const { tag, page } = params;
  const isJapanese = (await getLocale()) === "ja";
  let title = (await getDictionary()).page[pathname].title;
  let description: string | undefined;
  if (tag) {
    title = isJapanese ? `「${tag}」` : tag;
    description = isJapanese ? `「${tag}」タグが付いた商品を掲載しています。` : `Browse products tagged “${tag}”.`;
  }
  return createPageMetadata({ title, description, page, url: getPageUrl(pathname, page, { tag }) }, parent);
}

async function ProductResults({ searchParams }: Pick<ProductsProps, "searchParams">) {
  const params = readProductParams(await searchParams);
  if (!params) notFound();
  const result = await getProductPage(params);
  if (!result) notFound();

  const { tag, page } = params;
  const { nodes, pagination } = result;
  const dictionary = await getDictionary();
  const pageTitle = dictionary.page[pathname].title;
  const isJapanese = (await getLocale()) === "ja";

  return (
    <main className={styles.main}>
      <h1>{tag || pageTitle}</h1>
      {nodes.length > 0 ? (
        <>
          <ProductGrid products={nodes} heading="h2" />
          <Pagination
            label={isJapanese ? "商品一覧のページ送り" : "Product pagination"}
            {...getPageLinks(pathname, pagination, { tag })}
          />
        </>
      ) : (
        <>
          <p>{isJapanese ? "該当する商品はありません。" : "No products found."}</p>
          {page > 1 && <Link href={getPageUrl(pathname, 1, { tag })}>{dictionary.common.pagination.first}</Link>}
        </>
      )}
      {tag && (
        <Link href={pathname} className={styles.link}>
          {pageTitle}
        </Link>
      )}
    </main>
  );
}

export default function ProductsPage({ searchParams }: ProductsProps) {
  if (!STORE_ENABLED) notFound();
  return (
    <Suspense fallback={<Loading />}>
      <ProductResults searchParams={searchParams} />
    </Suspense>
  );
  // return (
  //   <main className={styles.main}>
  //     <Suspense fallback={<p role="status">商品を読み込んでいます…</p>}>
  //       <ProductResults searchParams={searchParams} />
  //     </Suspense>
  //   </main>
  // );
}
