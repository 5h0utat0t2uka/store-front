import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Pagination } from "@/components/pagination";
import { getDictionary } from "@/i18n/dictionary";
import Link from "@/i18n/link";
import { createPageMetadata } from "@/lib/metadata";
import { FEATURE_LIST_SIZES } from "@/styles/image-sizes";
import { features } from "./_data";
import styles from "./page.module.css";

const pathname = "/features";

type FeaturesProps = PageProps<`/[lang]${typeof pathname}`>;

const PAGE_SIZE = 3;
const PAGE_COUNT = Math.max(1, Math.ceil(features.length / PAGE_SIZE));

async function getPageNumber(searchParams: FeaturesProps["searchParams"]) {
  const { page = "1" } = await searchParams;
  if (typeof page !== "string" || !/^[1-9]\d*$/.test(page)) notFound();
  const number = Number(page);
  if (number > PAGE_COUNT) notFound();
  return number;
}

function getPageUrl(page: number) {
  return page === 1 ? pathname : (`${pathname}?page=${page}` as const);
}

export async function generateMetadata({ searchParams }: FeaturesProps, parent: ResolvingMetadata): Promise<Metadata> {
  const pageTitle = (await getDictionary()).page[pathname].title;
  const page = await getPageNumber(searchParams);
  const title = page === 1 ? pageTitle : `${pageTitle}（${page}ページ目）`;
  return createPageMetadata({ title, url: getPageUrl(page) }, parent);
}

async function FeatureResults({ searchParams }: Pick<FeaturesProps, "searchParams">) {
  const page = await getPageNumber(searchParams);
  const start = (page - 1) * PAGE_SIZE;
  return (
    <>
      <ul className={styles.entries}>
        {features.slice(start, start + PAGE_SIZE).map(({ date, title, href, image }, index) => (
          <li key={href} className={styles.entry}>
            <div className={styles.frame}>
              <Image {...image} alt="" sizes={FEATURE_LIST_SIZES} loading={index < PAGE_SIZE ? "eager" : "lazy"} />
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
        label="特集一覧のページ送り"
        previousHref={page > 1 ? getPageUrl(page - 1) : undefined}
        nextHref={page < PAGE_COUNT ? getPageUrl(page + 1) : undefined}
        page={{ current: page, total: PAGE_COUNT }}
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
