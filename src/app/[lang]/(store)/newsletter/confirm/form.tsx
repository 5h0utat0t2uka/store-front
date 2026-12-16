"use client";

import { useActionState, useLayoutEffect, useState } from "react";
import { type ConfirmationState, confirmNewsletter } from "@/components/newsletter/subscribe";
import { useLocale } from "@/i18n/client";
import { useHydrated } from "@/utils/use-hydrated";

export function ConfirmationForm() {
  const ja = useLocale() === "ja";
  const hydrated = useHydrated();
  const [code] = useState(() => (typeof window === "undefined" ? "" : window.location.hash.slice(1)));
  const [status, action, pending] = useActionState<ConfirmationState>(() => confirmNewsletter(code), "idle");

  // コードはフォーム内に保持し、送信前にアドレスバーと現在の履歴から取り除く。
  useLayoutEffect(() => {
    const { hash, pathname } = window.location;
    if (hash) window.history.replaceState(null, "", pathname);
  }, []);

  const messages = {
    idle: ja
      ? "メールマガジンの配信を希望する場合は、以下のボタンを押してください。"
      : "Select the button below to receive our newsletter.",
    confirmed: ja ? "メールマガジンの登録が完了しました。" : "Your subscription is confirmed.",
    invalid: ja
      ? "このリンクは無効か、期限切れまたは使用済みです。メールに記載された最新のリンクをご確認ください。"
      : "This link is invalid, expired or already used. Check the most recent email for your link.",
    error: ja
      ? "購読を確認できませんでした。時間をおいてもう一度お申し込みください。"
      : "We couldn’t confirm your subscription. Please sign up again later.",
  };
  const state = hydrated && !code ? "invalid" : status;
  return (
    <form action={action} aria-labelledby="newsletter-title">
      <p role="status">{messages[state]}</p>
      {state === "idle" && (
        <>
          <button type="submit" disabled={!hydrated || pending}>
            {ja ? (pending ? "確認中…" : "購読を開始する") : pending ? "Confirming…" : "Start subscription"}
          </button>
          <noscript>{ja ? "確認にはJavaScriptを有効にしてください。" : "Enable JavaScript to confirm."}</noscript>
        </>
      )}
      {(state === "invalid" || state === "error") && (
        <a href="#footer">{ja ? "メールマガジンに再度申し込む" : "Sign up again"}</a>
      )}
    </form>
  );
}
