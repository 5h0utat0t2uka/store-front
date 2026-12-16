"use client";

import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

// サーバーでの描画とハイドレーション中は false、ハイドレーションが済むと true になる。
export function useHydrated() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
