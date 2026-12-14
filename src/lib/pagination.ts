export type PageNumbers = { current: number; total: number };
type Query = Record<string, string | undefined>;

export function readPageNumber(value: string | string[] = "1") {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) ? page : null;
}

// 0件でも1ページ目は空の一覧として表示する。
export function getPagination(current: number, count: number, pageSize: number): PageNumbers | null {
  const total = Math.max(1, Math.ceil(count / pageSize));
  return current >= 1 && current <= total ? { current, total } : null;
}

export function getPageUrl<T extends string>(pathname: T, page: number, query: Query = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  return params.size ? (`${pathname}?${params}` as const) : pathname;
}

export function getPageLinks<T extends string>(pathname: T, page: PageNumbers, query?: Query) {
  const { current, total } = page;
  return {
    page,
    previousHref: current > 1 ? getPageUrl(pathname, current - 1, query) : undefined,
    nextHref: current < total ? getPageUrl(pathname, current + 1, query) : undefined,
  };
}
