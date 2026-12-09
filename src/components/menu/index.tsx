"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { LEGAL_LINKS, MENU_LINKS, POLICY_LINKS, SOCIAL_LINKS } from "@/constants";
import styles from "./index.module.css";

export function Menu() {
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className={styles.menu}
        aria-label="Open Menu"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        {...{ commandfor: dialogId, command: "show-modal" }}
      >
        <svg role="img" aria-hidden="true" width={24} height={24} viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.72 5.19h18.56M2.72 11.94h18.56M2.72 18.81h18.56"
          ></path>
        </svg>
        <span className={styles.label}>Menu</span>
      </button>

      <LightDismissDialog id={dialogId} ref={dialogRef} className={styles.dialog} aria-label="Menu">
        {/* 開くボタンはダイアログの外側にあり操作できなくなるため、同じ位置に閉じるボタンを重ねる。
            パネルより前に置き、中身の量にかかわらず、開いたときのフォーカスをこのボタンに当てる。 */}
        <form method="dialog">
          <button type="submit" className={styles.menu} aria-label="Close menu">
            <svg role="img" aria-hidden="true" width={24} height={24} viewBox="0 0 24 24">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                <path d="m5 5 14 14"></path>
                <path d="M19 5 5 19"></path>
              </g>
            </svg>
            <span className={styles.label}>Menu</span>
          </button>
        </form>
        <nav className={styles.nav}>
          <ul className={styles.global}>
            {MENU_LINKS.map(({ href, title }) => (
              <li key={href ?? title}>
                {href === null ? (
                  title
                ) : (
                  <Link href={href} onNavigate={close}>
                    {title}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <ul className={styles.legal}>
            {[...POLICY_LINKS, ...LEGAL_LINKS].map(({ href, title }) => (
              <li key={href}>
                <Link href={href} onNavigate={close}>
                  {title}
                </Link>
              </li>
            ))}
          </ul>
          <ul className={styles.social}>
            {SOCIAL_LINKS.map(({ name, href }) => (
              <li key={name}>
                <Link href={href} target="_blank" rel="noreferrer">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </LightDismissDialog>
    </>
  );
}
