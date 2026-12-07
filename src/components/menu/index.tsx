"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import type { getShopPoliciesOrEmpty } from "@/lib/shopify";
import styles from "./index.module.css";

type Props = { policies: Awaited<ReturnType<typeof getShopPoliciesOrEmpty>> };

export function Menu({ policies }: Props) {
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  const links = [];
  for (const { handle, displayTitle, footerPlacement } of policies) {
    if (!footerPlacement) continue;
    const link = (
      <li key={handle}>
        <Link href={`/policies/${encodeURIComponent(handle)}`} onNavigate={close}>
          {displayTitle}
        </Link>
      </li>
    );
    links.push(link);
  }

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
            <li>
              <Link href="/" onNavigate={close}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/products" onNavigate={close}>
                Products
              </Link>
            </li>
            <li>
              <Link href="/features" onNavigate={close}>
                Features
              </Link>
            </li>
            <li>
              <Link href="/collections" onNavigate={close}>
                Categories
              </Link>
            </li>
            <li>Blog</li>
            <li>
              <Link href="/contact" onNavigate={close}>
                Contact
              </Link>
            </li>
          </ul>

          <ul className={styles.legal}>
            <li>
              <Link href={`/policies/cookie`} onNavigate={close}>
                クッキーポリシー
              </Link>
            </li>
            {links}
          </ul>
          <ul className={styles.social}>
            <li>
              <Link href="https://www.instagram.com/" target="_blank" rel="noreferrer" onClick={close}>
                Instagram
              </Link>
            </li>
            <li>
              <Link href="https://www.facebook.com/" target="_blank" rel="noreferrer" onClick={close}>
                Facebook
              </Link>
            </li>
            <li>
              <Link href="https://x.com/" target="_blank" rel="noreferrer" onClick={close}>
                X
              </Link>
            </li>
          </ul>
        </nav>
      </LightDismissDialog>
    </>
  );
}
