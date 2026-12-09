import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { StorePolicy } from "../_components/store-policy";
import { RefundPolicy, toc } from "./content";

const title = getDictionary().policies.refund;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.refund },
};

export default function RefundPolicyPage() {
  return (
    <StorePolicy title={title} toc={toc}>
      <RefundPolicy />
    </StorePolicy>
  );
}
