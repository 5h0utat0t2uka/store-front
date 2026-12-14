import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { getPolicyContent, Policy } from "../../_components/policy";

const policy = "shipping";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/shipping-policy">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies[policy], url: POLICIES[policy] }, parent);
}

export default async function ShippingPolicyPage() {
  const [{ policies }, content] = await Promise.all([
    getDictionary(),
    getPolicyContent({
      ja: () => import("./content.ja"),
      en: () => import("./content.en"),
    }),
  ]);
  return <Policy title={policies[policy]} {...content} />;
}
