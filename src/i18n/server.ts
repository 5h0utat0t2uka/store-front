import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { isLocale, type Locale } from "./config";
import en from "./dictionaries/en";
import ja from "./dictionaries/ja";

export type Dictionary = typeof ja;
const dictionaries = { ja, en } satisfies Record<Locale, Dictionary>;

export async function getLocale(): Promise<Locale> {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  return locale;
}

export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()];
}
