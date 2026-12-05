"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// Palette order matches uColors in the fragment shader.
const defaultColors = {
  topLeft: "#d44085",
  topRight: "#8c264f",
  middleLeft: "#b0336e",
  middleRight: "#4d1226",
  lowerLeft: "#2e2e75",
  lowerRight: "#7a3d70",
  bottomLeft: "#665791",
  bottomRight: "#57548a",
} as const;

export type FlutedGlassColors = Partial<Record<keyof typeof defaultColors, string>>;

function normalizeHex(value: string | undefined, fallback: string) {
  if (!value || !/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value)) return fallback;
  const hex = value.toLowerCase();
  return hex.length === 4 ? "#" + hex.slice(1).replace(/./g, "$&$&") : hex;
}

export type FlutedGlassBackgroundProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** false freezes the background. Reduced-motion preferences always take priority. */
  animated?: boolean;
  /** Playback multiplier: 0 pauses, 0.5 is half speed, and 1 is the default. */
  speed?: number;
  /** Each gradient stop accepts #RGB or #RRGGBB. Omitted stops keep their colors. */
  colors?: FlutedGlassColors;
  /** Groove width in CSS pixels (at least 1). Omit for responsive sizing. */
  stripeWidth?: number;
};

const defaultFallback = [
  "repeating-linear-gradient(90deg, #ffffff08 0, transparent 3px, transparent calc(100% - 3px), #12081c24 100%)",
  "radial-gradient(ellipse at 9% 60%, #302e77 0%, transparent 47%)",
  "radial-gradient(ellipse at 100% 27%, #511329 0%, transparent 59%)",
  "linear-gradient(165deg, #d34186 2%, #b73372 32%, #74518d 72%, #605c96 100%)",
].join(", ");

const colorKeys = Object.keys(defaultColors) as (keyof typeof defaultColors)[];
const defaultPalette = Object.values(defaultColors).join(" ");

function fallbackGradient(palette: string) {
  if (palette === defaultPalette) return defaultFallback;
  const [tl, tr, ml, mr, ll, lr, bl, br] = palette.split(" ");
  return [
    "linear-gradient(90deg, #ffffff08, transparent 12%, transparent 88%, #12081c24)",
    `radial-gradient(ellipse at 100% 0%, ${tr}, transparent 53%)`,
    `radial-gradient(ellipse at 100% 30%, ${mr}, transparent 52%)`,
    `radial-gradient(ellipse at 100% 67%, ${lr}, transparent 52%)`,
    `radial-gradient(ellipse at 100% 100%, ${br}, transparent 52%)`,
    `linear-gradient(180deg, ${tl}, ${ml} 27%, ${ll} 65%, ${bl})`,
  ].join(", ");
}

function rgbUniforms(palette: string) {
  return new Float32Array(
    palette
      .split(" ")
      .flatMap((hex) => [
        parseInt(hex.slice(1, 3), 16) / 255,
        parseInt(hex.slice(3, 5), 16) / 255,
        parseInt(hex.slice(5, 7), 16) / 255,
      ]),
  );
}

