// 開始日時を含み、終了日時を含まない。不正な日時は公開しない。
export function isPublished({ start, end }: { start: string; end?: string }, now: number) {
  return Date.parse(start) <= now && (end == null || now < Date.parse(end));
}

export function parseContentLink(href: string) {
  if (href.startsWith("https://")) return URL.parse(href)?.href ?? null;
  if (!href.startsWith("/") || href.startsWith("//")) return null;

  // 相対パスの解決専用。別ホストに解決される値を内部リンクとして渡さない。
  const base = "https://storefront.invalid";
  const url = URL.parse(href, base);
  if (!url || url.origin !== base || url.pathname.startsWith("//")) return null;
  return { pathname: url.pathname, search: url.search, hash: url.hash };
}
