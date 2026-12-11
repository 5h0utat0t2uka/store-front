import type { Metadata, ResolvingMetadata } from "next";
import { Content } from "@/components/content";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { TableOfContents } from "../_components/toc";
import { CookiePolicy, toc } from "./content";

const policy = "cookie";

export async function generateMetadata(
  _props: PageProps<"/[lang]/policies/cookie-policy">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { policies } = await getDictionary();
  return createPageMetadata({ title: policies[policy], url: POLICIES[policy] }, parent);
}

export default async function CookiePolicyPage() {
  const { policies } = await getDictionary();
  return (
    <Content title={policies[policy]} navigation={<TableOfContents toc={toc} />}>
      <CookiePolicy />
    </Content>
  );
}
