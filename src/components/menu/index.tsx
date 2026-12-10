"use client";

import { type MouseEvent, useId, useRef, useState } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { LEGAL_LINKS, MENU_LINKS, POLICIES, POLICY_LINKS } from "@/constants";
import Link, { useLocale } from "@/i18n";
import { LOCALES } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { getLocalizedHref } from "@/i18n/routing";
import styles from "./index.module.css";

type Props = Pick<Dictionary, "menu" | "policies">;

export function Menu({ menu, policies }: Props) {
  const currentLocale = useLocale();
  const [currentHref, setCurrentHref] = useState("/");
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  function switchLocale(event: MouseEvent<HTMLAnchorElement>) {
    // 新しいタブで開く操作などはブラウザに任せる。
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    close();
    window.location.replace(event.currentTarget.href);
  }

  return (
    <>
      <button
        type="button"
        className={styles.menu}
        aria-label={menu.label.open}
        aria-haspopup="dialog"
        aria-controls={dialogId}
        {...{ commandfor: dialogId, command: "show-modal" }}
        onClick={() => {
          const { pathname, search, hash } = window.location;
          setCurrentHref(pathname + search + hash);
        }}
      >
        <svg role="img" aria-hidden="true" width={24} height={24} viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3.04 5.28h17.92M3.04 12h17.92M3.04 18.72h17.92"
          ></path>
        </svg>
        <span className={styles.label}>{menu.button}</span>
      </button>

      <LightDismissDialog id={dialogId} ref={dialogRef} className={styles.dialog} aria-label={menu.button}>
        {/* 開くボタンはダイアログの外側にあり操作できなくなるため、同じ位置に閉じるボタンを重ねる。
            パネルより前に置き、中身の量にかかわらず、開いたときのフォーカスをこのボタンに当てる。 */}
        <form method="dialog">
          <button type="submit" className={styles.menu} aria-label={menu.label.close}>
            <svg role="img" aria-hidden="true" width={24} height={24} viewBox="0 0 24 24">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                <path d="m5 5 14 14"></path>
                <path d="M19 5 5 19"></path>
              </g>
            </svg>
            <span className={styles.label}>{menu.button}</span>
          </button>
        </form>
        <nav className={styles.nav}>
          <ul className={styles.global}>
            {MENU_LINKS.map(({ href, key }) => (
              <li key={key}>
                {href === null ? (
                  menu.navigation[key]
                ) : (
                  <Link href={href} onNavigate={close}>
                    {menu.navigation[key]}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <ul className={styles.legal}>
            {[...POLICY_LINKS, ...LEGAL_LINKS].map((key) => (
              <li key={key}>
                <Link href={POLICIES[key]} onNavigate={close}>
                  {policies[key]}
                </Link>
              </li>
            ))}
          </ul>

          {/*<ul className={styles.social}>
            {SOCIAL_LINKS.map(({ name, href }) => (
              <li key={name}>
                <Link href={href} target="_blank" rel="noreferrer">
                  {name}
                </Link>
              </li>
            ))}
          </ul>*/}

          {/* 言語変更時はドキュメントごと読み込み、beforeInteractive のスクリプトを初期化する。 */}
          <ul className={styles.lang} aria-label={currentLocale === "ja" ? "言語" : "Language"}>
            {LOCALES.map((locale) => {
              const label = locale === "ja" ? "日本語" : "English";
              return (
                <li key={locale} lang={locale}>
                  {locale === currentLocale ? (
                    <span aria-current="true">{label}</span>
                  ) : (
                    <a href={getLocalizedHref(currentHref, locale)} hrefLang={locale} onClick={switchLocale}>
                      {label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </LightDismissDialog>
    </>
  );
}
