"use client";
import type { ComponentPropsWithRef } from "react";
import { cx } from "@/utils/class";
import styles from "./light-dismiss.module.css";

type Props = Omit<ComponentPropsWithRef<"dialog">, "closedby">;

export function LightDismissDialog({ className, ...props }: Props) {
  return <dialog {...props} className={cx(styles.dialog, className)} closedby="any" />;
}

/* closedby="any" の動作確認のため、未対応ブラウザ向けのフォールバックを一時停止。
import { type PointerEvent, useRef } from "react";

// ::backdrop のイベントは dialog に届くため、座標でダイアログ自身の余白や枠線と区別する。
function isOnBackdrop({ target, currentTarget, clientX, clientY }: PointerEvent<HTMLDialogElement>) {
  if (target !== currentTarget) return false;
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
  return clientX < left || clientX > right || clientY < top || clientY > bottom;
}

export function LightDismissDialog({ className, onPointerDown, onPointerUp, onPointerCancel, ...props }: Props) {
  const backdropPointerId = useRef<number | null>(null);

  return (
    <dialog
      {...props}
      className={cx(styles.dialog, className)}
      closedby="any"
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if ("closedBy" in event.currentTarget || !event.isPrimary) return;
        backdropPointerId.current = event.button === 0 && isOnBackdrop(event) ? event.pointerId : null;
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        if (backdropPointerId.current !== event.pointerId) return;
        backdropPointerId.current = null;
        if (event.button === 0 && isOnBackdrop(event)) event.currentTarget.requestClose();
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        if (backdropPointerId.current === event.pointerId) backdropPointerId.current = null;
      }}
    />
  );
}
*/
