import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie";
import { TableOfContents } from "../_components/table-of-contents";
import pageStyles from "./page.module.css";
import styles from "@/components/content/index.module.css";

// export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Cookie Policy",
  robots: { index: false, follow: false },
};

const cookieTypes = { id: "cookie-types", text: "クッキーの種類" };
const cookieDetails = { id: "cookie-details", text: "クッキーの詳細" };
const cookieSettings = { id: "cookie-settings", text: "クッキーの設定" };

export default function CookiePage() {
  return (
    <main className={pageStyles.main}>
      <article>
        <header>
          <h1>クッキーポリシー</h1>
          <TableOfContents headings={[cookieTypes, cookieDetails, cookieSettings]} />
        </header>
        <section className={styles.body}>
          <p>最終更新日: 2026年12月1日</p>
          <p>
            Store
            Front（以下「本サイト」）は、利用者の利便性向上、サービス改善、広告配信などのためにクッキー（Cookie）およびこれに類する技術を使用します。
          </p>
          <h2 id={cookieTypes.id} tabIndex={-1}>
            {cookieTypes.text}
          </h2>
          <p>
            クッキーとは、利用者のデバイスのブラウザ内に保存されるテキスト情報のことをいいます。本サイトでは以下の4つの種類のクッキーのいずれかまたは全てを利用します。
          </p>
          <ul>
            <li>
              エッセンシャル
              <br />
              本サイトの動作に必要不可欠で、常に有効になります。
            </li>
            <li>アナリティクス</li>
            <li>パーソナライズ</li>
            <li>マーケティング</li>
          </ul>
          <h2 id={cookieDetails.id} tabIndex={-1}>
            {cookieDetails.text}
          </h2>
          <p>
            クッキーおよびこれに類する技術のより具体的な詳細については、以下の提供される各サービス元をご参照ください。
          </p>
          <ul>
            <li>
              <details open>
                <summary>Shopify</summary>
                <p>
                  <Link href="https://www.shopify.com/legal/cookies" target="_blank" rel="noopener noreferrer">
                    Cookie Policy
                  </Link>
                </p>
                <p>
                  <Link href="https://www.shopify.com/legal/privacy" target="_blank" rel="noopener noreferrer">
                    Privacy Policy
                  </Link>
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
                    Privacy and Compliance
                  </Link>
                </p>
                <p>
                  <Link href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">
                    Privacy Notice
                  </Link>
                </p>
              </details>
            </li>
          </ul>

          <h2 id={cookieSettings.id} tabIndex={-1}>
            {cookieSettings.text}
          </h2>
          <p>
            本サイトでは下記<q>クッキー設定</q>
            から、必須クッキーを除くすべてのクッキーの有効・無効を選択することができます。この設定はいつでも変更可能で、設定した内容は関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間保存されます。
          </p>
          <ul>
            <li>
              <CookieSettingsButton className={styles.button}>クッキー設定</CookieSettingsButton>
            </li>
          </ul>

          <p>
            また利用しているデバイスのブラウザの設定を変更することにより、クッキーを無効化・削除することができます。
          </p>
          <ul>
            <li>
              <Link href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">
                Google Chrome
              </Link>
            </li>
            <li>
              <Link
                href="https://support.apple.com/guide/safari/sfri11471/mac"
                target="_blank"
                rel="noopener noreferrer"
              >
                Safari
              </Link>
            </li>
            <li>
              <Link
                href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox"
                target="_blank"
                rel="noopener noreferrer"
              >
                Firefox
              </Link>
            </li>
          </ul>
        </section>
      </article>
    </main>
  );
}
