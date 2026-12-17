"use server";

import { META, STORE_ENABLED } from "@/constants";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { getLocalizedHref } from "@/i18n/routing";
import { isHumanSubmission } from "@/lib/botid";
import { isValidEmail } from "@/lib/email";
import { sendEmail } from "@/lib/resend";
import { confirmSubscription, issueVerification } from "@/lib/shopify/newsletter";

export type NewsletterResult = { status: "invalid" | "consentRequired" | "error" | "accepted" };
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
    // 登録済み・再送待ちでも同じ応答を返す。
    if (!verification) return { status: "accepted" };

    const lang = formData.get("lang");
    const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
    const path = getLocalizedHref("/newsletter/confirm", locale);
    // Host ヘッダーは使わず、確認コードはサーバーのアクセスログに残らないフラグメントに入れる。
    const link = `${origin}${path}#${verification.code}`;
    const ja = locale === "ja";
    const subject = ja ? "メールマガジン登録の確認" : "Confirm your newsletter subscription";
    const instruction = ja
      ? "以下のリンクを開き、1時間以内に「購読を開始する」を押してください。"
      : "Open the link below and select “Start subscription” within one hour.";
    const notice = ja
      ? "お申し込みに心当たりがない場合は、このメールを破棄してください。"
      : "If you didn't request this, ignore this email.";
    await sendEmail(
      {
        to: verification.email,
        subject: `${META.name} — ${subject}`,
        text: `${META.name}\n\n${instruction}\n\n${link}\n\n${notice}`,
      },
      `newsletter/${verification.hash}`,
    );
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
