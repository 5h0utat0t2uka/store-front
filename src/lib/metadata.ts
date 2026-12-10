import type { Metadata, ResolvingMetadata } from "next";
import { POLICIES, type PolicyKey } from "@/constants";
import { getDictionary, getLocale } from "@/i18n/dictionary";
import { getLocalizedHref } from "@/i18n/routing";

type PageMetadata = {
  title: string;
  description?: string;
  url: string;
  images?: NonNullable<Metadata["openGraph"]>["images"];
};

export async function getCanonicalUrl(path: string) {
  return getLocalizedHref(path, await getLocale());
}

export async function createPolicyMetadata(key: PolicyKey): Promise<Metadata> {
  const { policies } = await getDictionary();
  return { title: policies[key], alternates: { canonical: await getCanonicalUrl(POLICIES[key]) } };
}

export async function createPageMetadata(
  { title, description, url: path, images }: PageMetadata,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const [inherited, url] = await Promise.all([parent, getCanonicalUrl(path)]);
  const pageDescription = description ?? inherited.description ?? undefined;

  return {
    title,
    description: pageDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description: pageDescription,
      url,
      images: images ?? inherited.openGraph?.images,
    },
  };
}
