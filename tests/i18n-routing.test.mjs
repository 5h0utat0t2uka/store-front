import assert from "node:assert/strict";
import test from "node:test";
import { isLocale } from "../src/i18n/config.ts";
import { getLocaleFromPathname, getLocalizedHref, getPageRoute } from "../src/i18n/routing.ts";

test("対応する言語コードだけを受け付ける", () => {
  assert.equal(isLocale("ja"), true);
  assert.equal(isLocale("en"), true);
  for (const value of ["", "EN", "en-US", "fr", null, undefined]) {
    assert.equal(isLocale(value), false);
  }
});

test("日本語ページだけを内部で書き換え、明示された /ja は公開URLへ戻す", () => {
  for (const path of ["/", "/about", "/english", "/features", "/products/a.b", "/collections/%E4%BE%8B"]) {
    const suffix = path === "/" ? "" : path;
    assert.deepEqual(getPageRoute(path), { type: "rewrite", pathname: `/ja${suffix}` });
    assert.deepEqual(getPageRoute(`/ja${suffix}`), { type: "redirect", status: 308, pathname: path });
    assert.equal(getPageRoute(`/en${suffix}`), null);
  }
});

test("保存した言語と異なるページだけを、対応する公開URLに一時転送する", () => {
  for (const path of ["/", "/about", "/cart", "/contact", "/products/a.b", "/policies/privacy-policy"]) {
    const english = getLocalizedHref(path, "en");
    assert.deepEqual(getPageRoute(path, "en"), { type: "redirect", status: 307, pathname: english });
    assert.deepEqual(getPageRoute(english, "ja"), { type: "redirect", status: 307, pathname: path });
    assert.equal(getPageRoute(english, "en"), null);
    assert.deepEqual(getPageRoute(path, "ja"), getPageRoute(path));
    assert.deepEqual(getPageRoute(path, "invalid"), getPageRoute(path));
  }
  assert.deepEqual(getPageRoute("/ja/about", "en"), { type: "redirect", status: 307, pathname: "/en/about" });
  assert.deepEqual(getPageRoute("/ja/about", "ja"), getPageRoute("/ja/about"));
  assert.equal(getPageRoute("/en//example.com", "ja"), null);
});

test("API・計測・Next.js内部パス・静的ファイルには言語を付けない", () => {
  for (const path of [
    "/api/cart",
    "/api/search-suggestions",
    "/__shopify/api/collect",
    "/_next/static/chunk.js",
    "/.well-known/security.txt",
    "/robots.txt",
    "/favicon.ico",
    "/fonts/gen-interface-jp/OFL.txt",
    "/feature/f1.webp",
  ]) {
    assert.equal(getPageRoute(path), null);
    assert.equal(getPageRoute(path, "en"), null);
    assert.equal(getPageRoute(`/en${path}`, "ja"), null);
  }
});

test("先頭の言語コードを判定し、指定がなければ日本語を返す", () => {
  for (const path of ["/", "/about", "/ja/about", "/english", "/products/en", "/about?next=/en"]) {
    assert.equal(getLocaleFromPathname(path), "ja");
  }
  for (const path of ["/en", "/en/", "/en/about", "/en?q=test", "/en#top"]) {
    assert.equal(getLocaleFromPathname(path), "en");
  }
});

test("トップページの公開URLは日本語が /、英語が /en になる", () => {
  for (const path of ["/", "/ja", "/ja/", "/en", "/en/"]) {
    assert.equal(getLocalizedHref(path, "ja"), "/");
    assert.equal(getLocalizedHref(path, "en"), "/en");
  }
  assert.equal(getLocalizedHref("/en?from=menu#top", "ja"), "/?from=menu#top");
  assert.equal(getLocalizedHref("/#top", "en"), "/en#top");
});

test("言語を切り替えてもパス・検索条件・アンカーを維持し、言語を重複させない", () => {
  for (const path of ["/products/en", "/english", "/search?q=A+B&q=%2F%23&after=a%3D#results", "/about#topic?1"]) {
    const english = `/en${path}`;
    assert.equal(getLocalizedHref(path, "en"), english);
    assert.equal(getLocalizedHref(english, "en"), english);
    assert.equal(getLocalizedHref(english, "ja"), path);
    assert.equal(getLocalizedHref(`/ja${path}`, "ja"), path);
  }
});

test("外部リンクやページ内リンクは変換せず、言語を外して外部リンクを作らない", () => {
  for (const href of ["https://example.com/en", "//example.com", "mailto:info@example.com", "#top", "?q=en"]) {
    assert.equal(getLocalizedHref(href, "en"), href);
  }
  for (const href of ["/en//example.com", "/en/\\example.com", "/en/\t/example.com"]) {
    assert.equal(getLocalizedHref(href, "ja"), href);
  }
});
