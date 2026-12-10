"use client";

import type { Route } from "next";
import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { getLocalizedHref } from "./routing";

// useParams() は未生成の商品ハンドルにも依存するため、共通ナビゲーションには言語だけを渡す。
const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return <LocaleContext value={lang}>{children}</LocaleContext>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

// 言語なしのパスも、Next.js が生成した /[lang]/... のルート型で検査する。
type InternalPath<T extends string> = `/${typeof DEFAULT_LOCALE}${T extends "/" ? "" : T}`;
type PagePath<T extends string> = InternalPath<T> extends Route<InternalPath<T>> ? T : never;

export type LinkProps<T extends string> = Omit<NextLinkProps<T>, "href"> & {
  href: (T & PagePath<T>) | NextLinkProps<T>["href"];
};

export default function Link<const T extends string>({ href, ...props }: LinkProps<T>) {
  const lang = useLocale();
  const localized =
    typeof href === "string"
      ? (getLocalizedHref(href, lang) as Route)
      : href.pathname
        ? { ...href, pathname: getLocalizedHref(href.pathname, lang) }
        : href;

  return <NextLink {...props} href={localized} />;
}
