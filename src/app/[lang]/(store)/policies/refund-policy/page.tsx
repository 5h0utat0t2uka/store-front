import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { RefundPolicy, toc } from "./content";

const policy = "refund";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function RefundPolicyPage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]} toc={toc}>
      <RefundPolicy />
    </StorePolicy>
  );
}
