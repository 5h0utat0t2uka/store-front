import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { LegalNotice } from "./content";

const policy = "legal";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function LegalNoticePage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]}>
      <LegalNotice />
    </StorePolicy>
  );
}
