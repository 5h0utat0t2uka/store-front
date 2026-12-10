"use client";

import { type ReactNode, useActionState, useEffect, useRef, useState } from "react";
import { PolicyConsent } from "@/components/form/policy-consent";
import type { Dictionary } from "@/i18n/dictionary";
import { useLocale } from "@/i18n/link";
import { getLocalizedHref } from "@/i18n/routing";
import { limits } from "./fields";
import { type ContactState, submitContact } from "./submit";
import styles from "./index.module.css";

const initialState: ContactState = { status: "idle" };

type Props = { children: ReactNode; privacyTitle: string; form: Dictionary["common"]["form"] };

export function ContactForm({ children, privacyTitle, form: labels }: Props) {
  const locale = useLocale();
  const [state, action, pending] = useActionState(submitContact, initialState, getLocalizedHref("/contact", locale));
  const [characterCount, setCharacterCount] = useState(() => (state.values?.body ?? "").replace(/\r\n?/g, "\n").length);
  const form = useRef<HTMLFormElement>(null);
  const requestId = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (body.current) {
      setCharacterCount(body.current.textLength);
    }
    if (state.status === "invalid") {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
    if (state.status === "accepted" && requestId.current) {
      requestId.current.value = "";
    }
  }, [state]);
  // useEffect(() => {
  //   if (state.status === "invalid") form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  //   if (state.status === "accepted" && requestId.current) requestId.current.value = "";
  // }, [state]);

  return (
    <form
      ref={form}
      className={styles.form}
      aria-labelledby="contact-heading"
      action={action}
      onSubmit={() => {
        if (requestId.current && !requestId.current.value && window.isSecureContext) {
          requestId.current.value = crypto.randomUUID();
        }
      }}
    >
      <input ref={requestId} type="hidden" name="requestId" defaultValue={state.requestId ?? ""} />
      <div hidden>
        <label data-required="必須" htmlFor="contact-website">
          ウェブサイト（空欄のままお送りください）
        </label>
        <input id="contact-website" type="text" name="website" autoComplete="off" tabIndex={-1} />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email">{labels.email}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          readOnly={pending}
          maxLength={limits.email}
          defaultValue={state.values?.email ?? ""}
          aria-invalid={state.errors?.email ? true : undefined}
          aria-describedby={state.errors?.email ? "contact-email-error" : undefined}
        />
        {state.errors?.email && (
          <p className={styles.fielderror} id="contact-email-error">
            {state.errors.email}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-subject">件名</label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          readOnly={pending}
          maxLength={limits.subject}
          defaultValue={state.values?.subject ?? ""}
          aria-invalid={state.errors?.subject ? true : undefined}
          aria-describedby={state.errors?.subject ? "contact-subject-error" : undefined}
        />
        {state.errors?.subject && (
          <p className={styles.fielderror} id="contact-subject-error">
            {state.errors.subject}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-body">本文</label>
        <textarea
          ref={body}
          id="contact-body"
          name="body"
          rows={7}
          required
          readOnly={pending}
          maxLength={limits.body}
          defaultValue={state.values?.body ?? ""}
          aria-invalid={state.errors?.body ? true : undefined}
          aria-describedby={state.errors?.body ? "contact-body-error contact-body-count" : "contact-body-count"}
          onChange={(event) => setCharacterCount(event.currentTarget.textLength)}
        />
        <p id="contact-body-count" className={styles.counter}>
          <span className={characterCount > limits.body ? styles.error : undefined}>{characterCount}</span>
          <span className={styles.limit}>{limits.body}</span>
        </p>
        {state.errors?.body && (
          <p className={styles.fielderror} id="contact-body-error">
            {state.errors.body}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <button type="submit" disabled={pending}>
          {pending ? "送信中…" : "送信する"}
        </button>
      </div>
      <PolicyConsent
        title={privacyTitle}
        className={styles.consent}
        defaultChecked={state.values?.consent}
        error={state.errors?.consent ? labels.consentRequired : undefined}
      >
        {children}
      </PolicyConsent>

      <div role="status" className={styles.status} data-status={state.status}>
        {state.status === "accepted" && (
          <p>お問い合わせを受け付けました。確認後3営業日以内に入力されたメールアドレス宛にご連絡します。</p>
        )}
        {state.status === "invalid" && <p>入力内容を確認してください。</p>}
        {state.status === "error" && <p>受付を確認できませんでした。時間をおいてもう一度送信してください。</p>}
      </div>
    </form>
  );
}
