"use server";

import { createHash, randomUUID } from "node:crypto";
import { isHumanSubmission } from "@/lib/botid";
import { isValidEmail } from "@/lib/email";
import { sendEmail } from "@/lib/resend";
import { type ContactFields, limits } from "./fields";

export type ContactResult = {
  status: "invalid" | "error" | "accepted";
  errors?: Partial<Record<keyof ContactFields | "consent", true>>;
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
    { retry: true },
  );
}

export async function submitContact(formData: FormData): Promise<ContactResult> {
  if (!(formData instanceof FormData)) return { status: "error" };
  if (readText(formData, "website")) return { status: "accepted" };

  const email = readText(formData, "email");
  const subject = readText(formData, "subject");
  const body = readText(formData, "body").replace(/\r\n?/g, "\n");
  const consent = formData.get("consent") === "agreed";
  const errors: NonNullable<ContactResult["errors"]> = {};
  if (!isValidEmail(email)) errors.email = true;
  if (subject.length > limits.subject || /[\r\n]/.test(subject)) errors.subject = true;
  if (!body || body.length > limits.body) errors.body = true;
  if (!consent) errors.consent = true;
  if (Object.keys(errors).length) return { status: "invalid", errors };
  if (!(await isHumanSubmission())) return { status: "error" };

  const key = readText(formData, "requestId");
  const requestId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)
    ? key
    : randomUUID();

  try {
    await sendInquiry({ email, subject, body }, requestId);
    return { status: "accepted" };
  } catch (error) {
    console.error("Contact form submission failed.", error instanceof Error ? error.message : "Unknown error");
    return { status: "error" };
  }
}
