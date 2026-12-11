import { CONSENT_VERSION } from "../constants.ts";

// 自サイトで保存するCookieの選択記録。
export const COOKIE_CHOICE = "cookie_choice";
export const LANG_COOKIE = "lang";
export const COOKIE_PURPOSES = ["analytics", "preferences", "marketing"] as const;
export const ESSENTIAL_ONLY: CookieChoice = { analytics: false, preferences: false, marketing: false };
export const ALL_OPTIONAL: CookieChoice = { analytics: true, preferences: true, marketing: true };
export type CookieChoice = Readonly<Record<(typeof COOKIE_PURPOSES)[number], boolean>>;

function encodePurposes(choice: CookieChoice) {
  return COOKIE_PURPOSES.filter((purpose) => choice[purpose]).join(".") || "essential-only";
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
  };
  return encodePurposes(choice) === selection ? choice : null;
}
