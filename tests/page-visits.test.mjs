import assert from "node:assert/strict";
import test from "node:test";
import { createPageVisits } from "../src/components/cookie/page-visits.ts";

test("商品A → 商品B → 戻る → 進むは、同じURLを再訪しても別の閲覧になる", () => {
  const visits = createPageVisits();
  const snapshots = [];
  const unsubscribe = visits.subscribe(() => snapshots.push(visits.getSnapshot()));

  for (const product of ["a", "b", "a", "b"]) {
    const url = `/products/${product}`;
    const key = `product:${product}`;
    assert.equal(visits.setUrl(url), true);
    const visit = visits.getSnapshot();
    assert.equal(visits.markViewed(visit, url, key), true);
    assert.equal(visits.setUrl(url), false);
    assert.equal(visits.markViewed(visit, url, key), false);
  }

  assert.equal(snapshots.length, 4);
  assert.equal(new Set(snapshots).size, 4);
  unsubscribe();
  visits.setUrl("/cart");
  assert.equal(snapshots.length, 4);
});

test("検索語だけの遷移と履歴復元で、前の画面の遅れた通知を採用しない", () => {
  const visits = createPageVisits();
  const a = "/search?q=a";
  const b = "/search?q=b";
  visits.setUrl(a);
  const first = visits.getSnapshot();
  assert.equal(visits.markViewed(first, b, "search:a"), false);
  visits.setUrl(b);
  assert.equal(visits.markViewed(first, b, "search:a"), false);
  assert.equal(visits.markViewed(visits.getSnapshot(), b, "search:b"), true);
  visits.setUrl(a);
  assert.equal(visits.markViewed(first, a, "search:a"), false);
  assert.equal(visits.markViewed(visits.getSnapshot(), a, "search:a"), true);
});

test("分析同意の撤回でカートの閲覧を終了し、同じページでの再同意は新しい閲覧になる", () => {
  const visits = createPageVisits();
  const url = "/cart";
  assert.equal(visits.markViewed(visits.getSnapshot(), url, "cart_viewed"), false);
  visits.setUrl(url);
  const first = visits.getSnapshot();
  assert.equal(visits.markViewed(first, url, "cart_viewed"), true);
  assert.equal(visits.markViewed(first, url, "cart_viewed"), false);
  visits.setUrl(null);
  assert.equal(visits.getSnapshot(), null);
  assert.equal(visits.markViewed(first, url, "cart_viewed"), false);
  visits.setUrl(url);
  assert.equal(visits.markViewed(visits.getSnapshot(), url, "cart_viewed"), true);
});
