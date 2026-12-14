import assert from "node:assert/strict";
import test from "node:test";
import { getLocalizedHref } from "../src/i18n/routing.ts";
import { getPageLinks, getPageUrl, getPagination, readPageNumber } from "../src/lib/pagination.ts";
import { readProductParams, readSearchParams } from "../src/lib/shopify/listing.ts";

test("4つの一覧とも1ページ目のURLからページ番号を省き、絞り込みは維持する", () => {
  for (const [pathname, query, first, second] of [
    ["/features", {}, "/features", "/features?page=2"],
    ["/products", { tag: undefined }, "/products", "/products?page=2"],
    ["/products", { tag: "Outer" }, "/products?tag=Outer", "/products?tag=Outer&page=2"],
    ["/collections/outer", {}, "/collections/outer", "/collections/outer?page=2"],
    ["/search", { q: "Outer" }, "/search?q=Outer", "/search?q=Outer&page=2"],
  ]) {
    assert.equal(getPageUrl(pathname, 1, query), first);
    assert.equal(getPageUrl(pathname, 2, query), second);
    assert.equal(getPageLinks(pathname, { current: 1, total: 2 }, query).nextHref, second);
    assert.equal(getPageLinks(pathname, { current: 2, total: 2 }, query).previousHref, first);
  }
});

test("記号や日本語を含むタグ・検索語をページ移動・言語切り替え後も維持する", () => {
  const value = "冬物 & A+B#1";
  for (const [path, query, parse, expected] of [
    ["/products", { tag: value }, readProductParams, { tag: value, page: 10 }],
    ["/search", { q: value }, readSearchParams, { term: value, page: 10 }],
  ]) {
    const href = getPageUrl(path, 10, query);
    const url = new URL(getLocalizedHref(href, "en"), "https://example.com");
    assert.equal(url.pathname, `/en${path}`);
    assert.deepEqual(parse(Object.fromEntries(url.searchParams)), expected);
    assert.equal(getLocalizedHref(url.pathname + url.search, "ja"), href);
  }
});

test("ページ番号は省略時に1とし、不正な値と複数指定は拒否する", () => {
  assert.equal(readPageNumber(undefined), 1);
  assert.equal(readPageNumber("2"), 2);
  for (const page of ["", "0", "01", "-1", "2.5", "1e2", " 2", "9007199254740992", ["1", "2"]]) {
    assert.equal(readPageNumber(page), null);
    assert.equal(readProductParams({ page }), null);
    assert.equal(readSearchParams({ q: "Outer", page }), null);
  }
});

test("0件でも先頭ページだけは表示し、総ページ数を超える指定は拒否する", () => {
  assert.deepEqual(getPagination(1, 0, 8), { current: 1, total: 1 });
  assert.equal(getPagination(2, 0, 8), null);
  assert.equal(getPagination(2, 8, 8), null);
  assert.deepEqual(getPagination(2, 9, 8), { current: 2, total: 2 });
  assert.deepEqual(getPagination(32, 251, 8), { current: 32, total: 32 });
  assert.deepEqual(getPagination(334, 1000, 3), { current: 334, total: 334 });
  assert.equal(getPagination(335, 1000, 3), null);
});

test("前後リンクは存在するページにだけ生成する", () => {
  const path = "/collections/outer";
  const single = getPageLinks(path, { current: 1, total: 1 });
  assert.equal(single.previousHref, undefined);
  assert.equal(single.nextHref, undefined);
  assert.equal(getPageLinks(path, { current: 1, total: 10 }).previousHref, undefined);
  assert.equal(getPageLinks(path, { current: 10, total: 10 }).nextHref, undefined);
  assert.deepEqual(getPageLinks("/search", { current: 3, total: 10 }, { q: "Outer" }), {
    page: { current: 3, total: 10 },
    previousHref: "/search?q=Outer&page=2",
    nextHref: "/search?q=Outer&page=4",
  });
});

test("旧カーソルだけを指定したURLはタグ・検索語を保って先頭ページを表示する", () => {
  assert.deepEqual(readProductParams({}), { tag: undefined, page: 1 });
  assert.deepEqual(readProductParams({ tag: "Outer", after: "a" }), { tag: "Outer", page: 1 });
  assert.deepEqual(readSearchParams({ q: " Outer ", before: "b" }), { term: "Outer", page: 1 });
});

test("検索語が空なら1ページ目だけを受け付け、長い検索語は100文字まで使う", () => {
  assert.deepEqual(readSearchParams({}), { term: "", page: 1 });
  assert.equal(readSearchParams({ q: " ", page: "2" }), null);
  assert.deepEqual(readSearchParams({ q: "a".repeat(101), page: "2" }), { term: "a".repeat(100), page: 2 });
});
