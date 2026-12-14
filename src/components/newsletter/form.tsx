"use client";

import { type ReactNode, useActionState, useId } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
// import type { Dictionary } from "@/i18n/server";
import { useLocale } from "@/i18n/client";
import { EMAIL_MAX_LENGTH } from "@/lib/email";
import { type NewsletterState, subscribeToNewsletter } from "./subscribe";
import styles from "./form.module.css";

const initialState: NewsletterState = { status: "idle" };

type Props = {
  children: ReactNode;
  // privacyTitle: string;
  // form: Dictionary["common"]["form"]
};

export function ClientForm({ children }: Props) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initialState);
  const locale = useLocale();
  const formId = useId();
  const statusId = useId();
  const messages = {
    invalid: locale === "ja" ? "メールアドレスの形式を確認してください。" : "Please check the email address format.",
    consentRequired:
      locale === "ja" ? "プライバシーポリシーへの同意が必要です。" : "Please agree to the Privacy Policy.",
    error:
      locale === "ja"
        ? "登録を受け付けられませんでした。時間をおいてもう一度お試しください。"
        : "Registration could not be processed. Please try again later.",
  };

  return (
    <div className={styles.newsletter}>
      <form
        id={formId}
        action={action}
        aria-label={locale === "ja" ? "メールマガジン登録" : "Subscribe to our newsletter"}
        className={styles.form}
      >
        <input
          type="email"
          name="email"
          aria-label={locale === "ja" ? "メールアドレス" : "Email Address"}
          // placeholder={state.status === "accepted" ? "登録を受け付けました" : "メールアドレス"}
          placeholder={
            locale === "ja"
              ? state.status === "accepted"
                ? "登録を受け付けました"
                : "メールアドレス"
              : state.status === "accepted"
                ? "Registration complete."
                : "Email Address"
          }
          autoComplete="email"
          required
          maxLength={EMAIL_MAX_LENGTH}
          defaultValue={state.email ?? ""}
          aria-describedby={statusId}
        />
        <button
          type="submit"
          aria-label={locale === "ja" ? "登録する" : "Registration"}
          title={locale === "ja" ? "登録する" : "Registration"}
          disabled={pending}
          data-state={state.status}
        />
      </form>
      {state.status !== "idle" && state.status !== "accepted" && (
        <p id={statusId} role="status" className={styles.status}>
          {messages[state.status]}
        </p>
      )}
      <PolicyConsent className={styles.consent} formId={formId}>
        {children}
      </PolicyConsent>
    </div>
  );
}
