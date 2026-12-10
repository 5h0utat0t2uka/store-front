import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { ShippingPolicy, toc } from "./content";

const policy = "shipping";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function ShippingPolicyPage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]} toc={toc}>
      <ShippingPolicy />
    </StorePolicy>
  );
}
