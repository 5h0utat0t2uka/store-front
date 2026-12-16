"use server";

import { createHash, randomUUID } from "node:crypto";
import { isValidEmail } from "@/lib/email";
import { sendEmail } from "@/lib/resend";
import { type ContactFields, limits } from "./fields";

type ContactValues = ContactFields & { consent: boolean };

export type ContactState = {
  status: "idle" | "invalid" | "error" | "accepted";
  values?: ContactValues;
  errors?: Partial<Record<keyof ContactValues, true>>;
  requestId?: string;
};

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function sendInquiry({ email, subject, body }: ContactFields, requestId: string) {
  const to = process.env.CONTACT_EMAIL_TO?.trim();
  if (!to) throw new Error("Contact email configuration is missing.");

  const idempotencyKey = createHash("sha256")
    .update(JSON.stringify([requestId, email, subject, body]))
    .digest("hex");
  await sendEmail(
    {
      to,
      replyTo: email,
      subject: subject || "お問い合わせ（件名なし）",
      text: `返信先: ${email}\n\n${body}`,
    },
    `contact/${idempotencyKey}`,
  );
}

export async function submitContact(_previous: ContactState, formData: FormData): Promise<ContactState> {
  if (readText(formData, "website")) return { status: "accepted" };

  const email = readText(formData, "email");
  const subject = readText(formData, "subject");
  const body = readText(formData, "body").replace(/\r\n?/g, "\n");
  const consent = formData.get("consent") === "agreed";
  const errors: NonNullable<ContactState["errors"]> = {};
  if (!isValidEmail(email)) errors.email = true;
  if (subject.length > limits.subject || /[\r\n]/.test(subject)) errors.subject = true;
  if (!body || body.length > limits.body) errors.body = true;
  if (!consent) errors.consent = true;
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
