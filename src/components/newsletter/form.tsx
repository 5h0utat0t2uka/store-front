"use client";

import { type ReactNode, useActionState, useId } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
import { useLocale } from "@/i18n/client";
import { EMAIL_MAX_LENGTH } from "@/lib/email";
import { type NewsletterState, subscribeToNewsletter } from "./subscribe";
import styles from "./form.module.css";

const initialState: NewsletterState = { status: "idle" };

export function ClientForm({ children }: { children: ReactNode }) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initialState);
  const locale = useLocale();
  const formId = useId();
  const statusId = useId();
  const messages = {
    accepted:
      locale === "ja"
        ? "未登録の方は、確認メールのリンクから1時間以内に購読を確定してください。"
        : "If you’re not already subscribed, use the link in your email to confirm within one hour.",
    invalid: locale === "ja" ? "メールアドレスの形式を確認してください。" : "Please check the email address format.",
    consentRequired:
      locale === "ja" ? "プライバシーポリシーへの同意が必要です。" : "Please agree to the Privacy Policy.",
    error:
      locale === "ja"
        ? "登録を受け付けられませんでした。5分後にもう一度お試しください。"
        : "We couldn’t process your request. Please try again in five minutes.",
  };

  return (
    <div className={styles.newsletter}>
      <form
        id={formId}
        action={action}
        aria-label={locale === "ja" ? "メールマガジン登録" : "Subscribe to our newsletter"}
        className={styles.form}
      >
        <input type="hidden" name="lang" value={locale} />
        <input
          type="email"
          name="email"
          aria-label={locale === "ja" ? "メールアドレス" : "Email Address"}
          placeholder={locale === "ja" ? "メールアドレス" : "Email Address"}
          autoComplete="email"
          required
          maxLength={EMAIL_MAX_LENGTH}
          defaultValue={state.email ?? ""}
          aria-describedby={state.status === "invalid" || state.status === "error" ? statusId : undefined}
          aria-invalid={state.status === "invalid" || undefined}
        />
        <button
          type="submit"
          aria-label={locale === "ja" ? "確認メールを送信" : "Send confirmation email"}
          title={locale === "ja" ? "確認メールを送信" : "Send confirmation email"}
          disabled={pending}
        />
      </form>
      {state.status !== "idle" && state.status !== "consentRequired" && (
        <p id={statusId} role="status" className={styles.status} data-state={state.status}>
          {messages[state.status]}
        </p>
      )}
      <PolicyConsent
        className={styles.consent}
        formId={formId}
        error={state.status === "consentRequired" ? messages.consentRequired : undefined}
      >
        {children}
      </PolicyConsent>
    </div>
  );
}
