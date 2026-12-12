import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { CookiePolicy } from "./content";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/cookie-policy">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies.cookie, url: POLICIES.cookie }, parent);
}

export default async function CookiePolicyPage() {
  const { policies } = await getDictionary();
  return <CookiePolicy title={policies.cookie} />;
}
