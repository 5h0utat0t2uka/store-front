import type { Metadata } from "next";
import { Content } from "@/components/content";
import { POLICIES } from "@/constants";
import { TableOfContents } from "../_components/toc";
import { PrivacyPolicy, toc } from "./content";

export const metadata: Metadata = {
  title: POLICIES.privacy.title,
  alternates: { canonical: POLICIES.privacy.href },
};

export default function PrivacyPolicyPage() {
  return (
    <Content title={POLICIES.privacy.title} navigation={<TableOfContents toc={toc} />}>
      <PrivacyPolicy withHeadingIds />
    </Content>
  );
}
