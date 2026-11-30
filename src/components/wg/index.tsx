"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import styles from "./index.module.css";

type Palette = {
  /** CSS の背景色。transparent や半透明の色も指定できる。 */
  background: string;
  /** 煙の色（#rgb / #rrggbb） */
  accent: string;
};

export type FluidSmokeProps = {
  /** 未指定なら OS の設定（prefers-color-scheme）に追従 */
  theme?: "light" | "dark";
  /** ライト・ダークテーマごとの背景色と煙の色 */
  palettes?: { light: Palette; dark: Palette };
  /** 渦の強さ */
  curl?: number;
  /** 煙の太さ */
  radius?: number;
  /** カーソルの動きが流れを押し出す力 */
  force?: number;
  /** 煙が消える速さ（大きいほど早く消える） */
  fade?: number;
  /** 流れが止まる速さ（大きいほど早く止まる） */
  velocityFade?: number;
  /** 流れの計算解像度（低いほど軽い） */
  simResolution?: number;
  /** 煙の描画解像度（低いほど軽い） */
  dyeResolution?: number;
  /** 一時停止 */
  paused?: boolean;
  className?: string;
  /** 背景の上に表示する内容 */
  children?: ReactNode;
};

type Resolved = {
  theme: "light" | "dark" | undefined;
  accents: { light: Float32Array; dark: Float32Array };
  curl: number;
  radius: number;
  force: number;
  fade: number;
  velocityFade: number;
  simResolution: number;
  dyeResolution: number;
  paused: boolean;
};

const DEFAULT_PALETTES = {
  light: { background: "#fcfcfc", accent: "#5b84e8" },
  dark: { background: "#191919", accent: "#4f7cff" },
} as const satisfies { light: Palette; dark: Palette };

/** 圧力の計算の反復回数（多いほど正確だが重い） */
const PRESSURE_ITERATIONS = 20;

// ---------- シェーダー ----------

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
uniform vec2 uTexelSize;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexelSize.x, 0.0);
  vR = vUv + vec2(uTexelSize.x, 0.0);
  vT = vUv + vec2(0.0, uTexelSize.y);
  vB = vUv - vec2(0.0, uTexelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 outColor;
`;

/** 点の周りにガウス分布で値を足す（カーソルの入力） */
const SPLAT_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 base = texture(uTarget, vUv).xyz;
  outColor = vec4(base + exp(-dot(p, p) / uRadius) * uValue, 1.0);
}
`;

/** 速度場に沿って値を運び、減衰させる（移流） */
const ADVECTION_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uSimTexel;
uniform float uDt;
uniform float uDissipation;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uSimTexel;
  outColor = texture(uSource, coord) * exp(-uDissipation * uDt);
}
`;

/** 速度場の発散 */
const DIVERGENCE_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uVelocity;
void main() {
  vec2 c = texture(uVelocity, vUv).xy;
  float l = vL.x < 0.0 ? -c.x : texture(uVelocity, vL).x;
  float r = vR.x > 1.0 ? -c.x : texture(uVelocity, vR).x;
  float t = vT.y > 1.0 ? -c.y : texture(uVelocity, vT).y;
  float b = vB.y < 0.0 ? -c.y : texture(uVelocity, vB).y;
  outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}
`;

/** 速度場の回転（渦度） */
const CURL_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uVelocity;
void main() {
  float l = texture(uVelocity, vL).y;
  float r = texture(uVelocity, vR).y;
  float t = texture(uVelocity, vT).x;
  float b = texture(uVelocity, vB).x;
  outColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}
`;

/** 渦を強める力を加える（渦度の閉じ込め） */
const VORTICITY_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlStrength;
uniform float uDt;
void main() {
  float l = texture(uCurl, vL).x;
  float r = texture(uCurl, vR).x;
  float t = texture(uCurl, vT).x;
  float b = texture(uCurl, vB).x;
  float c = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * c;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
  outColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}
`;

/** 圧力をヤコビ法で1回更新する */
const PRESSURE_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float l = texture(uPressure, vL).x;
  float r = texture(uPressure, vR).x;
  float t = texture(uPressure, vT).x;
  float b = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((l + r + t + b - divergence) * 0.25, 0.0, 0.0, 1.0);
}
`;

/** 圧力の勾配を引いて、速度場を非圧縮にする */
const GRADIENT_SUBTRACT_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float l = texture(uPressure, vL).x;
  float r = texture(uPressure, vR).x;
  float t = texture(uPressure, vT).x;
  float b = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
  outColor = vec4(velocity, 0.0, 1.0);
}
`;

