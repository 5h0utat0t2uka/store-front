import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { RefundPolicy, toc } from "./content";

const policy = "refund";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/refund-policy">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies[policy], url: POLICIES[policy] }, parent);
}

export default async function RefundPolicyPage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]} toc={toc}>
      <RefundPolicy />
    </StorePolicy>
  );
}
