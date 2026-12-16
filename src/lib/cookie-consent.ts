import { CONSENT_VERSION } from "../constants.ts";

// 自サイトで保存するCookieの選択記録。
export const COOKIE_CHOICE = "cookie_choice";
export const LANG_COOKIE = "lang";
export const COOKIE_PURPOSES = ["analytics", "preferences", "marketing"] as const;
// 販売・共有はCookieの用途や「全て同意」には含めず、選択の保存と照合だけを共通化する。
export const CONSENT_KEYS = [...COOKIE_PURPOSES, "sale_of_data"] as const;
export type CookieChoice = Readonly<Record<(typeof CONSENT_KEYS)[number], boolean>>;
export const ESSENTIAL_ONLY: CookieChoice = {
  analytics: false,
  preferences: false,
  marketing: false,
  sale_of_data: false,
};
export const ALL_OPTIONAL: CookieChoice = { analytics: true, preferences: true, marketing: true, sale_of_data: false };

function encodePurposes(choice: CookieChoice) {
  return CONSENT_KEYS.filter((key) => choice[key]).join(".") || "essential-only";
}

export function encodeCookieChoice(choice: CookieChoice) {
  return `${CONSENT_VERSION}:${encodePurposes(choice)}`;
}

export function readCookieChoice(header: string | null, currentVersion = CONSENT_VERSION): CookieChoice | null {
  const prefix = `${COOKIE_CHOICE}=`;
  const entry = header
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix));
  const value = entry?.slice(prefix.length);
  if (!value) return null;

  // バージョン導入前に保存された選択は、v1 の同意としてのみ引き継ぐ。
  const record = value.includes(":") ? value : `v1:${value}`;
  const versionPrefix = `${currentVersion}:`;
  if (!record.startsWith(versionPrefix)) return null;
  // 以前の「許可」は分析だけへの同意。
  if (value === "allow-analytics") return { ...ESSENTIAL_ONLY, analytics: true };
  const selection = record.slice(versionPrefix.length);
  if (selection === "essential-only") return ESSENTIAL_ONLY;
  const purposes = selection.split(".");
  const choice = {
    analytics: purposes.includes("analytics"),
    preferences: purposes.includes("preferences"),
    marketing: purposes.includes("marketing"),
    sale_of_data: value.startsWith(versionPrefix) && purposes.includes("sale_of_data"),
  };
  return encodePurposes(choice) === selection ? choice : null;
}
