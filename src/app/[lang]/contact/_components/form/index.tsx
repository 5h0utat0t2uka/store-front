"use client";

import { type ReactNode, useActionState, useEffect, useRef, useState } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
import { useLocale } from "@/i18n/client";
import { limits } from "./fields";
import { type ContactResult, submitContact } from "./submit";
import styles from "./index.module.css";

type ContactState = {
  status: "idle" | ContactResult["status"];
  errors?: ContactResult["errors"];
  requestId?: string;
  email?: string;
  subject?: string;
  body?: string;
  consent?: boolean;
};

async function sendContact(previous: ContactState, data: FormData): Promise<ContactState> {
  // 送信後に応答だけが失われても、再試行時の Resend の冪等キーを変えない。
  const requestId = previous.requestId ?? crypto.randomUUID?.();
  if (requestId) data.set("requestId", requestId);

  const result = await submitContact(data).catch((): ContactResult => ({ status: "error" }));
  if (result.status === "accepted") return result;
  return {
    ...result,
    requestId,
    email: String(data.get("email") ?? ""),
    subject: String(data.get("subject") ?? ""),
    body: String(data.get("body") ?? ""),
    consent: data.get("consent") === "agreed",
  };
}

export function ContactForm({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const [state, action, pending] = useActionState(sendContact, { status: "idle" });
  const [characterCount, setCharacterCount] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const body = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (body.current) {
      setCharacterCount(body.current.textLength);
    }
    if (state.status === "invalid") {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  return (
    <form ref={form} className={styles.form} action={action}>
      <div hidden>
        <label data-required="必須" htmlFor="contact-website">
          ウェブサイト（空欄のままお送りください）
        </label>
        <input id="contact-website" type="text" name="website" autoComplete="off" tabIndex={-1} />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email" data-required={locale === "ja" ? "必須" : "Required"}>
          {locale === "ja" ? "メールアドレス" : "Email address"}
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          readOnly={pending}
          maxLength={limits.email}
          defaultValue={state.email ?? ""}
          aria-invalid={state.errors?.email}
          aria-describedby={state.errors?.email ? "contact-email-error" : undefined}
        />
        {state.errors?.email && (
          <p className={styles.fielderror} id="contact-email-error">
            {locale === "ja"
              ? "返信先のメールアドレスを正しい形式で入力してください。"
              : "Enter a valid reply-to email address."}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-subject" data-required={locale === "ja" ? "任意" : "Optional"}>
          {locale === "ja" ? "件名" : "Subject"}
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          readOnly={pending}
          maxLength={limits.subject}
          defaultValue={state.subject ?? ""}
          aria-invalid={state.errors?.subject}
          aria-describedby={state.errors?.subject ? "contact-subject-error" : undefined}
        />
        {state.errors?.subject && (
          <p className={styles.fielderror} id="contact-subject-error">
            {locale === "ja"
              ? `件名は${limits.subject}文字以内の1行で入力してください。`
              : `Enter the subject on one line using ${limits.subject} characters or fewer.`}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-body" data-required={locale === "ja" ? "必須" : "Required"}>
          {locale === "ja" ? "本文" : "Message"}
        </label>
        <textarea
          ref={body}
          id="contact-body"
          name="body"
          rows={7}
          required
          readOnly={pending}
          maxLength={limits.body}
          defaultValue={state.body ?? ""}
          aria-invalid={state.errors?.body}
          aria-describedby={state.errors?.body ? "contact-body-error contact-body-count" : "contact-body-count"}
          onChange={(event) => setCharacterCount(event.currentTarget.textLength)}
        />
        <p id="contact-body-count" className={styles.counter}>
          <span className={characterCount > limits.body ? styles.error : undefined}>{characterCount}</span>
          <span className={styles.limit}>{limits.body}</span>
        </p>
        {state.errors?.body && (
          <p className={styles.fielderror} id="contact-body-error">
            {locale === "ja"
              ? `本文は${limits.body}文字以内で入力してください。`
              : `Enter a message of ${limits.body} characters or fewer.`}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <button type="submit" disabled={pending}>
          {locale === "ja" ? (pending ? "送信中 …" : "送信する") : pending ? "Sending" : "Send"}
        </button>
      </div>
      <PolicyConsent
        className={styles.consent}
        defaultChecked={state.consent}
        error={
          state.errors?.consent
            ? locale === "ja"
              ? "プライバシーポリシーへの同意が必要です。"
              : "Please agree to Privacy Policy."
            : undefined
        }
      >
        {children}
      </PolicyConsent>

      <div role="status" className={styles.status} data-status={state.status}>
        {state.status === "accepted" && (
          <p>
            {locale === "ja"
              ? "お問い合わせを受け付けました。確認後3営業日以内に入力されたメールアドレス宛にご連絡します。"
              : "We have received your inquiry. We will contact you at the email address you provided within three business days."}
          </p>
        )}
        {state.status === "invalid" && (
          <p>{locale === "ja" ? "入力内容を確認してください。" : "Please check the entered information."}</p>
        )}
        {state.status === "error" && (
          <p>
            {locale === "ja"
              ? "受付を確認できませんでした。時間をおいてもう一度送信してください。"
              : "Your submission could not be processed. Please wait a while and try sending it again."}
          </p>
        )}
      </div>
    </form>
  );
}
