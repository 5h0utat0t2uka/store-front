"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import {
  COOKIE_CHOICE,
  COOKIE_PURPOSES,
  type CookieChoice,
  encodeCookieChoice,
  LANG_COOKIE,
  readCookieChoice,
} from "../../lib/cookie-consent.ts";

type Consent = { choiceLoaded: boolean; choice: CookieChoice | null; analytics: boolean; failed: boolean };

const initial: Consent = { choiceLoaded: false, choice: null, analytics: false, failed: false };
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
  return COOKIE_PURPOSES.every((purpose) => a?.[purpose] === b?.[purpose]);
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

function applyChoice(choice: CookieChoice | null) {
  if (!choice?.preferences) writeCookie(LANG_COOKIE, null);
  // 他の用途だけを変更したときは、同じページの閲覧を二重に計測しない。
  const keepAnalytics = state.analytics && choice?.analytics === true && restoreChoice()?.analytics === true;
  const next: Consent = { choiceLoaded: true, choice, analytics: keepAnalytics, failed: unavailable };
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
      if (COOKIE_PURPOSES.some((purpose) => choice[purpose]) && !sameChoice(restoreChoice(), choice)) {
        update({ ...next, analytics: false, failed: true });
        return;
      }
      // 以前の回答を読むだけの再訪では、Shopify 側の同意を上書きしない。
      if (sameChoice(choiceToWrite, choice)) {
        await api.setTrackingConsent({ ...choice, sale_of_data: false });
        if (state !== next) return;
        choiceToWrite = null;
        channel?.postMessage("synced");
      }
      if (state !== next) return;
      const saved = restoreChoice();
      const recorded = api.currentVisitorConsent();
      const analytics =
        choice.analytics &&
        saved?.analytics === true &&
        recorded.analytics === "yes" &&
        api.analyticsProcessingAllowed();
      const failed =
        !sameChoice(saved, choice) ||
        COOKIE_PURPOSES.some((purpose) => choice[purpose] !== (recorded[purpose] === "yes")) ||
        (choice.analytics && !analytics);
      finishSetup?.();
      update({ ...next, analytics, failed });
    } catch {
      if (state === next) update({ ...next, analytics: false, failed: true });
    }
  });
}

// この値は利用者が選択したときだけ保存する。未選択を拒否として Shopify に記録しない。
export function saveChoice(choice: CookieChoice) {
  choiceToWrite = choice;
  writeCookie(COOKIE_CHOICE, encodeCookieChoice(choice));
  applyChoice(choice);
  channel?.postMessage("changed");
}

export function observeChoices() {
  const restore = () => {
    const choice = restoreChoice();
    if (!state.choiceLoaded || !sameChoice(choice, state.choice)) {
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

const getSnapshot = () => state;
const getServerSnapshot = () => initial;
export function useConsent() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
