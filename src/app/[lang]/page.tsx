import type { Metadata, ResolvingMetadata } from "next";
import { io } from "next/cache";
import Image from "next/image";
import { Suspense } from "react";
import { ProductGrid } from "@/components/card/grid";
import { CarouselTrack } from "@/components/carousel/track";
import { IMAGE_SIZES, STORE_ENABLED } from "@/constants";
import Link from "@/i18n/client";
import { getDictionary, getLocale } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { selectCarouselSlides } from "@/lib/microcms/carousel";
import { getCarouselContents, getInformationContents } from "@/lib/microcms/client";
import { selectInformationEntries } from "@/lib/microcms/information";
import { getHomeProducts } from "@/lib/shopify";
import { features } from "./features/_data";
import styles from "./page.module.css";

const pathname = "/";

export async function generateMetadata(_props: PageProps<"/[lang]">, parent: ResolvingMetadata): Promise<Metadata> {
  const { page } = await getDictionary();
  return createPageMetadata({ title: page[pathname].title, url: pathname }, parent);
}

async function Carousel() {
  const locale = await getLocale();
  // 一覧だけをキャッシュし、公開期間はリクエストごとにサーバーで判定する。
  await io();
  const contents = await getCarouselContents().catch((error: unknown) => {
    console.error("Failed to load the microCMS carousel.", error instanceof Error ? error.message : error);
    return [];
  });
  const slides = selectCarouselSlides(contents, locale, Date.now());
  if (slides.length === 0) return null;

  return (
    <section
      className={styles.carousel}
      aria-roledescription={locale === "ja" ? "カルーセル" : "carousel"}
      aria-label={locale === "ja" ? "ピックアップ" : "Highlights"}
    >
      <CarouselTrack>
        {slides.map(({ id, title, description, banner, link, label }, index) => (
          <li key={id} className={styles.item}>
            <Image
              src={banner.url}
              alt={banner.alt ?? ""}
              fill
              sizes={index === 0 ? IMAGE_SIZES.homeCarousel : "auto"}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              decoding={index === 0 ? "sync" : "auto"}
            />
            <div className={styles.caption}>
              <h2 className={styles.heading}>{title}</h2>
              <p className={styles.description}>{description}</p>
              {typeof link === "string" ? (
                <a className={styles.link} href={link} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ) : (
                <Link className={styles.link} href={link} prefetch={index === 0 ? true : "auto"}>
                  {label}
                </Link>
              )}
            </div>
          </li>
        ))}
      </CarouselTrack>
    </section>
  );
}

async function Information() {
  const locale = await getLocale();
  await io();
  const contents = await getInformationContents().catch((error: unknown) => {
    console.error("Failed to load microCMS information.", error instanceof Error ? error.message : error);
    return [];
  });
  const entries = selectInformationEntries(contents, locale, Date.now());
  if (!entries.length) return null;

  return (
    <section className={styles.information}>
      <h2>Information</h2>
      <div>
        <ul className={styles.list}>
          {entries.map(({ id, date, displayDate, title, description, hasBody }) => (
            <li key={id} className={styles.item}>
              <time dateTime={date}>{displayDate}</time>
              <div>
                <h3>{hasBody ? <Link href={`/information/${encodeURIComponent(id)}`}>{title}</Link> : title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

async function Products() {
  // キャッシュした結果をビルド時に静的シェルへ含め、cacheLife の間隔で再検証する。
  const products = await getHomeProducts();
  if (products.length === 0) {
    return <p className={styles.message}>現在、掲載中の商品はありません。</p>;
  }
  return <ProductGrid products={products} prioritizeFirstRow={false} />;
}

export default function Home(_props: PageProps<"/[lang]">) {
  return (
    <>
      <Suspense fallback={<div className={styles.carousel} aria-hidden="true" />}>
        <Carousel />
      </Suspense>

      <main className={styles.main}>
        <Suspense fallback={null}>
          <Information />
        </Suspense>
        <section className={styles.features}>
          <h2>Features</h2>
          <ul className={styles.cards}>
            {features.slice(0, 3).map(({ date, title, href, image }) => (
              <li key={href} className={styles.card}>
                <div className={styles.frame}>
                  <Image {...image} alt="" sizes="auto" loading="lazy" />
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
          <Link href="/features" className={styles.link} aria-label="View all features">
            View All
          </Link>
        </section>

        {STORE_ENABLED && (
          <section className={styles.products}>
            <h2>Products</h2>
            <Suspense fallback={null}>
              <Products />
            </Suspense>
            <Link href="/products" className={styles.link}>
              View All
            </Link>
          </section>
        )}
      </main>
    </>
  );
}
