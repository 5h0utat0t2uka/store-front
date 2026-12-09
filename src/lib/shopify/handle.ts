import { notFound } from "next/navigation";
import { STORE_ENABLED } from "@/constants";

// Cache Components で空配列を返せない場合に使う静的生成用のハンドル。
const PLACEHOLDER_HANDLE = "__placeholder__";

export async function getStoreStaticParams(loadHandles: () => Promise<readonly { handle: string }[]>) {
  const items = STORE_ENABLED ? await loadHandles() : [];
  if (items.length === 0) return [{ handle: PLACEHOLDER_HANDLE }];
  return items.map(({ handle }) => ({ handle }));
}

// Shopify のハンドルの上限。
const MAX_HANDLE_LENGTH = 255;
// ハンドルに含まれない空白・制御文字・パスの区切り文字。
const INVALID_HANDLE_CHARACTERS = /[\s/\\\p{Cc}]/u;

// URL のパラメーターは % エンコードされたまま渡されるため、復号してから検証する。
// 不正な値は Shopify に問い合わせず、キャッシュにも残さない。
export async function getStoreHandleOrNotFound(params: Promise<{ handle: string }>): Promise<string> {
  if (!STORE_ENABLED) notFound();

  const { handle: encodedHandle } = await params;
  let handle: string;
  try {
    handle = decodeURIComponent(encodedHandle);
  } catch {
    notFound();
  }
  if (!handle || handle === PLACEHOLDER_HANDLE) notFound();
  if (handle.length > MAX_HANDLE_LENGTH || INVALID_HANDLE_CHARACTERS.test(handle)) notFound();
  return handle;
}
