import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { StorePolicy } from "../_components/store-policy";
import { ShippingPolicy, toc } from "./content";

export const metadata: Metadata = {
  title: POLICIES.shipping.title,
  alternates: { canonical: POLICIES.shipping.href },
};

export default function ShippingPolicyPage() {
  return (
    <StorePolicy title={POLICIES.shipping.title} toc={toc}>
      <ShippingPolicy />
    </StorePolicy>
  );
}
