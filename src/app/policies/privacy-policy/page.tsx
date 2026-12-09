import type { Metadata } from "next";
import { Content } from "@/components/content";
import { POLICIES } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { TableOfContents } from "../_components/toc";
import { PrivacyPolicy, toc } from "./content";

const title = getDictionary().policies.privacy;

export const metadata: Metadata = {
  title,
  alternates: { canonical: POLICIES.privacy },
};

export default function PrivacyPolicyPage() {
  return (
    <Content title={title} navigation={<TableOfContents toc={toc} />}>
      <PrivacyPolicy withHeadingIds />
    </Content>
  );
}
