import { createHmac, timingSafeEqual } from "node:crypto";

export const cacheTags = {
  carousel: "microcms:carousel",
  information: "microcms:information",
} as const;

export async function getWebhookCacheTag(request: Request, service: string, secret: string) {
  const signature = request.headers.get("x-microcms-signature");
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature)) return new Response(null, { status: 401 });

  // JSON の再シリアライズで署名対象が変わらないよう、受信したバイト列のまま照合する。
  const body = Buffer.from(await request.arrayBuffer());
  const expected = createHmac("sha256", secret).update(body).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) return new Response(null, { status: 401 });

  let payload: unknown;
  try {
    payload = JSON.parse(body.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || !("service" in payload) || !("api" in payload)) {
    return new Response(null, { status: 400 });
  }
  if (payload.service !== service || (payload.api !== "carousel" && payload.api !== "information")) {
    return new Response(null, { status: 403 });
  }
  return cacheTags[payload.api];
}
