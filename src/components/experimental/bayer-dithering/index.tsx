"use client";

import { useEffect, useEffectEvent, useRef, type CSSProperties, type ReactNode } from "react";
import { createRenderer, type Shape } from "./renderer";
import styles from "./index.module.css";

type Palette = {
  /** CSS の背景色。transparent や半透明の色も指定できる。 */
  background: string;
  /** ドットと波紋の色（#rgb / #rrggbb / #rrggbbaa）。 */
  accent: string;
};

export type Props = {
  /** 未指定なら Squares。circle で Circles に切り替える。 */
  shape?: Shape;
  /** 未指定なら OS の配色設定に追従する。 */
  theme?: "light" | "dark";
  palettes?: { light: Palette; dark: Palette };
  children?: ReactNode;
  className?: string;
};

const defaultPalettes = {
  square: { background: "#0d0d0d", accent: "#ff6d00" },
  circle: { background: "#001d1d", accent: "#55ffa7" },
} satisfies Record<Shape, Palette>;

export function BayerDithering({ children, className, shape = "square", theme, palettes }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refreshRef = useRef<(() => void) | null>(null);
  const defaultPalette = defaultPalettes[shape];
  const { light, dark } = palettes ?? { light: defaultPalette, dark: defaultPalette };
  const getAppearance = useEffectEvent((prefersDark: boolean) => ({
    shape,
    accent: (theme ?? (prefersDark ? "dark" : "light")) === "dark" ? dark.accent : light.accent,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.parentElement;
    if (!canvas || !root) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
    let renderer: ReturnType<typeof createRenderer> | undefined;
    let visible = false;
    let frame: number | null = null;
    let previousFrame: number | null = null;
    let seconds = 0;
    let lastRipple = -Infinity;

    function draw(now: number) {
      frame = null;
      if (!renderer) return;
      if (previousFrame !== null) seconds += (now - previousFrame) / 1000;
      renderer.draw(seconds);
      if (motion.matches) {
        previousFrame = null;
        return;
      }
      previousFrame = now;
      frame = requestAnimationFrame(draw);
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      previousFrame = null;
      lastRipple = -Infinity;
    }

    const sync = () => {
      if (!visible || document.hidden) {
        stop();
        return;
      }
      if (renderer === undefined) renderer = createRenderer(canvas);
      if (!renderer) return;
      const appearance = getAppearance(prefersDark.matches);
      renderer.setAccent(appearance.accent);
      renderer.resize(appearance.shape);
      if (frame === null) frame = requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      if (!renderer || !visible || document.hidden || motion.matches || !event.isPrimary) return;
      // Keep taps immediate and leave room for earlier waves to expand during a hover.
      if (event.type === "pointermove" && (event.pointerType === "touch" || seconds - lastRipple < 0.1)) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      renderer.ripple(x, y, seconds);
      lastRipple = seconds;
    };
    const resetPointer = () => {
      lastRipple = -Infinity;
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      renderer = null;
    };
    const onContextRestored = () => {
      renderer = undefined;
      sync();
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(sync);
    intersection.observe(root);
    resize.observe(canvas);
    const events = new AbortController();
    const options = { signal: events.signal };
    refreshRef.current = sync;
    document.addEventListener("visibilitychange", sync, options);
    motion.addEventListener("change", sync, options);
    prefersDark.addEventListener("change", sync, options);
    canvas.addEventListener("webglcontextlost", onContextLost, options);
    canvas.addEventListener("webglcontextrestored", onContextRestored, options);
    root.addEventListener("pointerdown", onPointer, options);
    root.addEventListener("pointermove", onPointer, options);
    root.addEventListener("pointerleave", resetPointer, options);
    root.addEventListener("pointercancel", resetPointer, options);
    return () => {
      refreshRef.current = null;
      stop();
      events.abort();
      resize.disconnect();
      intersection.disconnect();
      renderer?.dispose();
    };
  }, []);

  useEffect(() => {
    refreshRef.current?.();
  }, [shape, theme, light.accent, dark.accent]);

  const style = {
    colorScheme: theme ?? "light dark",
    "--bayer-text": palettes ? "CanvasText" : "white",
    "--bayer-bg-light": light.background,
    "--bayer-bg-dark": dark.background,
  } as CSSProperties;

  return (
    <div className={className ? `${styles.root} ${className}` : styles.root} style={style}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
