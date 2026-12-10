import { notFound } from "next/navigation";

// 未定義のURLでも言語別レイアウト内の not-found.tsx を表示する。
export default function MissingPage() {
  notFound();
}
