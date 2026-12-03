"use client";

import { Children, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cx } from "@/utils/class";
import styles from "./track.module.css";

function centerX(element: Element) {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
}

type CarouselTrackProps = {
  children: ReactNode;
  className?: string;
  markersClassName?: string;
};

export function CarouselTrack({ children, className, markersClassName }: CarouselTrackProps) {
  const trackId = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  const pendingTarget = useRef<number | null>(null);
  const settledIndexRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState("");
  const slideCount = Children.count(children);

  useEffect(() => {
    // CSS の @supports と同じ条件。対応ブラウザーでは位置の監視も不要。
    if (CSS.supports("selector(::scroll-marker)")) return;
    const track = trackRef.current;
    if (!track) return;

    const getCurrentIndex = (trackCenter = centerX(track)) => {
      let index = 0;
      let distance = Number.POSITIVE_INFINITY;
      for (let slideIndex = 0; slideIndex < track.children.length; slideIndex++) {
        const offset = Math.abs(centerX(track.children[slideIndex]) - trackCenter);
        if (offset < distance) {
          index = slideIndex;
          distance = offset;
        }
      }
      return index;
    };

    const syncPosition = () => {
      const index = getCurrentIndex();
      settledIndexRef.current = index;
      setCurrentIndex(index);
    };
    syncPosition();

    const settle = () => {
      const target = pendingTarget.current === null ? null : track.children.item(pendingTarget.current);
      const trackCenter = centerX(track);
      // 連続クリックで新しい移動が始まった直後の、古い scrollend は採用しない。
      if (target && Math.abs(centerX(target) - trackCenter) > 1) return;
      pendingTarget.current = null;
      const index = getCurrentIndex(trackCenter);
      setCurrentIndex(index);
      // 初期表示は読み上げず、移動が完了したときだけ通知する。
      if (index !== settledIndexRef.current) {
        settledIndexRef.current = index;
        setStatus(`スライド ${index + 1} / ${slideCount}`);
      }
    };

    const onScroll = () => {
      if (pendingTarget.current === null && frameRef.current === null) {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null;
          if (pendingTarget.current === null) setCurrentIndex(getCurrentIndex());
        });
      }
    };
    const interrupt = () => {
      pendingTarget.current = null;
    };

    const observer = new ResizeObserver(() => {
      // リサイズ後は移動予定よりも、実際に表示されている位置を優先する。
      pendingTarget.current = null;
      syncPosition();
    });
    observer.observe(track);
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", settle);
    track.addEventListener("pointerdown", interrupt, { passive: true });
    track.addEventListener("wheel", interrupt, { passive: true });
    track.addEventListener("keydown", interrupt);

    return () => {
      observer.disconnect();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", settle);
      track.removeEventListener("pointerdown", interrupt);
      track.removeEventListener("wheel", interrupt);
      track.removeEventListener("keydown", interrupt);
      pendingTarget.current = null;
    };
  }, [slideCount]);

  const showSlide = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children[index];
    if (!track || !slide) return;
    const offset = centerX(slide) - centerX(track);
    setCurrentIndex(index);
    pendingTarget.current = Math.abs(offset) > 1 ? index : null;
    // ページ全体を動かさず、トラックだけを移動する。
    // auto は既存 CSS の scroll-behavior と prefers-reduced-motion に従う。
    track.scrollBy({ left: offset, behavior: "auto" });
  };

  return (
    <>
      {/* list-style: none による Safari のリスト認識の喪失を防ぐ。 */}
      <ul ref={trackRef} id={trackId} className={cx(styles.list, className)} role="list">
        {children}
      </ul>
      <div className={cx(styles.markers, markersClassName)} role="group" aria-label="表示するスライドを選択">
        {Children.map(children, (_, index) => (
          <button
            className={styles.marker}
            type="button"
            aria-label={`スライド ${index + 1} / ${slideCount} を表示`}
            aria-controls={trackId}
            aria-current={currentIndex === index ? "true" : undefined}
            onClick={() => showSlide(index)}
          />
        ))}
        <p className={styles.status} role="status" aria-atomic="true">
          {status}
        </p>
      </div>
    </>
  );
}
