"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { LEGAL_LINKS, MENU_LINKS, POLICIES, POLICY_LINKS, SOCIAL_LINKS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionary";
import styles from "./index.module.css";

type Props = Pick<Dictionary, "menu" | "policies">;

export function Menu({ menu, policies }: Props) {
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className={styles.menu}
        aria-label={menu.label.open}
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
