import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { Policy } from "../../_components/policy";
import * as content from "./content";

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
  return <Policy title={policies[policy]} {...content} />;
}
