import "temporal-polyfill-lite/global";
import type { Locale } from "@/i18n/config";
import { isPublished } from "./content.ts";
import type { Information } from "./types";

// リッチエディタの空段落や改行は未入力扱い。画像だけの本文は残す。
export function hasInformationBody(html: string) {
  return Boolean(html.replace(/<(?!img\b)[^<>]*>|&nbsp;/gi, "").trim());
}

export function selectInformationEntry(item: Information, locale: Locale, now: number) {
  if (!isPublished(item, now)) return null;
  const title = item.title[locale].trim();
  const description = item.description[locale].trim();
  if (!title || !description || !Number.isFinite(Date.parse(item.date))) return null;

  const html = item.body?.[locale]?.trim();
  const body = html && hasInformationBody(html) ? html : null;
  return { id: item.id, date: item.date, title, description, body };
}

export function selectInformationEntries(contents: Information[], locale: Locale, now: number) {
  return contents
    .flatMap((item) => {
      const entry = selectInformationEntry(item, locale, now);
      if (!entry) return [];
      const { body, ...summary } = entry;
      const displayDate = Temporal.Instant.fromEpochMilliseconds(Date.parse(entry.date))
        .toZonedDateTimeISO("Asia/Tokyo")
        .toPlainDate()
        .toString();
      return [{ ...summary, displayDate, hasBody: Boolean(body) }];
    })
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
