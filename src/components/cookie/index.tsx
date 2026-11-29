"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { ALL_OPTIONAL, COOKIE_PURPOSES, type CookieChoice, ESSENTIAL_ONLY } from "@/lib/shopify/storefront-cookies";
import { observeChoices, saveChoice, useConsent } from "./consent";
import styles from "./index.module.css";

const settingsId = "storefront-cookie-settings";
const purposes = {
  analytics: {
    label: "分析（Shopifyストア分析）",
    description: "閲覧したページや商品など、サイトの利用状況を分析して改善に役立てるためのCookieです。",
  },
  preferences: {
    label: "パーソナライズ",
    description: "表示に関する設定などを記憶し、コンテンツを最適化するためのCookieです。",
  },
  marketing: {
    label: "広告・マーケティング",
    description: "広告の効果測定や、興味・関心に応じた広告表示のためのCookieです。",
  },
} as const;
// const purposeLabels = {
//   analytics: "分析（Shopifyストア分析）",
//   preferences: "パーソナライズ",
//   marketing: "広告・マーケティング",
// } as const;

export function CookieSettingsButton({ children = "Cookie設定" }: { children?: string }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-controls={settingsId}
      onClick={() => {
        const dialog = document.getElementById(settingsId);
        if (dialog instanceof HTMLDialogElement) dialog.showModal();
      }}
    >
      {children}
    </button>
  );
}

export function CookieConsent() {
  const { choiceLoaded, choice, failed } = useConsent();
  const heading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [edits, setEdits] = useState<Partial<CookieChoice>>({});
  const selection = { ...(choice ?? ESSENTIAL_ONLY), ...edits };
  useEffect(observeChoices, []);

  return (
    <>
      {choiceLoaded && choice === null && (
        <section className={styles.consent} aria-labelledby={heading}>
          <h2 id={heading}>Cookieの利用について</h2>
          <p>
            当サイトは必須のものを除き、同意を得られた項目のCookieのみ利用します。
            <br />
            詳細は<Link href="/policies/privacy-policy">プライバシーポリシー</Link>をご確認ください。
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => saveChoice(ESSENTIAL_ONLY)}>
              拒否
            </button>
            <button type="button" onClick={() => saveChoice(ALL_OPTIONAL)}>
              許可
            </button>
            <CookieSettingsButton>設定</CookieSettingsButton>
          </div>
        </section>
      )}
      {failed && choice !== null && (
        <p className={styles.consent} role="status">
          Cookie設定を同期できませんでした。
          <button
            type="button"
            onClick={() => {
              if (typeof window.Shopify?.customerPrivacy?.setTrackingConsent === "function") saveChoice(choice);
              else window.location.reload();
            }}
          >
            再試行
          </button>
        </p>
      )}
      <LightDismissDialog
        id={settingsId}
        ref={dialog}
        className={styles.settings}
        aria-labelledby={`${settingsId}-title`}
        onClose={() => setEdits({})}
      >
        <form method="dialog" onSubmit={() => saveChoice(selection)}>
          <hgroup>
            <h2 id={`${settingsId}-title`}>Cookie設定</h2>
            <p>
              この設定はCookie Preferenceからいつでも変更できます。
              <br />
              保存された設定内容は、関連するポリシーの内容に変更があった場合、あるいは1年間のいずれか短い期間内有効です。
            </p>
          </hgroup>
          <div className={styles.purposes}>
            <div className={styles.purpose}>
              <input id={`${settingsId}-essential`} type="checkbox" checked disabled />
              <label htmlFor={`${settingsId}-essential`}>必須（常に有効）</label>
              <p>当サイトを利用する際のCookie設定内容や、カートの商品の保持などの動作に必須となるCookieです。</p>
            </div>
            {COOKIE_PURPOSES.map((purpose) => (
              <div key={purpose} className={styles.purpose}>
                <input
                  id={`${settingsId}-${purpose}`}
                  type="checkbox"
                  name={purpose}
                  checked={selection[purpose]}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked;
                    setEdits((previous) => ({ ...previous, [purpose]: checked }));
                  }}
                />
                <label htmlFor={`${settingsId}-${purpose}`}>{purposes[purpose].label}</label>
                <p>{purposes[purpose].description}</p>
              </div>
            ))}
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={() => dialog.current?.close()}>
              キャンセル
            </button>
            <button type="submit">設定を保存</button>
          </div>
        </form>
      </LightDismissDialog>
    </>
  );
}
