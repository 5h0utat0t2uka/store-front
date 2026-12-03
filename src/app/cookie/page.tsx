import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie";
import pageStyles from "./page.module.css";
import styles from "@/components/content/index.module.css";

export const metadata: Metadata = {
  title: "Cookie Policy",
  robots: { index: false, follow: false },
};

export default function CookiePage() {
  return (
    <main className={pageStyles.main}>
      <article>
        <hgroup>
          <h1>クッキーポリシー</h1>
          <p>
            同意に関する設定は<CookieSettingsButton>クッキー設定</CookieSettingsButton>からいつでも変更できます。
          </p>
        </hgroup>
        <section className={styles.body}>
          <p>最終更新日：2026年12月1日</p>
          <h2>クッキーの種類</h2>
          <p>
            クッキーとは、利用者のデバイスのブラウザ内に保存されるテキスト情報のことをいいます。本サイトでは以下の4つの種類のクッキーのいずれかまたは全てを利用します。
          </p>
          <ul>
            <li>必須（常に有効）</li>
            <li>アナリティクス</li>
            <li>パーソナライズ</li>
            <li>広告・マーケティング</li>
          </ul>
          <h2>クッキーの詳細</h2>
          <p>クッキーの具体的な利用内容の詳細については、以下の提供される各サービス元をご参照ください。</p>
          <ul>
            <li>
              <details open>
                <summary>Shopify</summary>
                <p>
                  <Link href="https://www.shopify.com/legal/cookies" target="_blank" rel="noopener noreferrer">
                    Shopifyのポリシー
                  </Link>
                  を参照ください。
                </p>
              </details>
            </li>
            <li>
              <details open>
                <summary>Vercel</summary>
                <p>
                  <Link
                    href="https://vercel.com/docs/analytics/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Vercelのポリシー
                  </Link>
                  を参照ください。
                </p>
              </details>
            </li>
          </ul>

          <h2>クッキーの設定</h2>
          <p>
            本サイトでは下記<q>クッキー設定</q>
            から、必須クッキーを除くすべてのクッキーを無効にすることができます。また利用しているデバイスのブラウザの設定を変更することにより、クッキーを無効・削除することができます。
          </p>
          <CookieSettingsButton className={styles.button}>クッキー設定</CookieSettingsButton>
        </section>
      </article>
    </main>
  );
}
