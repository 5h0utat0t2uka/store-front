import { DEFAULT_LOCALE, isLocale, type Locale } from "./config.ts";

// 先頭の1区画だけを判定し、/english や /products/en は言語指定として扱わない。
function getLocalePrefix(href: string) {
  const segment = /^\/([^/?#]+)/.exec(href)?.[1];
  return isLocale(segment) ? segment : undefined;
}

export function getLocaleFromPathname(pathname: string): Locale {
  return getLocalePrefix(pathname) ?? DEFAULT_LOCALE;
}

// 公開URLのうち、日本語のページだけを内部で /ja 配下に解決する。
export function getPageRoute(pathname: string) {
  if (
    /^\/(?:api|__shopify|_next|\.well-known|fonts|feature)(?:\/|$)/.test(pathname) ||
    /^\/[^/]+\.[^/]+$/.test(pathname)
  ) {
    return null;
  }

  const prefix = getLocalePrefix(pathname);
  if (!prefix) {
    return { type: "rewrite", pathname: `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}` } as const;
  }
  if (prefix === DEFAULT_LOCALE) {
    const canonical = getLocalizedHref(pathname, DEFAULT_LOCALE);
    if (canonical !== pathname) return { type: "redirect", pathname: canonical } as const;
  }
  return null;
}

// サイト内のページ用。クエリとアンカーは再エンコードせず、そのまま引き継ぐ。
export function getLocalizedHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;

  const [pathname] = href.split(/[?#]/, 1);
  const prefix = getLocalePrefix(pathname);
  const path = prefix ? pathname.slice(prefix.length + 1) || "/" : pathname;
  // /en//example.com などが言語を外したときに外部リンクになるのを防ぐ。
  if (path.startsWith("//") || /[\\\t\r\n]/.test(pathname)) return href;

  const suffix = href.slice(pathname.length);
  if (locale === DEFAULT_LOCALE) return path + suffix;
  return `/${locale}${path === "/" ? "" : path}${suffix}`;
}
