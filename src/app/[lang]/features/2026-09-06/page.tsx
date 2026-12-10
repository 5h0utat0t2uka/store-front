import type { Metadata, ResolvingMetadata } from "next";
import { createPageMetadata } from "@/lib/metadata";
import Header from "../_components/header";
import { getFeatureByHref } from "../_data";

const pathname = "/features/2026-09-06";
const feature = getFeatureByHref(pathname);

export function generateMetadata(
  _props: PageProps<`/[lang]${typeof pathname}`>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  return createPageMetadata({ title: feature.title, url: feature.href }, parent);
}

export default function Page() {
  return (
    <main>
      <Header feature={feature} />
    </main>
  );
}
