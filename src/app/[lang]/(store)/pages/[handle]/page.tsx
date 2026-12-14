import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { ShopifyHtml } from "@/app/[lang]/(store)/_components/content";
import { createPageMetadata } from "@/lib/metadata";
import { getPageByHandle, getPageHandles } from "@/lib/shopify";
import { getStoreHandleOrNotFound, getStoreStaticParams } from "@/lib/shopify/handle";
import styles from "./page.module.css";

// Shopify のオンラインストアの「ページ」を、標準と同じ /pages/:handle で表示する。
// 公開中のページをビルド時に生成する。あとから追加したページは、最初のアクセスでは
// loading.tsx を先に返して内容をストリームで届け、裏で生成が終わった後は静的に配信される。
export function generateStaticParams() {
  return getStoreStaticParams(getPageHandles);
}

async function getPage(params: PageProps<"/[lang]/pages/[handle]">["params"]) {
  const handle = await getStoreHandleOrNotFound(params);
  const page = await getPageByHandle(handle);
  if (!page) notFound();
  return page;
}

export async function generateMetadata(
  { params }: PageProps<"/[lang]/pages/[handle]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const page = await getPage(params);
  const title = page.seo?.title?.trim() || page.title;
  const description = page.seo?.description?.trim() || page.bodySummary.trim().slice(0, 160) || undefined;
  return createPageMetadata({ title, description, url: `/pages/${encodeURIComponent(page.handle)}` }, parent);
}

export default async function ContentPage({ params }: PageProps<"/[lang]/pages/[handle]">) {
  const page = await getPage(params);
  return (
    <main className={styles.main}>
      <article>
        <header>
          <h1>{page.title}</h1>
        </header>
        <ShopifyHtml html={page.body} />
      </article>
    </main>
  );
}
