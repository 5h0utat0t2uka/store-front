import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { StorePolicy } from "../_components/store-policy";
import { LegalNotice } from "./content";

const title = getDictionary().policies.legal;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.legal },
};

export default function LegalNoticePage() {
  return (
    <StorePolicy title={title}>
      <LegalNotice />
    </StorePolicy>
  );
}
