import { revalidateTag } from "next/cache";
import { getWebhookCacheTag } from "@/lib/microcms/cache";

export async function POST(request: Request) {
  const service = process.env.MICROCMS_SERVICE_DOMAIN?.trim();
  const secret = process.env.MICROCMS_WEBHOOK_SECRET?.trim();
  if (!service || !secret) return new Response(null, { status: 503 });

  const tag = await getWebhookCacheTag(request, service, secret);
  if (tag instanceof Response) return tag;

  revalidateTag(tag, { expire: 0 });
  return new Response(null, { status: 204 });
}
