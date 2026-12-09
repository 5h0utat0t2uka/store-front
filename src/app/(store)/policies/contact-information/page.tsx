import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { StorePolicy } from "../_components/store-policy";
import { ContactInformation } from "./content";

export const metadata: Metadata = {
  title: POLICIES.contact.title,
  alternates: { canonical: POLICIES.contact.href },
};

export default function ContactInformationPage() {
  return (
    <StorePolicy title={POLICIES.contact.title}>
      <ContactInformation />
    </StorePolicy>
  );
}
