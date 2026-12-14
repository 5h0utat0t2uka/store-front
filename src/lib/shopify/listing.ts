import { readPageNumber } from "../pagination.ts";

export const MAX_SEARCH_TERM_LENGTH = 100;

type SearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

export function readProductParams(params: SearchParams) {
  const page = readPageNumber(params.page);
  return page ? { tag: firstParam(params.tag), page } : null;
}

export function readSearchParams(params: SearchParams) {
  const term = (firstParam(params.q) ?? "").trim().slice(0, MAX_SEARCH_TERM_LENGTH);
  const page = readPageNumber(params.page);
  if (!page || (!term && page > 1)) return null;
  return { term, page };
}
