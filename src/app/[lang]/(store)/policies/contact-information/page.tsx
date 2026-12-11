import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { StorePolicy } from "../_components/store-policy";
import { ContactInformation } from "./content";

const policy = "contact";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/contact-information">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies[policy], url: POLICIES[policy] }, parent);
}

export default async function ContactInformationPage() {
  const { policies } = await getDictionary();
  return (
    <StorePolicy title={policies[policy]}>
      <ContactInformation />
    </StorePolicy>
  );
}
