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
        <h2>技術スタック</h2>
        <dl className={styles.list}>
          <dt>Deploy</dt>
          <dd>Vercel</dd>
          <dt>DNS</dt>
          <dd>Cloudflare</dd>
          <dt>Framework</dt>
          <dd>Next.js</dd>
          <dt>CMS</dt>
          <dd>Shopify, microCMS</dd>
        </dl>
      </ContentBody>
    </Content>
  );
}
