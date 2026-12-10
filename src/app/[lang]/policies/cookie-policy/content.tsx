import Link from "next/link";
import { createSectionHeading } from "@/app/[lang]/policies/_components/toc";
import { ContentBody } from "@/components/content";
import { CookieSettingsButton } from "@/components/cookie";
import { META } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { COOKIE_PURPOSES } from "@/lib/cookie-consent";
import styles from "./content.module.css";

export const toc = {
  "cookie-types": "クッキーの種類",
  "cookie-details": "クッキーの詳細",
  "cookie-settings": "クッキーの設定",
};

const SectionHeading = createSectionHeading(toc);

export async function CookiePolicy() {
  const { cookie } = await getDictionary();
  return (
    <ContentBody>
      <time dateTime="2026-12-01">最終更新日: 2026年12月1日</time>
      <p>
        {META.name}
        （以下「本サイト」）は、利用者の利便性向上、サービス改善、広告配信などのためにクッキー（Cookie）およびこれに類する技術を使用します。
      </p>

      <SectionHeading heading="cookie-types" />
      <p>
        クッキーとは、利用者のデバイスのブラウザ内に保存されるテキスト情報のことをいいます。本サイトでは以下の4つの種類のクッキーのいずれかまたは全てを利用します。
      </p>
      <ul>
        <li>
          エッセンシャル
          <br />
          本サイトの動作に必要不可欠で、常に有効になります。
        </li>
        {COOKIE_PURPOSES.map((purpose) => (
          <li key={purpose}>{cookie[purpose]}</li>
        ))}
      </ul>

      <SectionHeading heading="cookie-details" />
      <p>クッキーおよびこれに類する技術のより具体的な詳細については、以下の提供される各サービス元をご参照ください。</p>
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
              <Link href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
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

      <SectionHeading heading="cookie-settings" />
      <p>
        本サイトでは下記<q>{cookie.settings}</q>
        から、必須クッキーを除くすべてのクッキーの有効・無効を選択することができます。この設定はいつでも変更可能で、設定した内容は関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間保存されます。
      </p>
      <ul>
        <li>
          <CookieSettingsButton className={styles.button}>{cookie.settings}</CookieSettingsButton>
        </li>
      </ul>

      <p>また利用しているデバイスのブラウザの設定を変更することにより、クッキーを無効化・削除することができます。</p>
      <ul>
        <li>
          <Link href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">
            Google Chrome
          </Link>
        </li>
        <li>
          <Link href="https://support.apple.com/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">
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
    </ContentBody>
  );
}
