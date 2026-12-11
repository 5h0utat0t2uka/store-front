"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { Checkbox } from "@/components/form/checkbox";
import { POLICIES } from "@/constants";
import Link, { useLocale } from "@/i18n/client";
import { cx } from "@/utils/class";
import styles from "./policy-consent.module.css";

type Props = {
  className?: string;
  children: ReactNode;
  formId?: string;
  defaultChecked?: boolean;
  error?: string;
};

export function PolicyConsent({ className, children, formId, defaultChecked = false, error }: Props) {
  const dialogId = useId();
  const closeCommand = { commandfor: dialogId, command: "close" };
  const consentId = useId();
  const consent = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const pageScrollY = useRef(0);
  const policyScrollTop = useRef(0);

  const locale = useLocale();
  const title = locale === "ja" ? "プライバシーポリシー" : "Privacy Policy";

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
    <>
      <div className={cx(styles.consent, className)}>
        <Checkbox
          ref={consent}
          form={formId}
          id={consentId}
          name="consent"
          value="agreed"
          defaultChecked={defaultChecked}
          className={styles.checkbox}
          aria-labelledby={`${dialogId}-link ${consentId}-label`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${consentId}-error` : undefined}
          required
        />
        {locale === "ja" ? (
          <>
            <Link
              id={`${dialogId}-link`}
              href={POLICIES.privacy}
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
              {title}
            </Link>
            <label id={`${consentId}-label`} htmlFor={consentId}>
              に同意する
            </label>
          </>
        ) : (
          <>
            <label id={`${consentId}-label`} htmlFor={consentId}>
              Agree to
            </label>
            <Link
              id={`${dialogId}-link`}
              href={POLICIES.privacy}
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
              {title}
            </Link>
          </>
        )}
      </div>
      {error && <p id={`${consentId}-error`}>{error}</p>}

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
            {title}
          </h2>
          <div className={styles.body} role="region" aria-label={title}>
            {children}
          </div>
          <div className={styles.sticky}>
            <div className={styles.actions}>
              <button type="button" {...closeCommand}>
                {locale === "ja" ? "閉じる" : "Close"}
              </button>
              <button
                type="button"
                {...closeCommand}
                onClick={() => {
                  if (consent.current) consent.current.checked = true;
                }}
              >
                {locale === "ja" ? "同意する" : "Agree"}
              </button>
            </div>
          </div>
        </section>
      </LightDismissDialog>
    </>
  );
}
