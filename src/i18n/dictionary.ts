import "server-only";
import { DEFAULT_LOCALE, type Locale } from "./config";
import en from "./dictionaries/en";
import ja from "./dictionaries/ja";

export type Dictionary = typeof ja;
const dictionaries = { ja, en } satisfies Record<Locale, Dictionary>;

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale];
}
