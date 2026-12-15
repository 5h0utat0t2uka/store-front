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
  start: "2026-12-15T15:00:00.000Z",
};
const start = Date.parse("2026-12-16T00:00:00+09:00");

test("開始日時を含み、終了日時を含まない。終了未設定なら掲載を続ける", () => {
  const limited = { ...slide, end: "2026-12-16T15:00:00.000Z" };
  const end = Date.parse(limited.end);
  assert.equal(selectCarouselSlides([limited], "ja", start - 1).length, 0);
  assert.equal(selectCarouselSlides([limited], "ja", start).length, 1);
  assert.equal(selectCarouselSlides([limited], "ja", end - 1).length, 1);
  assert.equal(selectCarouselSlides([limited], "ja", end).length, 0);
  assert.equal(selectCarouselSlides([slide], "ja", end).length, 1);
  assert.equal(selectCarouselSlides([{ ...slide, end: null }], "ja", end).length, 1);
});

test("日英の見出し・説明を選び、共通のラベルとリンクの検索条件・アンカーを維持する", () => {
  const [ja] = selectCarouselSlides([slide], "ja", start);
  const [en] = selectCarouselSlides([slide], "en", start);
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
  const [item] = selectCarouselSlides([padded], "ja", start);
  assert.equal(item.title, "冬の新作");
  assert.equal(item.description, "フリース");
  assert.equal(item.link.pathname, "/collections/winter");
  assert.equal(item.label, "Discover");
});

test("説明文が空文字または空白だけの言語ではスライドを掲載しない", () => {
  const noJapanese = { ...slide, description: { ...slide.description, ja: "" } };
  const noEnglish = { ...slide, description: { ...slide.description, en: "　 " } };
  assert.deepEqual(selectCarouselSlides([noJapanese], "ja", start), []);
  assert.deepEqual(selectCarouselSlides([noEnglish], "en", start), []);
  assert.equal(selectCarouselSlides([noJapanese], "en", start)[0].description, "Fleece");
  assert.equal(selectCarouselSlides([noEnglish], "ja", start)[0].description, "フリース");
});

test("掲載対象だけを管理画面の順序で返し、外部HTTPSリンクはそのまま使う", () => {
  const external = { ...slide, id: "news", link: "https://example.com/news", start: "1969-12-31T15:00:00.000Z" };
  const future = { ...slide, id: "future", start: "2027-01-01T00:00:00Z" };
  const slides = selectCarouselSlides([external, future, slide], "en", start);
  assert.deepEqual(
    slides.map(({ id }) => id),
    ["news", "winter"],
  );
  assert.equal(slides[0].link, external.link);
});

test("公開期間が不正、見出しやラベルが空白、リンクが無効な場合は掲載しない", () => {
  for (const invalid of [
    { start: "invalid" },
    { end: "invalid" },
    { end: "2025-01-01T00:00:00Z" },
    { title: { ...slide.title, ja: "　" } },
    { label: " " },
    { link: " " },
    { link: "https://" },
    { link: "javascript:alert(1)" },
    { link: "//example.com" },
    { link: "/\\example.com" },
  ]) {
    assert.deepEqual(selectCarouselSlides([{ ...slide, ...invalid }], "ja", start), []);
  }
});
