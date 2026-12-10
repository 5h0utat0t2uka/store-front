import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopifyImage } from "@/components/image/shopify";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import Link from "@/i18n/link";
import { createPageMetadata } from "@/lib/metadata";
import { getCollectionLinks } from "@/lib/shopify";
import styles from "./page.module.css";

const pathname = "/collections";

export async function generateMetadata(
  _props: PageProps<`/[lang]${typeof pathname}`>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { page } = await getDictionary();
  return createPageMetadata({ title: page[pathname].title, url: pathname }, parent);
}

async function CollectionLinks() {
  const collections = await getCollectionLinks();
  if (!collections.length) return <p>現在、一覧に表示するコレクションはありません。</p>;

  return (
    <ul className={styles.list}>
      {collections.map(({ handle, title, image }) => (
        <li key={handle} className={styles.item}>
          <Link href={`${pathname}/${encodeURIComponent(handle)}`} className={styles.link}>
            {image && <ShopifyImage src={image.url} alt="" width={80} height={80} loading="lazy" sizes="auto" />}
            <h2>{title}</h2>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Skelton() {
  return (
    <ul className={styles.skelton}>
      {Array.from({ length: 4 }).map((_, i) => (
        <li key={i} className={styles.item}>
          <div></div>
          <p></p>
        </li>
      ))}
    </ul>
  );
}

export default async function CollectionsPage() {
  if (!STORE_ENABLED) notFound();
  const { page } = await getDictionary();
  return (
    <main className={styles.main}>
      <h1>{page[pathname].title}</h1>
      <Suspense fallback={<Skelton />}>
        <CollectionLinks />
      </Suspense>
    </main>
  );
}
