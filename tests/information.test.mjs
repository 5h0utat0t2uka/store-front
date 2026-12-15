import assert from "node:assert/strict";
import test from "node:test";
import {
  hasInformationBody,
  selectInformationEntries,
  selectInformationEntry,
} from "../src/lib/microcms/information.ts";
import { sanitizeInformationBody } from "../src/lib/microcms/sanitize.ts";

const item = {
  id: "holidays",
  date: "2026-11-22T15:00:00.000Z",
  title: { fieldId: "title", ja: "年末年始の営業", en: "Holiday hours" },
  description: { fieldId: "description", ja: "休業します。\n1月4日から営業します。", en: "Closed until January 4." },
  body: {
    fieldId: "body",
    ja: '<p><a href="/contact">お問い合わせ</a></p>',
    en: '<p><a href="/contact?from=news#form">Contact us</a></p>',
  },
};

test("microCMS の取得順を保ち、本文がないお知らせも日本時間の日付で表示する", () => {
  const older = { ...item, id: "maintenance", date: "2026-10-23T15:00:00.000Z", body: { fieldId: "body" } };
  const oldest = { ...item, id: "opening", date: "2026-09-10T15:00:00.000Z" };
  const entries = selectInformationEntries([older, item, oldest], "ja");
  assert.deepEqual(
    entries.map((entry) => entry.displayDate),
    ["2026-10-24", "2026-11-23", "2026-09-11"],
  );
  assert.equal(entries[1].date, item.date);
  assert.equal(entries[1].description, item.description.ja);
  assert.equal(entries[0].hasBody, false);
  assert.equal(entries[1].hasBody, true);
  assert.ok(entries.every((entry) => !("body" in entry)));
});

test("表示日が未来でも公開済みのお知らせを表示し、不正な日付は一覧と詳細から除く", () => {
  const future = { ...item, date: "2099-12-31T15:00:00.000Z" };
  const invalid = { ...item, date: "invalid" };
  const entries = selectInformationEntries([invalid, future], "ja");
  assert.deepEqual(
    entries.map((entry) => entry.displayDate),
    ["2100-01-01"],
  );
  assert.equal(selectInformationEntry(future, "ja").date, future.date);
  assert.equal(selectInformationEntry(invalid, "ja"), null);
});

test("表示言語の本文が未入力、空段落、改行だけの場合は詳細へのリンクを作らない", () => {
  for (const body of [null, { fieldId: "body" }, { ja: null }, { ja: "　" }, { ja: "<p>&nbsp;<br></p>" }]) {
    const entry = { ...item, body };
    assert.equal(selectInformationEntries([entry], "ja")[0].hasBody, false);
    assert.equal(selectInformationEntry(entry, "ja").body, null);
  }
  const englishOnly = { ...item, body: { fieldId: "body", en: item.body.en } };
  assert.equal(selectInformationEntry(englishOnly, "ja").body, null);
  assert.ok(selectInformationEntry(englishOnly, "en").body);
});

test("日英で本文とサイト内リンクを切り替え、クエリ・アンカーを維持する", () => {
  const ja = selectInformationEntry(item, "ja");
  const en = selectInformationEntry(item, "en");
  assert.equal(ja.title, item.title.ja);
  assert.equal(en.title, item.title.en);
  assert.equal(en.description, item.description.en);
  assert.equal(sanitizeInformationBody(ja.body, "ja"), item.body.ja);
  assert.equal(sanitizeInformationBody(en.body, "en"), '<p><a href="/en/contact?from=news#form">Contact us</a></p>');
});

test("本文のイベント属性やスクリプト、不正なリンクを除き、外部HTTPSリンクとテキストを保つ", () => {
  const ja = '<p onclick="x()">本文<script>x()</script><a href="javascript:x()">文字</a></p>';
  const en = '<p><a href="https://example.com/news">News</a></p>';
  assert.equal(sanitizeInformationBody(ja, "ja"), "<p>本文文字</p>");
  assert.equal(sanitizeInformationBody(en, "en"), en);
});

test("見出しとリンクを変換し、許可しないリンクはテキストだけ残す", () => {
  const html = '<h1 style="color:red">Title</h1><a href="/en/contact?a=1&amp;b=2#form">Contact</a>';
  assert.equal(sanitizeInformationBody(html, "ja"), '<h2>Title</h2><a href="/contact?a=1&amp;b=2#form">Contact</a>');
  for (const href of ["//example.com", "http://example.com", "jav&#97;script:x()", "data:text/html,x", ""]) {
    assert.equal(sanitizeInformationBody(`<a href="${href}"><strong>Text</strong></a>`, "en"), "<strong>Text</strong>");
  }
  for (const href of ["mailto:info@example.com", "tel:123", "#form"]) {
    const link = `<a href="${href}">Link</a>`;
    assert.equal(sanitizeInformationBody(link, "en"), link);
  }
});

test("microCMS の画像だけを遅延読み込みし、不要な属性や埋め込みを取り除く", () => {
  const src = "https://images.microcms-assets.io/assets/banner.webp";
  const html = `<img src="${src}" alt="画像" srcset="https://example.com" onerror="x()" loading="eager">`;
  assert.equal(hasInformationBody(html), true);
  assert.equal(sanitizeInformationBody(html, "ja"), `<img src="${src}" alt="画像" loading="lazy" />`);
  for (const src of ["https://images.microcms-assets.io.example.com/a", "data:image/png,a", "/relative.png", ""]) {
    assert.equal(sanitizeInformationBody(`<img src="${src}">`, "en"), "");
  }
  assert.equal(sanitizeInformationBody('<iframe src="https://example.com"></iframe><style>p{}</style>', "ja"), "");
  assert.equal(hasInformationBody(sanitizeInformationBody("<p><script>x()</script></p>", "ja")), false);
});
