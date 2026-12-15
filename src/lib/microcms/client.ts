import "server-only";
import { createClient } from "microcms-js-sdk";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "./cache";
import type { MainServiceSchema } from "./types";

function createMicroCMSClient() {
  const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN?.trim();
  const apiKey = process.env.MICROCMS_API_KEY?.trim();
  if (!serviceDomain || !apiKey) throw new Error("MICROCMS_SERVICE_DOMAIN and MICROCMS_API_KEY are required.");
  return createClient<MainServiceSchema>({ serviceDomain, apiKey });
}

function pageOptions(offset: number) {
  return {
    queries: { limit: 10, offset },
    customRequestInit: { redirect: "error" as const, signal: AbortSignal.timeout(5_000) },
  };
}

async function getAllPages<T>(load: (offset: number) => Promise<{ contents: T[]; totalCount: number }>) {
  const contents: T[] = [];
  for (;;) {
    const page = await load(contents.length);
    contents.push(...page.contents);
    if (!page.contents.length || contents.length >= page.totalCount) return contents;
  }
}

export async function getCarouselContents() {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(cacheTags.carousel);

  const client = createMicroCMSClient();
  return getAllPages((offset) => client.getList({ endpoint: "carousel", ...pageOptions(offset) }));
}

export async function getInformationContents() {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(cacheTags.information);

  const client = createMicroCMSClient();
  return getAllPages((offset) => client.getList({ endpoint: "information", ...pageOptions(offset) }));
}
