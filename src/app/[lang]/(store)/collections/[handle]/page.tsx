import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopifyHtml } from "@/app/[lang]/(store)/_components/content";
import { ProductGrid } from "@/components/card/grid";
import { ResourceView } from "@/components/cookie/tracking";
import { ShopifyImage } from "@/components/image/shopify";
import { Loading } from "@/components/loading";
import { Pagination } from "@/components/pagination";
import { getDictionary } from "@/i18n/dictionary";
import Link from "@/i18n/link";
import { createPageMetadata } from "@/lib/metadata";
import { getCollectionHandles, getCollectionPage } from "@/lib/shopify";
import { getStoreHandleOrNotFound, getStoreStaticParams } from "@/lib/shopify/handle";
import { getListingLinks, readListingParams } from "@/lib/shopify/listing";
import { MAIN_WIDTH } from "@/styles/image-sizes";
import styles from "./page.module.css";

type CollectionProps = PageProps<"/[lang]/collections/[handle]">;

export function generateStaticParams() {
  return getStoreStaticParams(getCollectionHandles);
}

async function readCollection({ params, searchParams }: CollectionProps) {
  const handle = await getStoreHandleOrNotFound(params);
  const { after, before } = readListingParams(await searchParams);
  const collection = await getCollectionPage(handle, after, before);
  if (!collection) notFound();
  const pathname = `/collections/${encodeURIComponent(collection.handle)}` as const;
  return { collection, pathname, after, before };
}

export async function generateMetadata(props: CollectionProps, parent: ResolvingMetadata): Promise<Metadata> {
  const { collection, pathname, after, before } = await readCollection(props);
  const query = new URLSearchParams();
  if (after) query.set("after", after);
  if (before) query.set("before", before);
  const url = query.size ? `${pathname}?${query}` : pathname;
  const title = collection.seo.title?.trim() || collection.title;
  const description = collection.seo.description?.trim() || collection.description.trim().slice(0, 160) || undefined;
  const image = collection.image;
  const images = image ? [{ url: image.url, alt: image.altText?.trim() || collection.title }] : undefined;
  return createPageMetadata({ title, description, url, images }, parent);
}

async function CampaignHero(props: CollectionProps) {
  const { collection } = await readCollection(props);
  if (collection.isCampaign?.value !== "true") return null;
  const heroImage = collection.image;
  if (!heroImage) return null;
  return (
    <div className={styles.hero}>
      <ShopifyImage
        className={styles.collectionImage}
        src={heroImage.url}
        alt={heroImage.altText?.trim() ?? ""}
        fill
        sizes={MAIN_WIDTH}
        loading="eager"
        fetchPriority="high"
      />
      <hgroup className={styles.heroContent}>
        <h1>{collection.title}</h1>
        {collection.descriptionHtml && <ShopifyHtml html={collection.descriptionHtml} />}
      </hgroup>
    </div>
  );
}

async function CollectionResults(props: CollectionProps) {
  const { pagination } = (await getDictionary()).common;
  const { collection, pathname, after, before } = await readCollection(props);
  const isCampaign = collection.isCampaign?.value === "true";
  const heroImage = isCampaign ? collection.image : null;
  const { firstHref, previousHref, nextHref } = getListingLinks({ pathname, page: collection.products, after, before });
  return (
    <>
      <ResourceView kind="collection" id={collection.id} handle={collection.handle} />
      {!isCampaign && <h1>{collection.title}</h1>}
      {isCampaign && <h2>Collection Items</h2>}
      {collection.products.nodes.length > 0 ? (
        <>
          <ProductGrid products={collection.products.nodes} heading="h2" prioritizeFirstRow={!heroImage} />
          <Pagination label="商品一覧のページ送り" previousHref={previousHref} nextHref={nextHref} />
        </>
      ) : (
        <>
          <p>{after || before ? "このページには商品がありません。" : "該当する商品はありません。"}</p>
          {(after || before) && <Link href={firstHref}>{pagination.first}</Link>}
        </>
      )}
      {/*<Link href="/products">All Products</Link>*/}
    </>
  );
}

export default function CollectionPage(props: CollectionProps) {
  return (
    <>
      <Suspense fallback={<Loading />}>
        <CampaignHero {...props} />
        <main className={styles.main}>
          <CollectionResults {...props} />
        </main>
      </Suspense>
    </>
  );
  // return (
  //   <>
  //     <Suspense fallback={null}>
  //       <CampaignHero {...props} />
  //     </Suspense>
  //     <main className={styles.main}>
  //       <Suspense fallback={<p role="status">商品を読み込んでいます…</p>}>
  //         <CollectionResults {...props} />
  //       </Suspense>
  //     </main>
  //   </>
  // );
}
