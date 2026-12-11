import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { TermsOfService, toc } from "./content";

const policy = "terms";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/terms-of-service">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies[policy], url: POLICIES[policy] }, parent);
}

export default async function TermsOfServicePage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]} toc={toc}>
      <TermsOfService />
    </StorePolicy>
  );
}