/** 値に係数をかける（前フレームの圧力を弱めて再利用する） */
const SCALE_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uTexture;
uniform float uValue;
void main() {
  outColor = uValue * texture(uTexture, vUv);
}
`;

/** 煙の濃さを不透明度にし、乗算済みアルファで CSS の背景に重ねる */
const DISPLAY_SHADER = `${FRAGMENT_HEADER}
uniform sampler2D uDye;
uniform vec3 uAccent;
void main() {
  float density = max(texture(uDye, vUv).x, 0.0);
  float amount = 1.0 - exp(-density * 2.0);
  outColor = vec4(uAccent * amount, amount);
}
`;

// ---------- WebGL のヘルパー ----------

type Program = {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
};

type Target = {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
};

type DoubleTarget = { read: Target; write: Target };

function hexToRgb(hex: string) {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? [...value].map((c) => c + c).join("") : value;
  const n = Number.parseInt(full, 16);
  if (full.length !== 6 || Number.isNaN(n)) {
    throw new Error(`FluidSmoke: invalid hex color "${hex}"`);
  }
  return new Float32Array([((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, fragmentSource: string): Program | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  // すべてのプログラムで頂点の属性を 0 番にそろえ、バッファの設定を共有する
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const uniforms: Record<string, WebGLUniformLocation> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    const location = info && gl.getUniformLocation(program, info.name);
    if (info && location) uniforms[info.name] = location;
  }
  return { program, uniforms };
}

function createTarget(gl: WebGL2RenderingContext, width: number, height: number): Target | null {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  if (!texture || !framebuffer) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
    return null;
  }
  gl.viewport(0, 0, width, height);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, framebuffer, width, height };
}

function deleteTarget(gl: WebGL2RenderingContext, target: Target) {
  gl.deleteFramebuffer(target.framebuffer);
  gl.deleteTexture(target.texture);
}

/** 短辺を resolution に合わせ、画面の縦横比に沿った解像度を返す */
function gridSize(resolution: number, width: number, height: number) {
  const aspect = width / height;
  const long = Math.round(resolution * (aspect < 1 ? 1 / aspect : aspect));
  return aspect >= 1 ? { width: long, height: resolution } : { width: resolution, height: long };
}

// ---------- コンポーネント ----------

export function FluidSmoke({
  theme,
  palettes = DEFAULT_PALETTES,
  curl = 4,
  radius = 0.5,
  force = 3000,
  fade = 1,
  velocityFade = 0.2,
  simResolution = 128,
  dyeResolution = 512,
  paused = false,
  className,
  children,
}: FluidSmokeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef<Resolved | null>(null);
  const kickRef = useRef<(() => void) | null>(null);

  const { light, dark } = palettes;

  // props の反映（メインの effect より先に宣言して、初回描画前に値を入れる）
  useEffect(() => {
    propsRef.current = {
      theme,
      accents: { light: hexToRgb(light.accent), dark: hexToRgb(dark.accent) },
      curl,
      radius,
      force,
      fade,
      velocityFade,
      simResolution,
      dyeResolution,
      paused,
    };
    kickRef.current?.();
  }, [theme, light.accent, dark.accent, curl, radius, force, fade, velocityFade, simResolution, dyeResolution, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const inputArea = canvas?.parentElement;
    if (!canvas || !inputArea) return;
    let gl: WebGL2RenderingContext;

    type Resources = {
      programs: Record<
        | "splat"
        | "advection"
        | "divergence"
        | "curl"
        | "vorticity"
        | "pressure"
        | "gradientSubtract"
        | "scale"
        | "display",
        Program
      >;
      buffer: WebGLBuffer;
      targets: {
        velocity: DoubleTarget;
        dye: DoubleTarget;
        pressure: DoubleTarget;
        divergence: Target;
        curl: Target;
      } | null;
      simKey: string;
    };

    const createResources = (): Resources | null => {
      // console.log("Creating WebGL resources");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
        preserveDrawingBuffer: false,
      });
      // 復元後も拡張を有効にし直す。利用できなければ CSS の背景を使う。
      if (
        !context ||
        (!context.getExtension("EXT_color_buffer_half_float") && !context.getExtension("EXT_color_buffer_float"))
      ) {
        return null;
      }
      gl = context;
      const sources = {
        splat: SPLAT_SHADER,
        advection: ADVECTION_SHADER,
        divergence: DIVERGENCE_SHADER,
        curl: CURL_SHADER,
        vorticity: VORTICITY_SHADER,
        pressure: PRESSURE_SHADER,
        gradientSubtract: GRADIENT_SUBTRACT_SHADER,
        scale: SCALE_SHADER,
        display: DISPLAY_SHADER,
      };
      const programs = {} as Resources["programs"];
      for (const [name, source] of Object.entries(sources)) {
        const program = createProgram(gl, source);
        if (!program) return null;
        programs[name as keyof typeof sources] = program;
      }
      // 画面全体を覆う1枚の三角形
      const buffer = gl.createBuffer();
      if (!buffer) return null;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return { programs, buffer, targets: null, simKey: "" };
    };

    const deleteTargets = (r: Resources) => {
      if (!r.targets) return;
      const { velocity, dye, pressure, divergence, curl: curlTarget } = r.targets;
      for (const t of [
        velocity.read,
        velocity.write,
        dye.read,
        dye.write,
        pressure.read,
        pressure.write,
        divergence,
        curlTarget,
      ]) {
        deleteTarget(gl, t);
      }
      r.targets = null;
    };

    /** 画面サイズや解像度の設定が変わったときだけ、計算用のテクスチャを作り直す */
    const ensureTargets = (r: Resources, p: Resolved) => {
      const sim = gridSize(p.simResolution, canvas.width, canvas.height);
      const dye = gridSize(p.dyeResolution, canvas.width, canvas.height);
      const key = `${sim.width}x${sim.height}/${dye.width}x${dye.height}`;
      if (r.targets && r.simKey === key) return true;
      deleteTargets(r);

      const double = (w: number, h: number): DoubleTarget | null => {
        const read = createTarget(gl, w, h);
        const write = createTarget(gl, w, h);
        return read && write ? { read, write } : null;
      };
      const velocity = double(sim.width, sim.height);
      const dyeTarget = double(dye.width, dye.height);
      const pressure = double(sim.width, sim.height);
      const divergence = createTarget(gl, sim.width, sim.height);
      const curlTarget = createTarget(gl, sim.width, sim.height);
      if (!velocity || !dyeTarget || !pressure || !divergence || !curlTarget) return false;

      r.targets = { velocity, dye: dyeTarget, pressure, divergence, curl: curlTarget };
      r.simKey = key;
      return true;
    };

    // undefined は次の表示時に初期化、null は WebGL が利用できない状態。
    let res: Resources | null | undefined;
    let rafId = 0;
    let lastFrame: number | null = null;
    let lastInput = -Infinity;
    let inView = false;
    let accent: Float32Array | null = null;
    // カーソル位置（0〜1、y は上向き）
    const pointer = { id: null as number | null, x: 0, y: 0, prevX: 0, prevY: 0, moved: false };
    const bursts: { x: number; y: number }[] = [];

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

    const isRunning = () =>
      res != null && !reducedMotion.matches && !document.hidden && inView && propsRef.current?.paused === false;

    // ---------- 描画の手順 ----------

    const bindTexture = (unit: number, target: Target) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      return unit;
    };

    const blit = (target: Target | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const swap = (target: DoubleTarget) => {
      const read = target.read;
      target.read = target.write;
      target.write = read;
    };

    const bindProgram = (program: Program, texel?: Target) => {
      gl.useProgram(program.program);
      if (texel && program.uniforms.uTexelSize) {
        gl.uniform2f(program.uniforms.uTexelSize, 1 / texel.width, 1 / texel.height);
      }
      return program.uniforms;
    };

    const splat = (r: Resources, p: Resolved, x: number, y: number, dx: number, dy: number, amount: number) => {
      const t = r.targets!;
      const aspect = canvas.width / canvas.height;
      const u = bindProgram(r.programs.splat);
      gl.uniform1f(u.uAspect!, aspect);
      gl.uniform2f(u.uPoint!, x, y);
      gl.uniform1f(u.uRadius!, (p.radius / 100) * (aspect > 1 ? aspect : 1));

      gl.uniform1i(u.uTarget!, bindTexture(0, t.velocity.read));
      gl.uniform3f(u.uValue!, dx, dy, 0);
      blit(t.velocity.write);
      swap(t.velocity);

      gl.uniform1i(u.uTarget!, bindTexture(0, t.dye.read));
      gl.uniform3f(u.uValue!, amount, 0, 0);
      blit(t.dye.write);
      swap(t.dye);
    };

    const step = (r: Resources, p: Resolved, dt: number) => {
      const t = r.targets!;
      let u: Record<string, WebGLUniformLocation>;

      u = bindProgram(r.programs.curl, t.velocity.read);
      gl.uniform1i(u.uVelocity!, bindTexture(0, t.velocity.read));
      blit(t.curl);

      u = bindProgram(r.programs.vorticity, t.velocity.read);
      gl.uniform1i(u.uVelocity!, bindTexture(0, t.velocity.read));
      gl.uniform1i(u.uCurl!, bindTexture(1, t.curl));
      gl.uniform1f(u.uCurlStrength!, p.curl);
      gl.uniform1f(u.uDt!, dt);
      blit(t.velocity.write);
      swap(t.velocity);

      u = bindProgram(r.programs.divergence, t.velocity.read);
      gl.uniform1i(u.uVelocity!, bindTexture(0, t.velocity.read));
      blit(t.divergence);

      u = bindProgram(r.programs.scale);
      gl.uniform1i(u.uTexture!, bindTexture(0, t.pressure.read));
      gl.uniform1f(u.uValue!, 0.8);
      blit(t.pressure.write);
      swap(t.pressure);

      u = bindProgram(r.programs.pressure, t.pressure.read);
      gl.uniform1i(u.uDivergence!, bindTexture(0, t.divergence));
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(u.uPressure!, bindTexture(1, t.pressure.read));
        blit(t.pressure.write);
        swap(t.pressure);
      }

      u = bindProgram(r.programs.gradientSubtract, t.velocity.read);
      gl.uniform1i(u.uPressure!, bindTexture(0, t.pressure.read));
      gl.uniform1i(u.uVelocity!, bindTexture(1, t.velocity.read));
      blit(t.velocity.write);
      swap(t.velocity);

      u = bindProgram(r.programs.advection);
      gl.uniform2f(u.uSimTexel!, 1 / t.velocity.read.width, 1 / t.velocity.read.height);
      gl.uniform1f(u.uDt!, dt);
      gl.uniform1i(u.uVelocity!, bindTexture(0, t.velocity.read));
      gl.uniform1i(u.uSource!, 0);
      gl.uniform1f(u.uDissipation!, p.velocityFade);
      blit(t.velocity.write);
      swap(t.velocity);

      gl.uniform1i(u.uVelocity!, bindTexture(0, t.velocity.read));
      gl.uniform1i(u.uSource!, bindTexture(1, t.dye.read));
      gl.uniform1f(u.uDissipation!, p.fade);
      blit(t.dye.write);
      swap(t.dye);
    };

    const clearSimulation = (r: Resources) => {
      if (!r.targets) return;
      const { velocity, dye, pressure } = r.targets;
      gl.clearColor(0, 0, 0, 1);
      for (const t of [velocity.read, velocity.write, dye.read, dye.write, pressure.read, pressure.write]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    };

    const display = (r: Resources, accentColor: Float32Array) => {
      const u = bindProgram(r.programs.display);
      gl.uniform1i(u.uDye!, bindTexture(0, r.targets!.dye.read));
      gl.uniform3fv(u.uAccent!, accentColor);
      blit(null);
    };

    // ---------- ループ ----------

    const frame = (now: number) => {
      rafId = 0;
      const p = propsRef.current;
      if (!res || !p || !ensureTargets(res, p)) return;
      const running = isRunning();

      const target = p.accents[p.theme ?? (prefersDark.matches ? "dark" : "light")];
      // 動きの少ない設定では煙を出さない
      if (reducedMotion.matches) clearSimulation(res);

      if (!running) {
        accent = target.slice();
        lastFrame = null;
        display(res, accent);
        return;
      }

      // タブ復帰などで計算が飛ばないよう、1フレームの時間に上限をかける
      const dt = lastFrame === null ? 1 / 60 : Math.min((now - lastFrame) / 1000, 1 / 30);
      lastFrame = now;

      if (!accent) accent = target.slice();
      const colorEase = 1 - Math.exp(-(dt * 1000) / 250);
      for (let i = 0; i < accent.length; i++) {
        accent[i] = accent[i]! + (target[i]! - accent[i]!) * colorEase;
      }

      const aspect = canvas.width / canvas.height;
      if (pointer.moved) {
        let dx = pointer.x - pointer.prevX;
        let dy = pointer.y - pointer.prevY;
        // 縦横比の違いで、横と縦の動きの強さが変わらないようにする
        if (aspect < 1) dx *= aspect;
        if (aspect > 1) dy /= aspect;
        // 速く動かしたときほど濃くするが、上限をかけて画面が埋まらないようにする
        const amount = Math.min(Math.hypot(dx, dy) * 8, 0.2);
        splat(res, p, pointer.x, pointer.y, dx * p.force, dy * p.force, amount);
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;
        pointer.moved = false;
      }
      for (const b of bursts.splice(0)) {
        const angle = Math.random() * Math.PI * 2;
        const strength = p.force * 0.02;
        splat(res, p, b.x, b.y, Math.cos(angle) * strength, Math.sin(angle) * strength, 0.6);
      }

      step(res, p, dt);
      display(res, accent);

      // 最後の入力から煙が消えきるまで動かし、その後はループを止めて GPU を休ませる
      const idleAfter = (Math.log(200) / Math.max(Math.min(p.fade, p.velocityFade * 4), 0.05)) * 1000;
      if (now - lastInput < idleAfter) {
        rafId = requestAnimationFrame(frame);
      } else {
        clearSimulation(res);
        display(res, accent);
        lastFrame = null;
      }
    };

    const kick = () => {
      if (inView && !document.hidden && !rafId && res) rafId = requestAnimationFrame(frame);
    };
    kickRef.current = kick;

    // ---------- 入力 ----------

    // ブラウザ座標を 0〜1 の座標（y は上向き）に変換する
    const toUv = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (rect.bottom - e.clientY) / rect.height;
      return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
    };

    const resetPointer = (e: PointerEvent) => {
      if (pointer.id !== e.pointerId) return;
      pointer.id = null;
      pointer.moved = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isRunning()) return;
      const point = toUv(e);
      // タッチなどでポインターがキャプチャされていると、領域外の座標も届く。
      if (!point) {
        resetPointer(e);
        return;
      }
      const { x, y } = point;
      if (pointer.id !== e.pointerId) {
        pointer.id = e.pointerId;
        pointer.prevX = x;
        pointer.prevY = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.moved = x !== pointer.prevX || y !== pointer.prevY;
      if (!pointer.moved) return;
      lastInput = performance.now();
      kick();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isRunning()) return;
      const point = toUv(e);
      if (!point) return;
      bursts.push(point);
      lastInput = performance.now();
      kick();
    };

    const resize = () => {
      if (!inView || document.hidden || !res) return;
      // 煙はぼけた模様なので、負荷を抑えるため描画解像度は 1.5 倍で頭打ち
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      kick();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const stop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastFrame = null;
      pointer.id = null;
      pointer.moved = false;
      bursts.length = 0;
    };

    const syncVisibility = () => {
      if (!inView || document.hidden) {
        stop();
        return;
      }
      if (res === undefined) res = createResources();
      resize();
    };

    const intersectionObserver = new IntersectionObserver((entries) => {
      inView = entries.at(-1)?.isIntersecting ?? false;
      syncVisibility();
    });
    intersectionObserver.observe(inputArea);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stop();
      res = null;
    };
    const onContextRestored = () => {
      res = undefined;
      syncVisibility();
    };

    reducedMotion.addEventListener("change", kick);
    prefersDark.addEventListener("change", kick);
    document.addEventListener("visibilitychange", syncVisibility);
    // canvas の上に重なるフォームからの入力も、共通の親で受け取る。
    inputArea.addEventListener("pointermove", onPointerMove, { passive: true });
    inputArea.addEventListener("pointerdown", onPointerDown, { passive: true });
    inputArea.addEventListener("pointerleave", resetPointer);
    inputArea.addEventListener("pointercancel", resetPointer);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    return () => {
      stop();
      kickRef.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      intersectionObserver.takeRecords();
      reducedMotion.removeEventListener("change", kick);
      prefersDark.removeEventListener("change", kick);
      document.removeEventListener("visibilitychange", syncVisibility);
      inputArea.removeEventListener("pointermove", onPointerMove);
      inputArea.removeEventListener("pointerdown", onPointerDown);
      inputArea.removeEventListener("pointerleave", resetPointer);
      inputArea.removeEventListener("pointercancel", resetPointer);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (res) {
        deleteTargets(res);
        for (const program of Object.values(res.programs)) gl.deleteProgram(program.program);
        gl.deleteBuffer(res.buffer);
      }
    };
  }, []);

  const style = {
    "--smoke-bg-light": light.background,
    "--smoke-bg-dark": dark.background,
    // theme 未指定なら OS の設定に、指定があればその値に light-dark() と子要素を合わせる
    colorScheme: theme ?? "light dark",
  } as CSSProperties;

  return (
    <div
      className={className ? `${styles.root} ${className}` : styles.root}
      data-paused={paused || undefined}
      style={style}
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
