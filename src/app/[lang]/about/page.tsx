import type { Metadata } from "next";
import { Content, ContentBody } from "@/components/content";
import { getDictionary } from "@/i18n/dictionary";
import { getCanonicalUrl } from "@/lib/metadata";
import styles from "./page.module.css";

const pathname = "/about";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getDictionary();
  return { title: page[pathname].title, alternates: { canonical: await getCanonicalUrl(pathname) } };
}

export default async function AboutPage() {
  const { page } = await getDictionary();
  return (
    <Content title={page[pathname].title}>
      <ContentBody>
        <p>
          このサイトは一般的なNext.jsアプリでVercelにデプロイされています。
          <br />
          Reactの柔軟性を享受しつつECやCMSの機能をヘッドレスで扱うことで疎結合に保ち、特定のSaaSに強く依存しないように設計することで、アプリケーション自体のドメインを維持しながら段階的な導入や廃止、将来的な拡張性と可搬性を出来るだけ高くすることを目的としています。
        </p>
        <h2>技術スタック</h2>
        <dl className={styles.list}>
          <dt>Deploy</dt>
          <dd>Vercel (iad1, hnd1)</dd>
          <dt>DNS</dt>
          <dd>Cloudflare</dd>
          <dt>Framework</dt>
          <dd>Next.js</dd>
          <dt>CMS</dt>
          <dd>Shopify (Hydrogen), microCMS</dd>
          <dt>FORM</dt>
          <dd>Resend</dd>
        </dl>
      </ContentBody>
    </Content>
  );
}
