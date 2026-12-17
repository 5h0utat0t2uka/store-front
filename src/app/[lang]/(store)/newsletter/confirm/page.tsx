import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { ContentBody } from "@/components/content";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { ConfirmationForm } from "./form";
import styles from "./page.module.css";

const pathname = "/newsletter/confirm";

export async function generateMetadata(
  _props: PageProps<`/[lang]${typeof pathname}`>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { page } = await getDictionary();
  return createPageMetadata(
    { title: page[pathname].title, url: pathname, robots: { index: false, follow: false } },
    parent,
  );
}

export default async function ConfirmationPage() {
  if (!STORE_ENABLED) notFound();
  const { page } = await getDictionary();
  return (
    <main className={styles.main}>
      <article>
        <header>
          <h1 id="newsletter-title">{page[pathname].title}</h1>
        </header>
        <ContentBody>
          <ConfirmationForm />
        </ContentBody>
      </article>
    </main>
  );
}
