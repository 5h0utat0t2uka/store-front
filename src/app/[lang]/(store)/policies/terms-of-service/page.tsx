import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { TermsOfService, toc } from "./content";

const policy = "terms";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function TermsOfServicePage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]} toc={toc}>
      <TermsOfService />
    </StorePolicy>
  );
}
