import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { StorePolicy } from "../_components/store-policy";
import { LegalNotice } from "./content";

export const metadata: Metadata = {
  title: POLICIES.legal.title,
  alternates: { canonical: POLICIES.legal.href },
};

export default function LegalNoticePage() {
  return (
    <StorePolicy title={POLICIES.legal.title}>
      <LegalNotice />
    </StorePolicy>
  );
}
