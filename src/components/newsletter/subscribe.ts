"use server";

import { META, STORE_ENABLED } from "@/constants";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { getLocalizedHref } from "@/i18n/routing";
import { isHumanSubmission } from "@/lib/botid";
import { isValidEmail } from "@/lib/email";
import { EmailDeliveryUnknownError, sendEmail } from "@/lib/resend";
import { confirmSubscription, issueVerification } from "@/lib/shopify/newsletter";
import { renderConfirmationEmail } from "./email";

export type NewsletterResult = { status: "invalid" | "consentRequired" | "error" | "uncertain" | "accepted" };
export type ConfirmationState = "idle" | "invalid" | "retry" | "error" | "confirmed";

function getConfirmationOrigin() {
  const env = process.env.VERCEL_ENV;
  if (env === "production") return `https://${META.domain}`;
  // ローカルの next start も NODE_ENV は production になる。
  if (env === "development" || (!env && process.env.VERCEL !== "1")) return "http://localhost:3000";

  const host = process.env.VERCEL_URL?.trim();
  if (env !== "preview" || !host || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(host)) {
    throw new Error("Invalid Vercel environment or deployment hostname.");
  }
  return `https://${host}`;
}

export async function subscribeToNewsletter(formData: FormData): Promise<NewsletterResult> {
  if (!STORE_ENABLED || !(formData instanceof FormData)) return { status: "error" };
  const value = formData.get("email");
  const email = typeof value === "string" ? value.trim() : "";
  if (!isValidEmail(email)) return { status: "invalid" };
  if (formData.get("consent") !== "agreed") return { status: "consentRequired" };
  if (!(await isHumanSubmission())) return { status: "error" };

  try {
    const origin = getConfirmationOrigin();
    const verification = await issueVerification(email);
    // 登録済みと送信済みは区別しない。送信中は再発行せず、届いたリンクを使えるようにする。
    if (!verification) return { status: "accepted" };
    if (verification === "sending") return { status: "uncertain" };

    try {
      const lang = formData.get("lang");
      const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
      const path = getLocalizedHref("/newsletter/confirm", locale);
      // Host ヘッダーは使わず、確認コードはサーバーのアクセスログに残らないフラグメントに入れる。
      const link = `${origin}${path}#${verification.code}`;
      const emailContent = await renderConfirmationEmail(locale, link);
      await sendEmail({ to: verification.email, ...emailContent }, `newsletter/${verification.hash}`, { retry: true });
    } catch (error) {
      if (error instanceof EmailDeliveryUnknownError) {
        console.error("Newsletter email status unknown.", error.message);
        return { status: "uncertain" };
      }
      await verification.setStatus("failed");
      throw error;
    }

    // Resend の受付後に Shopify の更新が失敗しても、届いたリンクは sending のまま有効。
    await verification.setStatus("sent").catch(() => console.error("Could not save newsletter email status."));
    return { status: "accepted" };
  } catch (error) {
    console.error("Newsletter signup failed.", error instanceof Error ? error.message : "Unknown error");
    return { status: "error" };
  }
}

export async function confirmNewsletter(code: string): Promise<ConfirmationState> {
  if (!STORE_ENABLED || typeof code !== "string") return "invalid";
  const match = /^([1-9]\d{0,19})\.([\w-]{43})$/.exec(code);
  if (!match) return "invalid";
  if (!(await isHumanSubmission())) return "retry";

  const [, id, token] = match;
  try {
    return (await confirmSubscription(id, token)) ? "confirmed" : "invalid";
  } catch (error) {
    console.error("Newsletter confirmation failed.", error instanceof Error ? error.message : "Unknown error");
    return "error";
  }
}
