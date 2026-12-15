export type Shape = "square" | "circle";

// Cell spacing in CSS pixels from the Squares and Circles demos.
const cellSizes = { square: 4, circle: 10 } satisfies Record<Shape, number>;
const RIPPLE_COUNT = 10;

const vertexSource = `#version 300 es
precision highp float;

layout(location = 0) in vec2 cell;
uniform vec2 size;
uniform float pixelRatio;
uniform float time;
uniform vec3 ripples[${RIPPLE_COUNT}];
uniform float cellSize;
uniform bool circle;

float threshold(ivec2 cell) {
  int rank = 0;
  for (int bit = 0; bit < 3; bit++) {
    ivec2 digit = (cell >> bit) & ivec2(1);
    rank = rank * 4 + 2 * (digit.x ^ digit.y) + digit.y;
  }
  return (float(rank) + 0.5) / 64.0;
}

float hash(vec2 point) {
  return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 point) {
  vec2 corner = floor(point);
  vec2 w = smoothstep(vec2(0), vec2(1), fract(point));
  float top = mix(hash(corner), hash(corner + vec2(1, 0)), w.x);
  float bottom = mix(hash(corner + vec2(0, 1)), hash(corner + vec2(1)), w.x);
  return mix(top, bottom, w.y);
}

void main() {
  vec2 center = (cell + 0.5) * cellSize;
  // Each 8×8 tile samples one density, so its Bayer pattern stays legible as the noise moves.
  vec2 tileCenter = (floor(cell / 8.0) + 0.5) * (8.0 * cellSize);
  vec2 field = (tileCenter - size * 0.5) / size.y * 4.0 + vec2(3.7, 8.1);
  float density = -0.12;
  for (int octave = 0; octave < 5; octave++) {
    density += 0.5 * (noise(field + vec2(time * 0.05, -time * 0.025)) - 0.5);
    field *= 1.25;
  }
  for (int i = 0; i < ${RIPPLE_COUNT}; i++) {
    vec3 ripple = ripples[i];
    float age = time - ripple.z;
    // After exp(-age) drops below the lowest Bayer threshold, no dot can be lit by this wave.
    if (ripple.z < 0.0 || age > log(128.0)) continue;
    float radius = length(center - ripple.xy * size) / size.y;
    float offset = (radius - age * 0.30) / 0.10;
    density = max(density, exp(-offset * offset - age - 10.0 * radius));
  }
  vec2 clip = (center / size * 2.0 - 1.0) * vec2(1, -1);
  gl_Position = density >= threshold(ivec2(cell)) ? vec4(clip, 0, 1) : vec4(2, 2, 0, 1);
  gl_PointSize = cellSize * pixelRatio * (circle ? 0.5 : 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec4 ink;
uniform bool circle;
out vec4 color;

void main() {
  float alpha = ink.a;
  if (circle) {
    float distanceToCenter = length(gl_PointCoord - 0.5);
    float edge = max(fwidth(distanceToCenter) * 0.5, 0.0001);
    alpha *= 1.0 - smoothstep(0.5 - edge, 0.5 + edge, distanceToCenter);
  }
  color = vec4(ink.rgb * alpha, alpha);
}`;

export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;

  const sources = [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const;
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("BayerDithering:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  const cells = gl.createBuffer();
  if (!cells) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, cells);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, false, 0, 0);
  const size = gl.getUniformLocation(program, "size");
  const pixelRatio = gl.getUniformLocation(program, "pixelRatio");
  const cellSizeUniform = gl.getUniformLocation(program, "cellSize");
  const circle = gl.getUniformLocation(program, "circle");
  const time = gl.getUniformLocation(program, "time");
  const ripples = gl.getUniformLocation(program, "ripples[0]");
  const ink = gl.getUniformLocation(program, "ink");
  const waves = new Float32Array(RIPPLE_COUNT * 3).fill(-1);
  let nextWave = 0;
  let columns = 0;
  let rows = 0;
  let currentAccent: string | undefined;

  return {
    setAccent(hex: string) {
      if (hex === currentAccent) return;
      if (!/^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(hex)) {
        throw new Error(`BayerDithering: invalid accent "${hex}" (expected #rgb, #rrggbb or #rrggbbaa)`);
      }
      const digits = hex.slice(1);
      const full = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits;
      const rgba = full.padEnd(8, "f");
      const channel = (offset: number) => Number.parseInt(rgba.slice(offset, offset + 2), 16) / 255;
      gl.uniform4f(ink, channel(0), channel(2), channel(4), channel(6));
      currentAccent = hex;
    },
    resize(shape: Shape) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      const bufferWidth = Math.round(width * ratio);
      const bufferHeight = Math.round(height * ratio);
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth;
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(size, width, height);
      gl.uniform1f(pixelRatio, ratio);
      const cellSize = cellSizes[shape];
      gl.uniform1f(cellSizeUniform, cellSize);
      gl.uniform1i(circle, shape === "circle" ? 1 : 0);
      const nextColumns = Math.ceil(width / cellSize);
      const nextRows = Math.ceil(height / cellSize);
      if (nextColumns === columns && nextRows === rows) return;
      columns = nextColumns;
      rows = nextRows;
      const coords = new Uint16Array(columns * rows * 2);
      for (let i = 0; i < columns * rows; i++) {
        coords[i * 2] = i % columns;
        coords[i * 2 + 1] = Math.floor(i / columns);
      }
      gl.bufferData(gl.ARRAY_BUFFER, coords, gl.STATIC_DRAW);
    },
    ripple(x: number, y: number, seconds: number) {
      const offset = nextWave * 3;
      waves[offset] = x;
      waves[offset + 1] = y;
      waves[offset + 2] = seconds;
      nextWave = (nextWave + 1) % RIPPLE_COUNT;
    },
    draw(seconds: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, seconds);
      gl.uniform3fv(ripples, waves);
      gl.drawArrays(gl.POINTS, 0, columns * rows);
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteBuffer(cells);
      gl.deleteProgram(program);
    },
  };
}
