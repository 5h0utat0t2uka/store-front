"use client";

import Link from "next/link";
import { useRef } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import styles from "./index.module.css";

export function Menu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button type="button" className={styles.menu} onClick={open} aria-label="Open Menu" aria-haspopup="dialog">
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

      <LightDismissDialog ref={dialogRef} className={styles.dialog} aria-label="Menu">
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
          <ul>
            <li>
              <Link href="/" onClick={close}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/products" onClick={close}>
                Products
              </Link>
            </li>
            <li>
              <Link href="/features" onClick={close}>
                Features
              </Link>
            </li>
            <li>
              <Link href="/collections" onClick={close}>
                Categories
              </Link>
            </li>
            <li>Blog</li>
            <li>
              <Link href="/contact" onClick={close}>
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </LightDismissDialog>
    </>
  );
}
