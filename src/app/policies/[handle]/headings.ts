import { load } from "cheerio";
import type { PolicyHeading } from "../_components/table-of-contents";

export function getPolicyContents(html: string, showTableOfContents: boolean) {
  const headings: PolicyHeading[] = [];
  if (!showTableOfContents) return { html, headings };

  const $ = load(html, {}, false);

  // 同じ ID が複数あっても、既存のフラグメントリンクは先頭の要素に到達できるようにする。
  const elementsById = new Map(
    $("[id]")
      .toArray()
      .reverse()
      .map((element) => [element.attribs.id, element] as const),
  );

  let sequence = 0;
  $("h1, h2, h3, h4, h5, h6").each((_, element) => {
    const heading = $(element);
    if (heading.closest('template, [hidden], [aria-hidden="true"]').length) return;
    const text = heading.prop("innerText")?.replace(/\s+/gu, " ").trim();
    if (!text) return;

    let id = heading.attr("id");
    if (!id || elementsById.get(id) !== element) {
      do {
        id = `policy-section-${++sequence}`;
      } while (elementsById.has(id));
      elementsById.set(id, element);
      heading.attr("id", id);
    }
    heading.attr("tabindex", "-1");
    headings.push({ id, text });
  });

  return { html: headings.length ? $.html() : html, headings };
}
