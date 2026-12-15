import sanitizeHtml from "sanitize-html";
import type { Locale } from "@/i18n/config";
import { getLocalizedHref } from "../../i18n/routing.ts";
import { parseContentLink } from "./content.ts";

function localizeHref(href: string, locale: Locale) {
  if (/^(mailto:|tel:|#)/i.test(href)) return href;
  const link = parseContentLink(href);
  if (!link || typeof link === "string") return link ?? "";
  return getLocalizedHref(link.pathname + link.search + link.hash, locale);
}

export function sanitizeInformationBody(html: string, locale: Locale) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "strong",
      "em",
      "b",
      "i",
      "u",
      "s",
      "span",
      "blockquote",
      "pre",
      "code",
      "ul",
      "ol",
      "li",
      "figure",
      "figcaption",
      "table",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
      "br",
      "hr",
      "a",
      "img",
    ],
    allowedAttributes: { a: ["href"], img: ["src", "alt", "loading"] },
    allowedSchemes: ["https", "mailto", "tel"],
    allowProtocolRelative: false,
    nonTextTags: ["script", "style", "textarea", "option", "xmp", "iframe", "noscript", "template", "svg", "math"],
    transformTags: {
      h1: "h2",
      a: (tagName, { href = "" }) => ({ tagName, attribs: { href: localizeHref(href.trim(), locale) } }),
      img: (tagName, { src = "", alt = "" }) => ({ tagName, attribs: { src, alt, loading: "lazy" } }),
    },
    exclusiveFilter({ tag, attribs }) {
      // 無効なリンクは文字を残し、外部ホストの画像は要素ごと取り除く。
      if (tag === "a" && !attribs.href) return "excludeTag";
      return tag === "img" && URL.parse(attribs.src)?.origin !== "https://images.microcms-assets.io";
    },
  });
}
