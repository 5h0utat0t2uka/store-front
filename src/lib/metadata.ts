import type { Metadata, ResolvingMetadata } from "next";
import { getLocalizedHref } from "@/i18n/routing";
import { getLocale } from "@/i18n/server";

type PageMetadata = {
  title: string;
  page?: number;
  description?: string;
  url: string;
  images?: NonNullable<Metadata["openGraph"]>["images"];
  robots?: Metadata["robots"];
};

export async function createPageMetadata(
  { title, page = 1, description, url: path, images, ...options }: PageMetadata,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const [inherited, locale] = await Promise.all([parent, getLocale()]);
  if (page > 1) title += locale === "ja" ? `（${page}ページ目）` : ` – Page ${page}`;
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
