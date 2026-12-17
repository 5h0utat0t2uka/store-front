"use client";

import { useActionState, useLayoutEffect, useRef } from "react";
import { type ConfirmationState, confirmNewsletter } from "@/components/newsletter/subscribe";
import { useLocale } from "@/i18n/client";
import styles from "./form.module.css";

export function ConfirmationForm() {
  const ja = useLocale() === "ja";
  const codeRef = useRef("");
  const [status, action, pending] = useActionState<ConfirmationState>(async (previous) => {
    if (previous !== "idle" && previous !== "retry") return previous;
    const code = codeRef.current;
    if (!code) return "invalid";
    try {
      return await confirmNewsletter(code);
    } catch {
      // Firewall や通信障害で応答が届かなかった場合は、同じコードで再試行できるようにする。
      return "retry";
    }
  }, "idle");

  // コードはフォーム内に保持し、送信前にアドレスバーと現在の履歴から取り除く。
  useLayoutEffect(() => {
    const { hash, pathname } = window.location;
    if (!hash) return;
    codeRef.current = hash.slice(1);
    window.history.replaceState(null, "", pathname);
  }, []);

  const messages = {
    fixed: ja
      ? "新商品やセール・キャンペーン情報をお届けします。"
      : "We’ll send you updates on new products, sales and promotions.",
    idle: ja
      ? "メールマガジンの配信を希望する場合は、以下のボタンを押して購読を開始してください。"
      : "Select the button below to receive our newsletter.",
    confirmed: ja ? "メールマガジンの登録が完了しました。" : "Your subscription is confirmed.",
    retry: ja
      ? "購読の完了を確認できませんでした。しばらく待ってからもう一度お試しください。"
      : "We couldn’t confirm your subscription. Please wait a while and try again.",
    invalid: ja
      ? "このリンクは無効か、期限切れまたは使用済みです。メールに記載された最新のリンクをご確認ください。"
      : "This link is invalid, expired or already used. Check the most recent email for your link.",
    error: ja
      ? "購読を確認できませんでした。時間をおいてもう一度お申し込みください。"
      : "We couldn’t confirm your subscription. Please sign up again later.",
  };

  return (
    <form className={styles.form} action={action} aria-labelledby="newsletter-title">
      <p>{messages.fixed}</p>
      <p role="status">{messages[status]}</p>
      {(status === "idle" || status === "retry") && (
        <>
          <button type="submit" disabled={pending}>
            {ja ? (pending ? "確認中…" : "購読する") : pending ? "Confirming…" : "Subscription"}
          </button>
          {/*<noscript>{ja ? "確認にはJavaScriptを有効にしてください。" : "Enable JavaScript to confirm."}</noscript>*/}
        </>
      )}
      {(status === "invalid" || status === "error") && <a href="#footer">{ja ? "再度申し込む" : "Sign up again"}</a>}
    </form>
  );
}
