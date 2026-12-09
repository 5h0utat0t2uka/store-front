import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { StorePolicy } from "../_components/store-policy";
import { RefundPolicy, toc } from "./content";

export const metadata: Metadata = {
  title: POLICIES.refund.title,
  alternates: { canonical: POLICIES.refund.href },
};

export default function RefundPolicyPage() {
  return (
    <StorePolicy title={POLICIES.refund.title} toc={toc}>
      <RefundPolicy />
    </StorePolicy>
  );
}
