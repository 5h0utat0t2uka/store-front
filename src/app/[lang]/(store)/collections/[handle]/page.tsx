import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopifyHtml } from "@/app/[lang]/(store)/_components/content";
import { ProductGrid } from "@/components/card/grid";
import { ResourceView } from "@/components/cookie/tracking";
import { ShopifyImage } from "@/components/image/shopify";
import { Loading } from "@/components/loading";
import { Pagination } from "@/components/pagination";
import { IMAGE_SIZES } from "@/constants";
import { getLocale } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { getPageLinks, getPageUrl, readPageNumber } from "@/lib/pagination";
import { getCollectionHandles, getCollectionPage } from "@/lib/shopify";
import { getStoreHandleOrNotFound, getStoreStaticParams } from "@/lib/shopify/handle";
import styles from "./page.module.css";

type CollectionProps = PageProps<"/[lang]/collections/[handle]">;

export function generateStaticParams() {
  return getStoreStaticParams(getCollectionHandles);
}

async function readCollection({ params, searchParams }: CollectionProps) {
  const handle = await getStoreHandleOrNotFound(params);
  const page = readPageNumber((await searchParams).page);
  if (!page) notFound();
  const result = await getCollectionPage(handle, page);
  if (!result) notFound();
  const pathname = `/collections/${encodeURIComponent(result.collection.handle)}` as const;
  return { ...result, pathname };
}

export async function generateMetadata(props: CollectionProps, parent: ResolvingMetadata): Promise<Metadata> {
  const { collection, pathname, pagination } = await readCollection(props);
  const url = getPageUrl(pathname, pagination.current);
  const title = collection.seo.title?.trim() || collection.title;
  const description = collection.seo.description?.trim() || collection.description.trim().slice(0, 160) || undefined;
  const image = collection.image;
  const images = image ? [{ url: image.url, alt: image.altText?.trim() || collection.title }] : undefined;
  return createPageMetadata({ title, description, url, images, page: pagination.current }, parent);
}

async function CollectionResults(props: CollectionProps) {
  const { collection, pathname, nodes, pagination } = await readCollection(props);
  const heroImage = collection.isCampaign?.value === "true" ? collection.image : null;
  const isJapanese = (await getLocale()) === "ja";

  return (
    <>
      {heroImage && (
        <div className={styles.hero}>
          <ShopifyImage
            className={styles.collectionImage}
            src={heroImage.url}
            alt={heroImage.altText?.trim() ?? ""}
            fill
            sizes={IMAGE_SIZES.collectionHero}
            loading="eager"
            fetchPriority="high"
          />
          <hgroup className={styles.heroContent}>
            <h1>{collection.title}</h1>
            {collection.descriptionHtml && <ShopifyHtml html={collection.descriptionHtml} />}
          </hgroup>
        </div>
      )}
      <main className={styles.main}>
        <ResourceView kind="collection" id={collection.id} handle={collection.handle} />
        {heroImage ? <h2>Collection Items</h2> : <h1>{collection.title}</h1>}
        {nodes.length > 0 ? (
          <ProductGrid products={nodes} heading="h2" prioritizeFirstRow={!heroImage} />
        ) : (
          <p>{isJapanese ? "該当する商品はありません。" : "No products found."}</p>
        )}
        <Pagination
          label={isJapanese ? "商品一覧のページ送り" : "Collection pagination"}
          {...getPageLinks(pathname, pagination)}
        />
      </main>
    </>
  );
}

export default function CollectionPage(props: CollectionProps) {
  return (
    <Suspense fallback={<Loading />}>
      <CollectionResults {...props} />
    </Suspense>
  );
}
