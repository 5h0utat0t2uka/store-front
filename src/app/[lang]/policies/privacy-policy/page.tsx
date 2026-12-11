import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { PrivacyPolicy } from "./content";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/privacy-policy">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies.privacy, url: POLICIES.privacy }, parent);
}

export default async function PrivacyPolicyPage() {
  const { policies } = await getDictionary();
  return <PrivacyPolicy title={policies.privacy} />;
}
