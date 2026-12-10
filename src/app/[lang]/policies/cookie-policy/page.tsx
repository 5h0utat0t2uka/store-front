import { Content } from "@/components/content";
import { getDictionary } from "@/i18n/dictionary";
import { createPolicyMetadata } from "@/lib/metadata";
import { TableOfContents } from "../_components/toc";
import { CookiePolicy, toc } from "./content";

const policy = "cookie";

export function generateMetadata() {
  return createPolicyMetadata(policy);
}

export default async function CookiePolicyPage() {
  const { policies } = await getDictionary();
  return (
    <Content title={policies[policy]} navigation={<TableOfContents toc={toc} />}>
      <CookiePolicy />
    </Content>
  );
}
