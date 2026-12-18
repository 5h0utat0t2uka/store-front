"use client";

import { type ReactNode, useActionState, useId } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
import { useLocale } from "@/i18n/client";
import { EMAIL_MAX_LENGTH } from "@/lib/email";
import { type NewsletterResult, subscribeToNewsletter } from "./subscribe";
import styles from "./form.module.css";

type NewsletterState = { status: "idle" | NewsletterResult["status"]; email?: string; consent?: boolean };

async function subscribe(_previous: NewsletterState, data: FormData): Promise<NewsletterState> {
  const result = await subscribeToNewsletter(data).catch((): NewsletterResult => ({ status: "error" }));
  if (result.status === "accepted") return result;
  return { ...result, email: String(data.get("email") ?? ""), consent: data.get("consent") === "agreed" };
}

export function ClientForm({ children }: { children: ReactNode }) {
  const [state, action, pending] = useActionState(subscribe, { status: "idle" });
  const locale = useLocale();
  const formId = useId();
  const statusId = useId();
  const messages = {
    accepted:
      locale === "ja"
        ? "未登録の方は、確認メールのリンクから1時間以内に購読を確定してください。"
        : "If you’re not already subscribed, use the link in your email to confirm within one hour.",
    uncertain:
      locale === "ja"
        ? "メールの送信結果がまだ分かりません。届いた場合はそのリンクをご利用ください。お申し込みから5分経っても届かない場合は、再度お申し込みください。"
        : "We couldn’t confirm the email was sent. If it arrives, use the link inside. If it hasn’t arrived 5 minutes after signing up, please try again.",
    invalid: locale === "ja" ? "メールアドレスの形式を確認してください。" : "Please check the email address format.",
    consentRequired:
      locale === "ja" ? "プライバシーポリシーへの同意が必要です。" : "Please agree to the Privacy Policy.",
    error:
      locale === "ja"
        ? "お申し込みの受付を確認できませんでした。しばらく待ってからもう一度お試しください。"
        : "We couldn’t confirm your request. Please wait a while and try again.",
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
          readOnly={pending}
          maxLength={EMAIL_MAX_LENGTH}
          defaultValue={state.email ?? ""}
          aria-describedby={["invalid", "error", "uncertain"].includes(state.status) ? statusId : undefined}
          aria-invalid={state.status === "invalid" || undefined}
        />
        <button
          type="submit"
          aria-label={locale === "ja" ? "確認メールを送信" : "Send confirmation email"}
          title={locale === "ja" ? "確認メールを送信" : "Send confirmation email"}
          disabled={pending}
        />
      </form>
      <p id={statusId} role="status" className={styles.status} data-state={state.status}>
        {state.status !== "idle" && state.status !== "consentRequired" && messages[state.status]}
      </p>
      <PolicyConsent
        className={styles.consent}
        formId={formId}
        defaultChecked={state.consent}
        error={state.status === "consentRequired" ? messages.consentRequired : undefined}
      >
        {children}
      </PolicyConsent>
    </div>
  );
}
