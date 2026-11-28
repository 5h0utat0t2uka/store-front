"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { ALL_OPTIONAL, COOKIE_PURPOSES, ESSENTIAL_ONLY } from "@/lib/shopify/storefront-cookies";
import { observeChoices, saveChoice, useConsent } from "./consent";
import styles from "./index.module.css";

const settingsId = "storefront-cookie-settings";
const purposeLabels = {
  analytics: "分析（Shopifyストア分析）",
  preferences: "パーソナライズ",
  marketing: "広告・マーケティング",
} as const;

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
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(observeChoices, []);

  return (
    <>
      {choiceLoaded && choice === null && (
        <section className={styles.consent} aria-labelledby={heading}>
          <h2 id={heading}>クッキーの利用について</h2>
          <p>
            必須Cookieは常に使用します。分析、パーソナライズ、広告・マーケティングのCookieは用途ごとに選択できます。
            <br />
            詳細は<Link href="/policies/privacy-policy">プライバシーポリシー</Link>をご確認ください。
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => saveChoice(ESSENTIAL_ONLY)}>
              必須のみ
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
      <dialog
        id={settingsId}
        ref={dialog}
        className={styles.settings}
        aria-labelledby={`${settingsId}-title`}
        onBeforeToggle={(event) => {
          if (event.newState === "open") form.current?.reset();
        }}
      >
        <form
          ref={form}
          method="dialog"
          onSubmit={(event) => {
            const data = new FormData(event.currentTarget);
            saveChoice({
              analytics: data.has("analytics"),
              preferences: data.has("preferences"),
              marketing: data.has("marketing"),
            });
          }}
        >
          <h2 id={`${settingsId}-title`}>Cookie設定</h2>
          <p>必須Cookieはカートや同意の記録に使用します。任意の用途を選んで保存してください。</p>
          <div className={styles.purposes}>
            <label htmlFor={`${settingsId}-essential`}>
              <input id={`${settingsId}-essential`} type="checkbox" checked disabled />
              必須（常に有効）
            </label>
            {COOKIE_PURPOSES.map((purpose) => (
              <label key={purpose} htmlFor={`${settingsId}-${purpose}`}>
                <input
                  id={`${settingsId}-${purpose}`}
                  type="checkbox"
                  name={purpose}
                  defaultChecked={choice?.[purpose] ?? false}
                />
                {purposeLabels[purpose]}
              </label>
            ))}
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={() => dialog.current?.close()}>
              キャンセル
            </button>
            <button type="submit">保存</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
