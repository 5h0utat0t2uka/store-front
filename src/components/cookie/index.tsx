"use client";
import { useEffect, useId, useRef, useState } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { Checkbox } from "@/components/form/checkbox";
import { POLICIES, STORE_ENABLED } from "@/constants";
import Link, { useLocale } from "@/i18n/client";
import type { Dictionary } from "@/i18n/server";
import { ALL_OPTIONAL, COOKIE_PURPOSES, type CookieChoice, ESSENTIAL_ONLY } from "@/lib/cookie-consent";
import { observeChoices, saveChoice, useConsent } from "./consent";
import styles from "./index.module.css";

const settingsId = "storefront-cookie-settings";
const description = {
  ja: {
    analytics: "閲覧したページや商品など、サイトの利用状況を分析して改善に役立てるためのCookieです。",
    preferences: "選択した言語など、表示に関する設定などを記憶してコンテンツを最適化するためのCookieです。",
    marketing: "広告の効果測定や、興味・関心に応じた広告表示のためのCookieです。",
    sales:
      "複数のストアやサイトでの行動に基づく広告のために、Shopifyや広告事業者への個人データの販売・共有を許可します。",
    gpc: "ブラウザのGlobal Privacy Control（GPC）が有効なため、個人データの販売・共有は許可できません。",
  },
  en: {
    analytics: "These cookies help us improve the site by showing us which pages and products you view.",
    preferences: "These cookies remember your preferences, such as your language.",
    marketing: "These cookies help measure ad performance and show ads based on your interests.",
    sales:
      "Allow the sale or sharing of personal data with Shopify and advertising partners for ads based on activity across stores and sites.",
    gpc: "Global Privacy Control (GPC) is enabled in your browser, so you cannot allow the sale or sharing of personal data.",
  },
};

export function CookieSettingsButton({ children, className }: { children: string; className?: string }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-controls={settingsId}
      className={className}
      {...{ commandfor: settingsId, command: "show-modal" }}
    >
      {children}
    </button>
  );
}

type Props = { cookie: Dictionary["cookie"]; cookiePolicyTitle: string };

