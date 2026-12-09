import type { Metadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { StorePolicy } from "../_components/store-policy";
import { ContactInformation } from "./content";

const title = getDictionary().policies.contact;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.contact },
};

export default function ContactInformationPage() {
  return (
    <StorePolicy title={title}>
      <ContactInformation />
    </StorePolicy>
  );
}