const vertexShader = `#version 300 es
void main() {
  // One oversized triangle covers the drawing buffer.
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 uBufferSize;
uniform vec2 uCssSize;
uniform float uTime;
uniform float uStripeWidth;
uniform vec3 uColors[8];
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uBufferSize;
  uv.y = 1.0 - uv.y;
  vec2 px = uv * uCssSize;

  // Groove spacing is in CSS pixels and stays stable at different render scales.
  float width = uStripeWidth;
  float phase = fract(px.x / width + 0.86);
  float x = uv.x + (phase - 0.5) * 1.75 * width / uCssSize.x;
  float t = uTime * 0.17;
  x += 0.065 * (sin(t + uv.y * 3.1) - sin(uv.y * 3.1));
  float y = uv.y + 0.050 * (sin(0.8 * t + x * 4.0) - sin(x * 4.0));

  // The indigo band arrives higher on the left. A pocket of dark wine sits
  // above it on the right, where refraction produces the strongest seams.
  float across = smoothstep(0.16, 1.04, x);
  vec3 top = mix(uColors[0], uColors[1], across);
  vec3 middle = mix(uColors[2], uColors[3], across);
  vec3 indigo = mix(uColors[4], uColors[5], across);
  vec3 lavender = mix(uColors[6], uColors[7], across);

  vec3 color = mix(top, middle, smoothstep(-0.05, 0.26, y));
  color = mix(color, indigo, smoothstep(0.25 + across * 0.16, 0.62 + across * 0.13, y));
  color = mix(color, lavender, smoothstep(0.65 + across * 0.08, 0.98, y));

  float lip = exp(-phase * width * 0.85);
  float edge = exp(-(1.0 - phase) * width * 0.52);
  color *= 1.0 + 0.038 * (0.5 - phase) + 0.031 * lip - 0.075 * edge;

  // Anchor the fine grain to the glass so it doesn't flicker during animation.
  float grain = hash(floor(px * 1.15)) - 0.5;
  color += 0.035 * grain + 0.012 * (hash(floor(px * 0.48)) - 0.5);
  outColor = vec4(color, 1.0);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.warn("FlutedGlassBackground shader:", gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function createProgram(gl: WebGL2RenderingContext) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
  const program = gl.createProgram();
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  if (vertex) gl.deleteShader(vertex);
  if (fragment) gl.deleteShader(fragment);
  if (program && gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (program) gl.deleteProgram(program);
  return null;
}

function mountBackground(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!context) return;
  const gl = context;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 1000 / 30;
  let program: WebGLProgram | null = null;
  let bufferSize: WebGLUniformLocation | null = null;
  let cssSize: WebGLUniformLocation | null = null;
  let time: WebGLUniformLocation | null = null;
  let stripeLocation: WebGLUniformLocation | null = null;
  let colorsLocation: WebGLUniformLocation | null = null;
  let playbackRate = 0;
  let stripeWidth = 0;
  let palette = defaultPalette;
  let colors = rgbUniforms(palette);
  let width = canvas.clientWidth;
  let height = canvas.clientHeight;
  let visible = false;
  let frame = 0;
  let lastTick = 0;
  let nextDraw = 0;
  let elapsed = 0;

  function setResolution() {
    // 1x CSS resolution, capped at two megapixels on large displays.
    const scale = Math.min(1, Math.sqrt(2_000_000 / (width * height)));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(bufferSize, w, h);
    gl.uniform2f(cssSize, width, height);
  }

  function draw() {
    gl.uniform1f(time, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function tick(now: number) {
    if (now >= nextDraw) {
      elapsed += ((now - lastTick) / 1000) * playbackRate;
      lastTick = now;
      nextDraw += (Math.floor((now - nextDraw) / interval) + 1) * interval;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!program || !visible || document.hidden || width <= 0 || height <= 0) return;
    setResolution();
    gl.uniform1f(stripeLocation, stripeWidth || Math.min(76, Math.max(32, width / 11)));
    gl.uniform3fv(colorsLocation, colors);
    draw();
    canvas.style.visibility = "visible";
    if (playbackRate > 0 && !motion.matches) {
      lastTick = performance.now();
      nextDraw = lastTick + interval;
      frame = requestAnimationFrame(tick);
    }
  }

  function initialize() {
    program = createProgram(gl);
    if (!program) return;
    gl.useProgram(program);
    bufferSize = gl.getUniformLocation(program, "uBufferSize");
    cssSize = gl.getUniformLocation(program, "uCssSize");
    time = gl.getUniformLocation(program, "uTime");
    stripeLocation = gl.getUniformLocation(program, "uStripeWidth");
    colorsLocation = gl.getUniformLocation(program, "uColors[0]");
    sync();
  }

  function contextLost(event: Event) {
    event.preventDefault();
    program = null;
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.style.visibility = "hidden";
  }

  const resize = new ResizeObserver(([entry]) => {
    if (!entry) return;
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    sync();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    sync();
  });

  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", initialize);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  resize.observe(canvas);
  intersection.observe(canvas);
  initialize();

  function dispose() {
    cancelAnimationFrame(frame);
    frame = 0;
    resize.disconnect();
    intersection.disconnect();
    motion.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", initialize);
    gl.useProgram(null);
    if (program) gl.deleteProgram(program);
    canvas.style.visibility = "hidden";
  }

  function update(nextPalette: string, nextWidth: number, nextRate: number) {
    if (nextPalette !== palette) {
      palette = nextPalette;
      colors = rgbUniforms(palette);
    }
    stripeWidth = nextWidth;
    if (frame) {
      // Finish the interval at the old rate before applying a live speed change.
      elapsed += ((performance.now() - lastTick) / 1000) * playbackRate;
    }
    playbackRate = nextRate;
    sync();
  }

  return { update, dispose };
}

export function FlutedGlassBackground({
  children,
  className,
  style,
  animated = true,
  speed = 1,
  colors,
  stripeWidth,
}: FlutedGlassBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  const renderer = useRef<ReturnType<typeof mountBackground>>(undefined);
  const palette = colorKeys.map((key) => normalizeHex(colors?.[key], defaultColors[key])).join(" ");
  const width = stripeWidth !== undefined && Number.isFinite(stripeWidth) && stripeWidth >= 1 ? stripeWidth : 0;
  // const width = Number(ref?.current?.clientWidth) / 60;
  const rate = animated ? (Number.isFinite(speed) ? Math.max(0, speed) : 1) : 0;
  const stripeSize = width ? `${width}px` : "clamp(32px, 9.09%, 76px)";

  useEffect(() => {
    if (!ref.current) return;
    renderer.current = mountBackground(ref.current);
    return () => {
      renderer.current?.dispose();
      renderer.current = undefined;
    };
  }, []);

  useEffect(() => {
    renderer.current?.update(palette, width, rate);
  }, [palette, width, rate]);

  return (
    <div className={className} style={{ position: "relative", isolation: "isolate", ...style }}>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          overflow: "hidden",
          borderRadius: "inherit",
          backgroundColor: defaultColors.middleRight,
          backgroundImage: fallbackGradient(palette),
          backgroundSize: `${stripeSize} 100%, cover, cover, cover, cover, cover`,
        }}
      >
        <canvas
          ref={ref}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            visibility: "hidden",
          }}
        />
      </div>
      {children}
    </div>
  );
}
