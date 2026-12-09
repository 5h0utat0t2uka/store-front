import type { Metadata } from "next";
import { Content } from "@/components/content";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { TableOfContents } from "../_components/toc";
import { CookiePolicy, toc } from "./content";

const title = getDictionary().policies.cookie;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.cookie },
};

export default function CookiePolicyPage() {
  return (
    <Content title={title} navigation={<TableOfContents toc={toc} />}>
      <CookiePolicy />
    </Content>
  );
}