export function CookieConsent({ cookie, cookiePolicyTitle }: Props) {
  const { choiceLoaded, choice, failed, gpc } = useConsent();
  const ja = useLocale() === "ja";
  const descriptions = ja ? description["ja"] : description["en"];
  const heading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [edits, setEdits] = useState<Partial<CookieChoice>>({});
  const selection = { ...(choice ?? ESSENTIAL_ONLY), ...edits };

  useEffect(observeChoices, []);
  return (
    <>
      {choiceLoaded && choice === null && (
        <section className={styles.consent} aria-labelledby={heading}>
          <h2 id={heading}>{ja ? "Cookieの利用について" : "How we use cookies"}</h2>
          <p>
            {ja
              ? "必須のものを除き、同意を得られた場合に限りCookieを利用します。"
              : "We only use optional cookies with your consent. "}
            <br />
            {ja ? "詳細は" : "See our "}
            <Link href={POLICIES.cookie}>{cookiePolicyTitle}</Link>
            {ja ? "をご確認ください。" : " for details."}
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => saveChoice(ESSENTIAL_ONLY)}>
              {ja ? "全て拒否" : "Reject all"}
            </button>
            <button type="button" onClick={() => saveChoice(ALL_OPTIONAL)}>
              {ja ? "全て同意" : "Accept all"}
            </button>
            <CookieSettingsButton>{cookie.settings}</CookieSettingsButton>
          </div>
        </section>
      )}
      {failed && choice !== null && (
        <section className={styles.consent} aria-labelledby={heading}>
          <h2 id={heading}>{cookie.settings}</h2>
          <p role="status">
            {ja
              ? "Shopifyへの設定の反映を確認できませんでした。設定を確認するか、再試行してください。"
              : "We couldn't confirm your settings with Shopify. Review your choices or try again."}
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => {
                if (typeof window.Shopify?.customerPrivacy?.setTrackingConsent === "function") saveChoice(choice);
                else window.location.reload();
              }}
            >
              {ja ? "再試行" : "Retry"}
            </button>
            <CookieSettingsButton>{cookie.settings}</CookieSettingsButton>
          </div>
        </section>
      )}
      <LightDismissDialog
        id={settingsId}
        ref={dialog}
        className={styles.settings}
        aria-labelledby={`${settingsId}-title`}
        onClose={() => setEdits({})}
      >
        <form method="dialog" onSubmit={() => saveChoice(selection)}>
          <header>
            <h2 id={`${settingsId}-title`} tabIndex={-1}>
              {cookie.settings}
            </h2>
            <p>
              {ja ? "同意に関する設定は" : "You can change your choices at any time in our "}
              <Link href={POLICIES.cookie} onNavigate={() => dialog.current?.close()}>
                {cookiePolicyTitle}
              </Link>
              {ja ? "からいつでも変更できます。" : "."}
            </p>
            <p>
              {ja
                ? "保存された設定内容は、関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間有効です。"
                : "We save your choices for one year or until a related policy changes, whichever comes first."}
            </p>
          </header>
          <div className={styles.purposes}>
            <div className={styles.purpose}>
              <Checkbox
                id={`${settingsId}-essential`}
                aria-describedby={`${settingsId}-essential-description`}
                checked
                disabled
              />
              <label htmlFor={`${settingsId}-essential`}>
                {ja ? "エッセンシャル（常に有効）" : "Essential (always on)"}
              </label>
              <p id={`${settingsId}-essential-description`}>
                {ja
                  ? "Cookieの設定やカートに追加した商品の保持、購入手続きや改竄の防止などの動作に必須となるCookieで、カートと決済の機能を提供する"
                  : "These cookies save your choices and support cart, checkout and security features provided by "}
                <Link href="https://www.shopify.com/legal/cookies" prefetch={false} target="_blank" rel="noreferrer">
                  Shopify
                </Link>
                {ja ? "がこれらの機能のためにのみ取り扱います。" : "."}
              </p>
            </div>
            {COOKIE_PURPOSES.map((purpose) => (
              <div key={purpose} className={styles.purpose}>
                <Checkbox
                  id={`${settingsId}-${purpose}`}
                  aria-describedby={`${settingsId}-${purpose}-description`}
                  name={purpose}
                  checked={selection[purpose]}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked;
                    setEdits((previous) => ({ ...previous, [purpose]: checked }));
                  }}
                />
                <label htmlFor={`${settingsId}-${purpose}`}>{cookie[purpose]}</label>
                <p id={`${settingsId}-${purpose}-description`}>{descriptions[purpose]}</p>
              </div>
            ))}
          </div>
          {STORE_ENABLED && (
            <div className={styles.purposes}>
              <div className={styles.purpose}>
                <Checkbox
                  id={`${settingsId}-sale`}
                  name="sale_of_data"
                  aria-describedby={`${settingsId}-sale-description`}
                  disabled={!choiceLoaded || gpc}
                  checked={!gpc && selection.sale_of_data}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked;
                    setEdits((previous) => ({ ...previous, sale_of_data: checked }));
                  }}
                />
                <label htmlFor={`${settingsId}-sale`}>{cookie.sale_of_data}</label>
                <p id={`${settingsId}-sale-description`}>{gpc ? descriptions.gpc : descriptions.sales}</p>
                {/*<p id={`${settingsId}-sale-description`}>{gpc ? cookie.gpc : cookie.saleDescription}</p>*/}
              </div>
            </div>
          )}
          <div className={styles.sticky}>
            <div className={styles.actions}>
              <button type="button" {...{ commandfor: settingsId, command: "close" }}>
                {ja ? "キャンセル" : "Cancel"}
              </button>
              <button type="submit" disabled={!choiceLoaded}>
                {ja ? "保存" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </LightDismissDialog>
    </>
  );
}
