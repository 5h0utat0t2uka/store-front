import "server-only";

type Message = { to: string; replyTo?: string; subject: string; text: string };

export async function sendEmail({ to, replyTo, subject, text }: Message, idempotencyKey: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  if (!apiKey || !from || !to) throw new Error("Email configuration is missing.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!response) throw new Error("Resend did not return a response.");
  if (!response.ok) throw new Error(`Resend rejected the email (HTTP ${response.status}).`);
  const result: { id?: string } | null = await response.json().catch(() => null);
  if (typeof result?.id !== "string" || !result.id) throw new Error("Resend returned no email ID.");
}
