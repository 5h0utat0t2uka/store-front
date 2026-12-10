import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { StorePolicy } from "../_components/store-policy";
import { ShippingPolicy, toc } from "./content";

const title = getDictionary().policies.shipping;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.shipping },
};

export default function ShippingPolicyPage() {
  return (
    <StorePolicy title={title} toc={toc}>
      <ShippingPolicy />
    </StorePolicy>
  );
}
