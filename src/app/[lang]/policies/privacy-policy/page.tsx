import { Content } from "@/components/content";
import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { TableOfContents } from "../_components/toc";
import { PrivacyPolicy, toc } from "./content";

const policy = "privacy";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function PrivacyPolicyPage() {
  const { policies } = await getDictionary();
  return (
    <Content title={policies[policy]} navigation={<TableOfContents toc={toc} />}>
      <PrivacyPolicy withHeadingIds />
    </Content>
  );
}
