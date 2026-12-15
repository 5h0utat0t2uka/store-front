import assert from "node:assert/strict";
import test from "node:test";
import { getLocalizedHref } from "../src/i18n/routing.ts";
import { selectCarouselSlides } from "../src/lib/microcms/carousel.ts";

const slide = {
  id: "winter",
  banner: { url: "https://images.microcms-assets.io/assets/example/winter.webp", width: 1400, height: 777 },
  title: { fieldId: "title", ja: "冬の新作", en: "Winter" },
  description: { fieldId: "description", ja: "フリース", en: "Fleece" },
  link: "/collections/winter?tag=Fleece#items",
  label: "Discover",
};

test("日英の見出し・説明を選び、共通のラベルとリンクの検索条件・アンカーを維持する", () => {
  const [ja] = selectCarouselSlides([slide], "ja");
  const [en] = selectCarouselSlides([slide], "en");
  assert.equal(ja.title, "冬の新作");
  assert.equal(ja.description, "フリース");
  assert.equal(en.title, "Winter");
  assert.equal(en.description, "Fleece");
  assert.equal(ja.label, "Discover");
  assert.equal(en.label, ja.label);
  assert.equal(getLocalizedHref(ja.link.pathname, "ja"), "/collections/winter");
  assert.equal(getLocalizedHref(en.link.pathname, "en"), "/en/collections/winter");
  assert.equal(en.link.search, "?tag=Fleece");
  assert.equal(en.link.hash, "#items");
});

test("選択した言語の見出し・説明とリンク・ラベルの前後の空白を除く", () => {
  const padded = {
    ...slide,
    title: { ...slide.title, ja: " 冬の新作 " },
    description: { ...slide.description, ja: " フリース " },
    link: " /collections/winter ",
    label: " Discover ",
  };
  const [item] = selectCarouselSlides([padded], "ja");
  assert.equal(item.title, "冬の新作");
  assert.equal(item.description, "フリース");
  assert.equal(item.link.pathname, "/collections/winter");
  assert.equal(item.label, "Discover");
});

test("説明文が空文字または空白だけの言語ではスライドを掲載しない", () => {
  const noJapanese = { ...slide, description: { ...slide.description, ja: "" } };
  const noEnglish = { ...slide, description: { ...slide.description, en: "　 " } };
  assert.deepEqual(selectCarouselSlides([noJapanese], "ja"), []);
  assert.deepEqual(selectCarouselSlides([noEnglish], "en"), []);
  assert.equal(selectCarouselSlides([noJapanese], "en")[0].description, "Fleece");
  assert.equal(selectCarouselSlides([noEnglish], "ja")[0].description, "フリース");
});

test("microCMS の取得順を保ち、外部HTTPSリンクはそのまま使う", () => {
  const external = { ...slide, id: "news", link: "https://example.com/news" };
  const slides = selectCarouselSlides([external, slide], "en");
  assert.deepEqual(
    slides.map(({ id }) => id),
    ["news", "winter"],
  );
  assert.equal(slides[0].link, external.link);
});

test("見出しやラベルが空白、リンクが無効な場合は掲載しない", () => {
  for (const invalid of [
    { title: { ...slide.title, ja: "　" } },
    { label: " " },
    { link: " " },
    { link: "https://" },
    { link: "javascript:alert(1)" },
    { link: "//example.com" },
    { link: "/\\example.com" },
  ]) {
    assert.deepEqual(selectCarouselSlides([{ ...slide, ...invalid }], "ja"), []);
  }
});
