import type { Metadata, ResolvingMetadata } from "next";
import { ContentBody } from "@/components/content";
import { getLocale, getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

const pathname = "/about";

export async function generateMetadata(
  _props: PageProps<`/[lang]${typeof pathname}`>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { page } = await getDictionary();
  return createPageMetadata({ title: page[pathname].title, url: pathname }, parent);
}

export default async function AboutPage() {
  const lang = await getLocale();
  const { page } = await getDictionary();
  return (
    <main className={styles.main}>
      <article>
        <header>
          <h1>{page[pathname].title}</h1>
        </header>
        <ContentBody>
          <p>
            {lang === "ja"
              ? "このサイトはNext.jsアプリでVercelにデプロイされています。"
              : "This site is deployed on Vercel as a Next.js application."}
          </p>
          <p>
            {lang === "ja"
              ? "フロントはReactの柔軟な表現でUIの実装を行い、バックエンドのECやCMSの機能をヘッドレスで扱うことで両者を疎結合に保ち、特定のSaaSに強く依存しないように設計することで、アプリケーションのドメインを維持しながら段階的な導入や廃止、将来的な拡張性と可搬性を出来るだけ高めることを目的としています。"
              : "The front end implements the UI with React's flexible and interactive expressions, while keeping it loosely coupled by handling the backend EC and CMS functions headlessly, and designing it to avoid strong dependence on specific SaaS, aiming to maximize the extensibility and portability of the application while maintaining its domain."}
          </p>
          <h2>{lang === "ja" ? "主な技術スタック" : "Main Stacks"}</h2>
          <dl className={styles.list}>
            <dt>Hosting</dt>
            <dd>Vercel (iad1, hnd1)</dd>
            <dt>Firewall</dt>
            <dd>Vercel Firewall</dd>
            <dt>Domain</dt>
            <dd>Cloudflare (DNS only, not proxied)</dd>
            <dt>Framework</dt>
            <dd>Next.js</dd>
            <dt>CMS</dt>
            <dd>Shopify (Hydrogen), microCMS</dd>
            <dt>FORM</dt>
            <dd>Resend, React Email</dd>
            <dt>Bot Management</dt>
            <dd>BotID</dd>
          </dl>
        </ContentBody>
      </article>
    </main>
  );
}
