import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { StorePolicy } from "../_components/store-policy";
import { TermsOfService, toc } from "./content";

export const metadata: Metadata = {
  title: POLICIES.terms.title,
  alternates: { canonical: POLICIES.terms.href },
};

export default function TermsOfServicePage() {
  return (
    <StorePolicy title={POLICIES.terms.title} toc={toc}>
      <TermsOfService />
    </StorePolicy>
  );
}
