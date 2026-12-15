import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ContentBody } from "@/components/content";
import { isLocale } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { getInformationContents } from "@/lib/microcms/client";
import { hasInformationBody, selectInformationEntry } from "@/lib/microcms/information";
import { sanitizeInformationBody } from "@/lib/microcms/sanitize";
import styles from "./page.module.css";

type Props = PageProps<"/[lang]/information/[id]">;

export async function generateStaticParams({ params: { lang } }: { params: { lang: string } }) {
  if (!isLocale(lang)) notFound();
  const contents = await getInformationContents();
  const paths = contents.flatMap((item) => (selectInformationEntry(item, lang)?.body ? [{ id: item.id }] : []));
  // Cache Components は空配列を許可しない。本文がない場合は getEntry で 404 にする。
  return paths.length ? paths : [{ id: "__placeholder__" }];
}

const getEntry = cache(async (id: string) => {
  const [contents, locale] = await Promise.all([getInformationContents(), getLocale()]);
  const item = contents.find((entry) => encodeURIComponent(entry.id) === id);
  const entry = item && selectInformationEntry(item, locale);
  if (!entry?.body) notFound();
  const html = sanitizeInformationBody(entry.body, locale);
  if (!hasInformationBody(html)) notFound();
  return { ...entry, body: { __html: html } };
});

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const { id, title, description } = await getEntry((await params).id);
  return createPageMetadata({ title, description, url: `/information/${encodeURIComponent(id)}` }, parent);
}

export default async function InformationPage({ params }: Props) {
  const { title, body } = await getEntry((await params).id);
  return (
    <main className={styles.main}>
      <article>
        <header>
          <h1>{title}</h1>
        </header>
        <ContentBody>
          <div
            className={styles.body}
            // oxlint-disable-next-line react/no-danger -- sanitizeInformationBody で許可した HTML のみ。
            dangerouslySetInnerHTML={body}
          />
        </ContentBody>
      </article>
    </main>
  );
}
