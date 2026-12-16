"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import { STORE_ENABLED } from "../../constants.ts";
import {
  CONSENT_KEYS,
  COOKIE_CHOICE,
  COOKIE_PURPOSES,
  type CookieChoice,
  encodeCookieChoice,
  LANG_COOKIE,
  readCookieChoice,
} from "../../lib/cookie-consent.ts";

type Consent = {
  choiceLoaded: boolean;
  choice: CookieChoice | null;
  gpc: boolean;
  analytics: boolean;
  failed: boolean;
};

const initial: Consent = { choiceLoaded: false, choice: null, gpc: false, analytics: false, failed: false };
const listeners = new Set<() => void>();
let state = initial;
let privacy: NonNullable<Window["Shopify"]>["customerPrivacy"] | undefined;
let finishSetup: (() => void) | undefined;
let pending = Promise.resolve();
let choiceToWrite: CookieChoice | null = null;
let unavailable = false;
let channel: BroadcastChannel | undefined;

export function reportConsentError() {
  unavailable = true;
  update({ ...state, analytics: false, failed: true });
}

function update(next: Consent) {
  state = next;
  for (const notify of listeners) notify();
}

function restoreChoice() {
  try {
    return readCookieChoice(document.cookie);
  } catch {
    return null;
  }
}

function sameChoice(a: CookieChoice | null, b: CookieChoice | null) {
  return CONSENT_KEYS.every((key) => a?.[key] === b?.[key]);
}

function hasGlobalPrivacyControl() {
  return (
    typeof navigator !== "undefined" && "globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true
  );
}

