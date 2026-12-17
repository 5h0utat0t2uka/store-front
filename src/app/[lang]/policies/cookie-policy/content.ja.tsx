import type { ReactNode } from "react";
import { CookieSettingsButton } from "@/components/cookie";
import { META, STORE_ENABLED } from "@/constants";
import ja from "@/i18n/dictionaries/ja";
import { COOKIE_PURPOSES } from "@/lib/cookie-consent";
import { BrowserLinks, ProviderLinks } from "./links";
import styles from "./content.module.css";

export const toc = {
  "cookie-types": "クッキーの種類",
  "cookie-details": "クッキーの詳細",
  "cookie-settings": "クッキーの設定",
};

export function renderBody(heading: (id: keyof typeof toc) => ReactNode) {
  return (
    <>
      <time dateTime="2026-12-17">最終更新日: 2026年12月17日</time>
      <p>
        {META.name}
        （以下<q>本サイト</q>
        ）は、利用者の利便性向上、サービス改善、広告配信などのためにクッキー（Cookie）およびこれに類する技術を使用します。
      </p>

      {heading("cookie-types")}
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
          <li key={purpose}>{ja.cookie[purpose]}</li>
        ))}
      </ul>

      {heading("cookie-details")}
      <p>クッキーおよびこれに類する技術のより具体的な詳細については、以下の提供される各サービス元をご参照ください。</p>
      <ProviderLinks />

      {heading("cookie-settings")}
      <p>
        本サイトでは下記<q>{ja.cookie.settings}</q>
        から、必須クッキーを除くすべてのクッキーの有効・無効を選択することができます。この設定はいつでも変更可能で、設定した内容は関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間保存されます。
      </p>
      {STORE_ENABLED && (
        <p>
          <q>{ja.cookie.sale_of_data}</q>
          は、広告目的の個人データの販売・共有について、このブラウザで個別に選択する項目です。 初期状態はオフで
          <q>全て同意</q>には含まれません。いつでもチェックを外して保存すると許可を撤回できます。 ブラウザでGlobal
          Privacy Control（GPC）が有効な場合はオフに固定します。
        </p>
      )}
      <ul>
        <li>
          <CookieSettingsButton className={styles.button}>{ja.cookie.settings}</CookieSettingsButton>
        </li>
      </ul>

      <p>また利用しているデバイスのブラウザの設定を変更することにより、クッキーを無効化・削除することができます。</p>
      <BrowserLinks />
    </>
  );
}
