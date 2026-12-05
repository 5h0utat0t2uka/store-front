"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { ContentBody } from "@/components/content";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { Checkbox } from "@/components/form/checkbox";
import { type NewsletterState, subscribeToNewsletter } from "./subscribe";
import styles from "./form.module.css";

type Props = { privacyPolicy: string | null };

const initialState: NewsletterState = { status: "idle" };
const messages = {
  idle: "メールアドレス",
  invalid: "メールアドレスの形式を確認してください。",
  consentRequired: "プライバシーポリシーへの同意が必要です。",
  error: "登録を受け付けられませんでした。時間をおいてもう一度お試しください。",
  accepted: "メールマガジンのお申し込みを受け付けました。",
};

export function ClientForm({ privacyPolicy }: Props) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initialState);
  const formId = useId();
  const statusId = useId();
  const dialogId = useId();
  const consentId = useId();
  const consent = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const pageScrollY = useRef(0);
  const policyScrollTop = useRef(0);

  useEffect(() => {
    const policyDialog = dialog.current;
    if (!policyDialog) return;
    // SSR 後の dialog では React の onBeforeToggle が届かない。https://github.com/react/react/issues/37261
    const rememberScroll = (event: ToggleEvent) => {
      if (event.newState === "closed") policyScrollTop.current = policyDialog.scrollTop;
    };
    policyDialog.addEventListener("beforetoggle", rememberScroll);
    return () => policyDialog.removeEventListener("beforetoggle", rememberScroll);
  }, []);

  return (
    <div className={styles.newsletter}>
      <form id={formId} action={action} aria-label="メールマガジン登録" className={styles.form}>
        <input
          type="email"
          name="email"
          aria-label="メールアドレス"
          // placeholder="メールアドレス"
          placeholder={state.status === "accepted" ? "お申し込みを受け付けました" : "メールアドレス"}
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
      <div className={styles.consent}>
        <Checkbox
          ref={consent}
          form={formId}
          id={consentId}
          name="consent"
          value="agreed"
          className={styles.checkbox}
          aria-labelledby={`${dialogId}-link ${consentId}-label`}
          required
        />
        <Link
          id={`${dialogId}-link`}
          href="/policies/privacy-policy"
          prefetch={false}
          aria-haspopup="dialog"
          aria-controls={dialogId}
          onNavigate={(event) => {
            const policyDialog = dialog.current;
            if (!policyDialog) return;
            event.preventDefault();
            if (policyDialog.open) return;
            pageScrollY.current = window.scrollY;
            policyDialog.showModal();
            policyDialog.scrollTop = policyScrollTop.current;
          }}
        >
          プライバシーポリシー
        </Link>
        <label id={`${consentId}-label`} htmlFor={consentId}>
          に同意する
        </label>
      </div>

      <LightDismissDialog
        id={dialogId}
        ref={dialog}
        className={styles.policy}
        aria-labelledby={`${dialogId}-title`}
        onClose={(event) => {
          if (event.currentTarget.open) return;
          if (window.scrollY !== pageScrollY.current) {
            window.scrollTo({ top: pageScrollY.current, behavior: "instant" });
          }
        }}
      >
        <section>
          <h2
            id={`${dialogId}-title`}
            tabIndex={-1}
            ref={(heading) => {
              // showModal() が本文中のリンクより先に見出しを選ぶよう、ネイティブの autofocus を設定する。
              if (heading) heading.autofocus = true;
            }}
          >
            プライバシーポリシー
          </h2>
          <div className={styles.body} role="region" aria-label="ポリシー本文">
            {privacyPolicy ? (
              <ContentBody html={privacyPolicy} />
            ) : (
              <p role="status">
                本文を読み込めませんでした。
                <Link href="/policies/privacy-policy" target="_blank" rel="noreferrer">
                  別のタブで開く
                </Link>
              </p>
            )}
          </div>
          <div className={styles.sticky}>
            <div className={styles.actions}>
              <button type="button" onClick={() => dialog.current?.close()}>
                閉じる
              </button>
              <button
                type="button"
                onClick={() => {
                  if (consent.current) consent.current.checked = true;
                  dialog.current?.close();
                }}
              >
                確認
              </button>
            </div>
          </div>
        </section>
      </LightDismissDialog>
    </div>
  );
}
