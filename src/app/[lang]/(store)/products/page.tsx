import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/card/grid";
import { Loading } from "@/components/loading";
import { Pagination } from "@/components/pagination";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import Link from "@/i18n/link";
import { createPageMetadata } from "@/lib/metadata";
import { getProductPage } from "@/lib/shopify";
import { getListingLinks, readListingParams } from "@/lib/shopify/listing";
import styles from "./page.module.css";

const pathname = "/products";

type ProductsProps = PageProps<`/[lang]${typeof pathname}`>;

export async function generateMetadata({ searchParams }: ProductsProps, parent: ResolvingMetadata): Promise<Metadata> {
  if (!STORE_ENABLED) notFound();
  const { tag, after, before } = readListingParams(await searchParams);
  const title = tag ? `「${tag}」` : (await getDictionary()).page[pathname].title;
  const query = new URLSearchParams();
  if (tag) query.set("tag", tag);
  if (after) query.set("after", after);
  if (before) query.set("before", before);
  const url = query.size ? `${pathname}?${query}` : pathname;
  const description = tag ? `「${tag}」タグが付いた商品を掲載しています。` : undefined;
  return createPageMetadata({ title, description, url }, parent);
}

async function ProductResults({ searchParams }: Pick<ProductsProps, "searchParams">) {
  const dictionary = await getDictionary();
  const pageTitle = dictionary.page[pathname].title;
  const { tag, after, before } = readListingParams(await searchParams);
  const page = await getProductPage({ tag, after, before });
  const { firstHref, previousHref, nextHref } = getListingLinks({ pathname, page, tag, after, before });

  return (
    <main className={styles.main}>
      <h1>{tag || pageTitle}</h1>
      {page.nodes.length > 0 ? (
        <>
          <ProductGrid products={page.nodes} heading="h2" />
          <Pagination
            label="商品一覧のページ送り"
            page={page.pagination}
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </>
      ) : (
        <>
          <p>{after || before ? "このページには商品がありません。" : "該当する商品はありません。"}</p>
          {(after || before) && <Link href={firstHref}>{dictionary.common.pagination.first}</Link>}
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
