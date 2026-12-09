import type { Metadata } from "next";
import { Content, ContentBody } from "@/components/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "私たちについて",
  alternates: { canonical: "/about" },
};

export default function CookiePolicyPage() {
  return (
    <Content title="私たちについて">
      <ContentBody>
        <time dateTime="2026-12-01">最終更新日: 2026年12月1日</time>
        <p>
          このサイトは一般的なNext.jsアプリでVercelにデプロイされています。Reactの柔軟性を享受しつつECやCMSの機能をヘッドレスで扱うことで疎結合に保ち、特定のSaaSに強く依存しないように設計することで、アプリケーション自体のドメインを維持しながら段階的な導入や廃止、将来的な拡張性と可搬性を出来るだけ高くすることを目的としています。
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
