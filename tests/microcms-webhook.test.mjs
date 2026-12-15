import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { getWebhookCacheTag } from "../src/lib/microcms/cache.ts";

const service = "example";
const secret = "test-only";
const payload = { service, api: "carousel", type: "edit", id: "winter" };

function sign(body) {
  return createHmac("sha256", secret).update(body).digest("hex");
}

function receive(body, signature = sign(body)) {
  const request = new Request("https://example.com/api/revalidate", {
    method: "POST",
    headers: signature ? { "x-microcms-signature": signature } : {},
    body,
  });
  return getWebhookCacheTag(request, service, secret);
}

test("署名済みの通知では対象APIのタグだけを選び、本文や指定された任意のタグを使わない", async () => {
  const body = JSON.stringify({ ...payload, contents: { new: { title: "冬の新作" } }, tag: "other" }, null, 2);
  assert.equal(await receive(body), "microcms:carousel");
  const deleted = { ...payload, api: "information", type: "delete", contents: { new: null } };
  assert.equal(await receive(JSON.stringify(deleted)), "microcms:information");
});

test("署名の欠落・不正な形式・別の鍵・署名後の本文変更を拒否する", async () => {
  const body = JSON.stringify(payload);
  const wrongKey = createHmac("sha256", "wrong").update(body).digest("hex");
  for (const signature of ["", "abc", "z".repeat(64), sign(body) + "00", wrongKey]) {
    assert.equal((await receive(body, signature)).status, 401);
  }
  assert.equal((await receive(body + "\n", sign(body))).status, 401);
  assert.equal((await receive("invalid", sign(body))).status, 401);
});

test("署名が正しくても不正なJSONや必須項目の欠落、別サービス、対象外のAPIを拒否する", async () => {
  for (const body of ["invalid", "null", "{}", JSON.stringify({ api: "carousel" }), JSON.stringify({ service })]) {
    assert.equal((await receive(body)).status, 400);
  }
  assert.equal((await receive(JSON.stringify({ ...payload, service: "other" }))).status, 403);
  for (const api of ["unknown", "constructor", "__proto__", ["carousel"]]) {
    assert.equal((await receive(JSON.stringify({ ...payload, api }))).status, 403);
  }
});
