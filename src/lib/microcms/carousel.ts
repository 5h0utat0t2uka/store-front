import type { Locale } from "@/i18n/config";
import { parseContentLink } from "./content.ts";
import type { Carousel } from "./types";

export function selectCarouselSlides(contents: Carousel[], locale: Locale) {
  return contents.flatMap((item) => {
    const title = item.title[locale].trim();
    const description = item.description[locale].trim();
    const label = item.label.trim();
    const link = parseContentLink(item.link.trim());
    if (!title || !description || !label || !link) return [];

    return [{ id: item.id, banner: item.banner, title, description, link, label }];
  });
}
