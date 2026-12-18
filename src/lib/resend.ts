import "server-only";
import { setTimeout as delay } from "node:timers/promises";

type Message = { to: string; replyTo?: string; subject: string; text: string; html?: string };

export class EmailDeliveryUnknownError extends Error {}

function retryDelay(response: Response | null, name?: string) {
  // 2xx でも本文を読み取れずメール ID が得られなかった場合は、同じキーで確認する。
  if (!response || response.ok) return 500;
  const { status } = response;
  const retryable =
    [500, 502, 503, 504].includes(status) ||
    (status === 429 && name === "rate_limit_exceeded") ||
    (status === 409 && name === "concurrent_idempotent_requests");
  if (!retryable) return null;

  // Resend の Retry-After は秒単位。長い待機が必要なら早めに再試行せず終了する。
  const seconds = response.headers.get("Retry-After");
  if (seconds === null) return 500;
  const ms = Number(seconds) * 1_000;
  return ms >= 0 && ms <= 2_000 ? ms : null;
}

export async function sendEmail(
  { to, replyTo, subject, text, html }: Message,
  idempotencyKey: string,
  { retry = false } = {},
) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  if (!apiKey || !from || !to) throw new Error("Email configuration is missing.");

  const request = {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text, html }),
    cache: "no-store",
    redirect: "error",
  } satisfies RequestInit;

  let uncertain = false;
  for (let attempt = 0; ; attempt++) {
    const response = await fetch("https://api.resend.com/emails", {
      ...request,
      signal: AbortSignal.timeout(15_000),
    }).catch(() => null);
    const result: { id?: string; name?: string } | null = response && (await response.json().catch(() => null));
    if (response?.ok && typeof result?.id === "string" && result.id) return;

    // 一度でも受付結果が不明なら、再試行が拒否されても最初のリンクを無効にしない。
    uncertain ||= !response || ![400, 401, 403, 404, 405, 413, 422, 429].includes(response.status);
    const wait = retry && attempt === 0 ? retryDelay(response, result?.name) : null;
    if (wait === null) {
      const message = response ? `Resend did not confirm the email (HTTP ${response.status}).` : "No Resend response.";
      throw uncertain ? new EmailDeliveryUnknownError(message) : new Error(message);
    }
    await delay(wait);
  }
}
