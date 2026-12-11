import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { LegalNotice } from "./content";

const policy = "legal";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/legal-notice">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies[policy], url: POLICIES[policy] }, parent);
}

export default async function LegalNoticePage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]}>
      <LegalNotice />
    </StorePolicy>
  );
}
