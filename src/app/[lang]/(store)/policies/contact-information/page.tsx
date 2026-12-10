import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { ContactInformation } from "./content";

const policy = "contact";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function ContactInformationPage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]}>
      <ContactInformation />
    </StorePolicy>
  );
}
