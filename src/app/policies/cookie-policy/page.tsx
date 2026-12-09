import type { Metadata } from "next";
import { Content } from "@/components/content";
import { POLICIES } from "@/constants";
import { TableOfContents } from "../_components/toc";
import { CookiePolicy, toc } from "./content";

export const metadata: Metadata = {
  title: POLICIES.cookie.title,
  alternates: { canonical: POLICIES.cookie.href },
};

export default function CookiePolicyPage() {
  return (
    <Content title={POLICIES.cookie.title} navigation={<TableOfContents toc={toc} />}>
      <CookiePolicy />
    </Content>
  );
}
