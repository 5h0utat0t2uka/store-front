"use client";

import { type ReactNode, useActionState, useId } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
import type { Dictionary } from "@/i18n/dictionary";
import { type NewsletterState, subscribeToNewsletter } from "./subscribe";
import styles from "./form.module.css";

const initialState: NewsletterState = { status: "idle" };

type Props = { children: ReactNode; privacyTitle: string; form: Dictionary["common"]["form"] };

export function ClientForm({ children, privacyTitle, form }: Props) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initialState);
  const formId = useId();
  const statusId = useId();
  const messages = {
    invalid: "メールアドレスの形式を確認してください。",
    consentRequired: form.consentRequired,
    error: "登録を受け付けられませんでした。時間をおいてもう一度お試しください。",
  };

  return (
    <div className={styles.newsletter}>
      <form id={formId} action={action} aria-label="メールマガジン登録" className={styles.form}>
        <input
          type="email"
          name="email"
          aria-label={form.email}
          placeholder={state.status === "accepted" ? "登録を受け付けました" : form.email}
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={state.email ?? ""}
          aria-describedby={statusId}
        />
        <button
          type="submit"
          aria-label="メールマガジンに登録する"
          title="メールマガジンに登録する"
          disabled={pending}
          data-state={state.status}
        />
      </form>
      {state.status !== "idle" && state.status !== "accepted" && (
        <p id={statusId} role="status" className={styles.status}>
          {messages[state.status]}
        </p>
      )}
      <PolicyConsent title={privacyTitle} className={styles.consent} formId={formId}>
        {children}
      </PolicyConsent>
    </div>
  );
}
