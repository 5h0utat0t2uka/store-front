"use client";
import { useEffect, useId, useRef, useState } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { Checkbox } from "@/components/form/checkbox";
import { POLICIES } from "@/constants";
import Link from "@/i18n/client";
import type { Dictionary } from "@/i18n/server";
import { ALL_OPTIONAL, COOKIE_PURPOSES, type CookieChoice, ESSENTIAL_ONLY } from "@/lib/cookie-consent";
import { observeChoices, saveChoice, useConsent } from "./consent";
import styles from "./index.module.css";

const settingsId = "storefront-cookie-settings";
const descriptions = {
  analytics: "閲覧したページや商品など、サイトの利用状況を分析して改善に役立てるためのCookieです。",
  preferences: "選択した言語など、表示に関する設定などを記憶してコンテンツを最適化するためのCookieです。",
  marketing: "広告の効果測定や、興味・関心に応じた広告表示のためのCookieです。",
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
  const { choiceLoaded, choice, failed } = useConsent();
  const heading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [edits, setEdits] = useState<Partial<CookieChoice>>({});
  const selection = { ...(choice ?? ESSENTIAL_ONLY), ...edits };

  // const handleClickAnchor = (event: React.MouseEvent<HTMLAnchorElement>) => {
  //   const href = event.currentTarget.getAttribute("href");
  //   if (href?.startsWith("#") && dialog.current instanceof HTMLDialogElement) {
  //     dialog.current.close();
  //     event.preventDefault();
  //     const target = document.querySelector(href);
  //     if (target instanceof HTMLElement) target.scrollIntoView({ behavior: "smooth" });
  //   }
  // };

  useEffect(observeChoices, []);
  return (
    <>
      {choiceLoaded && choice === null && (
        <section className={styles.consent} aria-labelledby={heading}>
          <h2 id={heading}>Cookieの利用について</h2>
          <p>
            必須のものを除き、同意を得られた場合に限りCookieを利用します。
            {/*必須のものを除き、同意を得られた場合に限りアクセス解析・コンテンツの最適化・マーケティングのためのCookieを利用します。*/}
            <br />
            詳細は<Link href={POLICIES.cookie}>{cookiePolicyTitle}</Link>をご確認ください。
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => saveChoice(ESSENTIAL_ONLY)}>
              全て拒否
            </button>
            <button type="button" onClick={() => saveChoice(ALL_OPTIONAL)}>
              全て同意
            </button>
            <CookieSettingsButton>{cookie.settings}</CookieSettingsButton>
          </div>
        </section>
      )}
      {failed && choice !== null && (
        <section className={styles.consent} aria-labelledby={heading}>
          <h2 id={heading}>Cookieの利用について</h2>
          <p role="status">{cookie.settings}を同期できませんでした。再試行してください。</p>
          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => {
                if (typeof window.Shopify?.customerPrivacy?.setTrackingConsent === "function") saveChoice(choice);
                else window.location.reload();
              }}
            >
              再試行
            </button>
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
              同意に関する設定は
              <Link href={POLICIES.cookie} onNavigate={() => dialog.current?.close()}>
                {cookiePolicyTitle}
              </Link>
              からいつでも変更できます。
            </p>
            <p>
              保存された設定内容は、関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間有効です。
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
              <label htmlFor={`${settingsId}-essential`}>エッセンシャル（常に有効）</label>
              <p id={`${settingsId}-essential-description`}>
                Cookieの設定やカートに追加した商品の保持、購入手続きや改竄の防止などの動作に必須となるCookieで、カートと決済の機能を提供する
                <Link href="https://www.shopify.com/legal/cookies" prefetch={false} target="_blank" rel="noreferrer">
                  Shopify
                </Link>
                がこれらの機能の提供のためにのみ取り扱います。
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
          {/*<p className={styles.note}>
            保存された設定内容は、関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間有効です。
          </p>*/}
          <div className={styles.sticky}>
            <div className={styles.actions}>
              <button type="button" {...{ commandfor: settingsId, command: "close" }}>
                キャンセル
              </button>
              <button type="submit" disabled={!choiceLoaded}>
                保存
              </button>
            </div>
          </div>
        </form>
      </LightDismissDialog>
    </>
  );
}
