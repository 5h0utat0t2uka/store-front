import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { StorePolicy } from "../_components/store-policy";
import { TermsOfService, toc } from "./content";

const title = getDictionary().policies.terms;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.terms },
};

export default function TermsOfServicePage() {
  return (
    <StorePolicy title={title} toc={toc}>
      <TermsOfService />
    </StorePolicy>
  );
}
