"use server";

import { createHash, randomUUID } from "node:crypto";
import { getDictionary } from "@/i18n/dictionary";
import { isValidEmail } from "@/lib/email";
import { type ContactFields, limits } from "./fields";

type ContactValues = ContactFields & { consent: boolean };

export type ContactState = {
  status: "idle" | "invalid" | "error" | "accepted";
  values?: ContactValues;
  errors?: Partial<Record<keyof ContactValues, string>>;
  requestId?: string;
};

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function sendInquiry({ email, subject, body }: ContactFields, requestId: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  const to = process.env.CONTACT_EMAIL_TO?.trim();
  if (!apiKey || !from || !to) throw new Error("Contact email configuration is missing.");

  const idempotencyKey = createHash("sha256")
    .update(JSON.stringify([requestId, email, subject, body]))
    .digest("hex");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `contact/${idempotencyKey}`,
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: subject || "お問い合わせ（件名なし）",
      text: `返信先: ${email}\n\n${body}`,
    }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!response) throw new Error("Resend contact request did not return a response.");
  if (!response.ok) throw new Error(`Resend rejected the contact email (HTTP ${response.status}).`);
  const result: { id?: string } | null = await response.json().catch(() => null);
  if (typeof result?.id !== "string" || !result.id) throw new Error("Resend returned no email ID.");
}

export async function submitContact(_previous: ContactState, formData: FormData): Promise<ContactState> {
  if (readText(formData, "website")) return { status: "accepted" };

  const email = readText(formData, "email");
  const subject = readText(formData, "subject");
  const body = readText(formData, "body").replace(/\r\n?/g, "\n");
  const consent = formData.get("consent") === "agreed";
  const errors: NonNullable<ContactState["errors"]> = {};
  if (!isValidEmail(email)) errors.email = "返信先のメールアドレスを正しい形式で入力してください。";
  if (subject.length > limits.subject || /[\r\n]/.test(subject)) {
    errors.subject = `件名は${limits.subject}文字以内の1行で入力してください。`;
  }
  if (!body || body.length > limits.body) errors.body = `本文は${limits.body}文字以内で入力してください。`;
  if (!consent) errors.consent = getDictionary().common.form.consentRequired;
  const values = {
    email: email.slice(0, limits.email),
    subject: subject.slice(0, limits.subject),
    body: body.slice(0, limits.body),
    consent,
  };
  const key = readText(formData, "requestId");
  const requestId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)
    ? key
    : randomUUID();
  if (Object.keys(errors).length) return { status: "invalid", errors, values, requestId };

  try {
    await sendInquiry(values, requestId);
    return { status: "accepted" };
  } catch (error) {
    console.error("Contact form submission failed.", error instanceof Error ? error.message : "Unknown error");
    return { status: "error", values, requestId };
  }
}