function writeCookie(name: typeof COOKIE_CHOICE | typeof LANG_COOKIE, value: string | null) {
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${value ?? ""}; Path=/; Max-Age=${value === null ? 0 : 31536000}; SameSite=Lax${secure}`;
  } catch {
    // Cookie が利用できなくても、ナビゲーションや同意の撤回を続ける。
  }
}

export function savePreferredLocale(locale: Locale) {
  if (restoreChoice()?.preferences) writeCookie(LANG_COOKIE, locale);
}

function applyChoice(requested: CookieChoice | null, save = false) {
  const gpc = hasGlobalPrivacyControl();
  // GPC が有効になったら、以前の許可を破棄する。解除後も自動では許可しない。
  const choice = requested?.sale_of_data && (gpc || !STORE_ENABLED) ? { ...requested, sale_of_data: false } : requested;
  if (choice && (save || choice !== requested)) {
    choiceToWrite = save ? choice : null;
    writeCookie(COOKIE_CHOICE, encodeCookieChoice(choice));
    channel?.postMessage("changed");
  }
  if (!choice?.preferences) writeCookie(LANG_COOKIE, null);
  // 他の用途だけを変更したときは、同じページの閲覧を二重に計測しない。
  const keepAnalytics = state.analytics && choice?.analytics === true && restoreChoice()?.analytics === true;
  const next: Consent = { choiceLoaded: true, choice, gpc, analytics: keepAnalytics, failed: unavailable };
  update(next);
  if (!choice?.analytics) {
    try {
      localStorage.removeItem("cartLastUpdatedAt");
    } catch {
      // ストレージの利用を禁止しているブラウザでも撤回を続ける。
    }
  }
  const api = privacy;
  if (!api || !choice) return;

  // 同意の変更が重なっても、最後に選ばれた状態を Shopify に残す。
  pending = pending.then(async () => {
    if (state !== next) return;
    try {
      // 以前の回答を読むだけの再訪では、Shopify 側の同意を上書きしない。
      const writing = sameChoice(choiceToWrite, choice);
      if (writing) {
        if (CONSENT_KEYS.some((key) => choice[key]) && !sameChoice(restoreChoice(), choice)) {
          choiceToWrite = null;
          update({ ...next, analytics: false, failed: true });
          return;
        }
        if (choice.sale_of_data && hasGlobalPrivacyControl()) {
          saveChoice({ ...choice, sale_of_data: false });
          return;
        }
        await api.setTrackingConsent({ ...choice });
        if (state !== next) return;
        choiceToWrite = null;
      }
      const saved = restoreChoice();
      const recorded = api.currentVisitorConsent();
      const saleAllowed = api.saleOfDataAllowed();
      // 未回答 ("") は拒否 ("no") と区別し、記録と実際の許可状態の両方を確認する。
      const saleMatches =
        recorded.sale_of_data === (choice.sale_of_data ? "yes" : "no") && saleAllowed === choice.sale_of_data;
      const analytics =
        choice.analytics &&
        saved?.analytics === true &&
        recorded.analytics === "yes" &&
        api.analyticsProcessingAllowed();
      const failed =
        !sameChoice(saved, choice) ||
        COOKIE_PURPOSES.some((purpose) => choice[purpose] !== (recorded[purpose] === "yes")) ||
        !saleMatches ||
        (choice.analytics && !analytics);
      // 送信した許可が反映されなければ、再度チェックが必要。別タブでの同期中は上書きしない。
      const confirmed = saleMatches ? choice : { ...choice, sale_of_data: false };
      if (writing && choice.sale_of_data && !saleMatches && sameChoice(saved, choice)) {
        writeCookie(COOKIE_CHOICE, encodeCookieChoice(confirmed));
        channel?.postMessage("changed");
      }
      if (!failed) {
        finishSetup?.();
        if (writing) channel?.postMessage("synced");
      }
      update({ ...next, choice: confirmed, analytics: analytics && !failed, failed });
    } catch {
      if (state === next) {
        choiceToWrite = null;
        update({ ...next, analytics: false, failed: true });
      }
    }
  });
}

// この値は利用者が選択したときだけ保存する。未選択を拒否として Shopify に記録しない。
export function saveChoice(choice: CookieChoice) {
  applyChoice(choice, true);
}

export function observeChoices() {
  const restore = () => {
    const choice = restoreChoice();
    if (!state.choiceLoaded || !sameChoice(choice, state.choice) || state.gpc !== hasGlobalPrivacyControl()) {
      choiceToWrite = null;
      applyChoice(choice);
    }
  };
  try {
    channel = new BroadcastChannel(COOKIE_CHOICE);
    channel.onmessage = ({ data }) => {
      if (data === "synced") applyChoice(restoreChoice());
      else restore();
    };
  } catch {
    // タブ間通信が禁止されていても、再表示時には選択を読み直す。
  }
  window.addEventListener("pageshow", restore);
  document.addEventListener("visibilitychange", restore);
  restore();
  return () => {
    channel?.close();
    channel = undefined;
    window.removeEventListener("pageshow", restore);
    document.removeEventListener("visibilitychange", restore);
  };
}

export function setupConsent(): Promise<void> {
  privacy = window.Shopify?.customerPrivacy;
  // Shopify 側で撤回された用途だけを反映する。他の用途へ同意を広げない。
  document.addEventListener("visitorConsentCollected", () => {
    const { choice } = state;
    if (!privacy || !choice || choiceToWrite || !sameChoice(choice, restoreChoice())) return;
    const recorded = privacy.currentVisitorConsent();
    const revised = {
      analytics: choice.analytics && recorded.analytics !== "no",
      preferences: choice.preferences && recorded.preferences !== "no",
      marketing: choice.marketing && recorded.marketing !== "no",
      sale_of_data: choice.sale_of_data && recorded.sale_of_data === "yes" && privacy.saleOfDataAllowed(),
    };
    if (sameChoice(choice, revised)) return;
    writeCookie(COOKIE_CHOICE, encodeCookieChoice(revised));
    applyChoice(revised);
    channel?.postMessage("synced");
  });
  return new Promise((resolve) => {
    finishSetup = resolve;
    applyChoice(state.choice ?? restoreChoice());
  });
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export const getConsentSnapshot = () => state;
const getServerSnapshot = () => initial;
export function useConsent() {
  return useSyncExternalStore(subscribe, getConsentSnapshot, getServerSnapshot);
}
