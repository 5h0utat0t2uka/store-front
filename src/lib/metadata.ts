import type { Metadata, ResolvingMetadata } from "next";
import { getLocalizedHref } from "@/i18n/routing";
import { getLocale } from "@/i18n/server";

type PageMetadata = {
  title: string;
  description?: string;
  url: string;
  images?: NonNullable<Metadata["openGraph"]>["images"];
  robots?: Metadata["robots"];
};

export async function createPageMetadata(
  { title, description, url: path, images, ...options }: PageMetadata,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const [inherited, locale] = await Promise.all([parent, getLocale()]);
  const url = getLocalizedHref(path, locale);
  const pageDescription = description ?? inherited.description ?? undefined;

  return {
    ...options,
    title,
    description: pageDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: inherited.openGraph?.siteName,
      title,
      description: pageDescription,
      url,
      images: images ?? inherited.openGraph?.images,
    },
  };
}
