"use client";

import { type ReactNode, useActionState, useId } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
import { POLICIES } from "@/constants";
import { type NewsletterState, subscribeToNewsletter } from "./subscribe";
import styles from "./form.module.css";

const initialState: NewsletterState = { status: "idle" };
const messages = {
  idle: "メールアドレス",
  invalid: "メールアドレスの形式を確認してください。",
  consentRequired: `${POLICIES.privacy.title}への同意が必要です。`,
  error: "登録を受け付けられませんでした。時間をおいてもう一度お試しください。",
  accepted: "メールマガジンの登録を受け付けました。",
};

export function ClientForm({ children }: { children: ReactNode }) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initialState);
  const formId = useId();
  const statusId = useId();

  return (
    <div className={styles.newsletter}>
      <form id={formId} action={action} aria-label="メールマガジン登録" className={styles.form}>
        <input
          type="email"
          name="email"
          aria-label="メールアドレス"
          placeholder={state.status === "accepted" ? "登録を受け付けました" : "メールアドレス"}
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
      <PolicyConsent className={styles.consent} formId={formId}>
        {children}
      </PolicyConsent>
    </div>
  );
}
