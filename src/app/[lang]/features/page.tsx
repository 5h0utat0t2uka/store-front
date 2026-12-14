import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Pagination } from "@/components/pagination";
import { IMAGE_SIZES } from "@/constants";
import Link from "@/i18n/client";
import { getDictionary, getLocale } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { getPageLinks, getPageUrl, getPagination, readPageNumber } from "@/lib/pagination";
import { features } from "./_data";
import styles from "./page.module.css";

const pathname = "/features";

type FeaturesProps = PageProps<`/[lang]${typeof pathname}`>;

const PAGE_SIZE = 3;

async function readPage(searchParams: FeaturesProps["searchParams"]) {
  const current = readPageNumber((await searchParams).page);
  const page = current && getPagination(current, features.length, PAGE_SIZE);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ searchParams }: FeaturesProps, parent: ResolvingMetadata): Promise<Metadata> {
  const title = (await getDictionary()).page[pathname].title;
  const { current } = await readPage(searchParams);
  return createPageMetadata({ title, page: current, url: getPageUrl(pathname, current) }, parent);
}

async function FeatureResults({ searchParams }: Pick<FeaturesProps, "searchParams">) {
  const page = await readPage(searchParams);
  const isJapanese = (await getLocale()) === "ja";
  const start = (page.current - 1) * PAGE_SIZE;
  return (
    <>
      <ul className={styles.entries}>
        {features.slice(start, start + PAGE_SIZE).map(({ date, title, href, image }) => (
          <li key={href} className={styles.entry}>
            <div className={styles.frame}>
              <Image {...image} alt="" sizes={IMAGE_SIZES.featureList} loading="eager" />
            </div>
            <div className={styles.meta}>
              <time dateTime={date}>{date}</time>
              <h3 className={styles.title}>
                <Link href={href} className={styles.link}>
                  {title}
                </Link>
              </h3>
            </div>
          </li>
        ))}
      </ul>
      <Pagination
        label={isJapanese ? "特集一覧のページ送り" : "Feature pagination"}
        {...getPageLinks(pathname, page)}
        prefetch
      />
    </>
  );
}

export default async function FeaturesPage({ searchParams }: FeaturesProps) {
  const { page } = await getDictionary();
  return (
    <main className={styles.main}>
      <h1>{page[pathname].title}</h1>
      <Suspense fallback={<p role="status">特集を読み込んでいます…</p>}>
        <FeatureResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
