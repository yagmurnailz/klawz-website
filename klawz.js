// The moving 3D name on klawz.app: polish drips from a tap, makes a pool, and "Klawz" rises out of it.
// Same letters, light and film as the app (Letters3D.swift, PolishTap.swift). SHADE is filled in by build.py.
(() => {
  const home = new URL(".", document.currentScript.src).href;
  const canvas = document.getElementById("name"), hero = document.getElementById("hero"), place = document.getElementById("place");
  const still = matchMedia("(prefers-reduced-motion: reduce)"), dark = matchMedia("(prefers-color-scheme: dark)");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl || !window.DecompressionStream) return; // the picture of the name stays
  hero.classList.add("live");

  // MARK: numbers
  const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const smooth = (t, a, b) => { const p = ramp(t, a, b); return p * p * (3 - 2 * p); };
  const bump = (x, m, w) => Math.exp(-(((x - m) / w) ** 4));
  const { sin, cos, exp, sqrt, abs, min, max, PI } = Math;
  // 4x4, column by column
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const scale = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const turnX = a => new Float32Array([1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1]);
  const turnY = a => new Float32Array([cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1]);
  const turnZ = a => new Float32Array([cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const all = (...m) => m.reduce(mul);

  // MARK: drawing
  const build = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(kind); gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "place"); gl.bindAttribLocation(p, 1, "facing"); gl.linkProgram(p);
    const at = {}; for (const n of ["view", "lens", "strength", "ink"]) at[n] = gl.getUniformLocation(p, n);
    return { p, at };
  };
  const body = `in vec3 place, facing; uniform mat4 view, lens; out vec3 n, w;
    void main() { vec4 q = view * vec4(place, 1.0); w = q.xyz; n = mat3(view) * facing; gl_Position = lens * q; }`;
  const polish = night => build(body, `in vec3 n, w; out vec4 colour;
    #define K_FN
#define float3 vec3
#define float2 vec2

K_FN float3 klawzLamp(float3 d, float3 L, float3 R, float3 U, float2 size, float soft0, float blur, float3 col) {
  float soft = soft0 + blur; 
  float k = dot(d, L); if (k <= 0.03) return float3(0.0);
  float2 q = float2(dot(d, R), dot(d, U)) / k; float2 e = abs(q) - size;
  float f = (1.0 - smoothstep(-soft, soft, e.x)) * (1.0 - smoothstep(-soft, soft, e.y)); float2 c = q / size;
  return col * f * (size.x / (size.x + blur * 0.6)) * (1.12 - 0.35 * min(dot(c, c), 1.5)); }
K_FN float3 klawzRoomDay(float3 d, float blur) {
  float y = dot(d, float3(0.0000, 0.9439, 0.3304)) * 0.5 + 0.5; float3 e = mix(float3(0.0685, 0.0103, 0.0176), float3(0.6308, 0.3916, 0.4233), smoothstep(0.10, 0.92, y));
  float h = (dot(d, float3(0.1772, 0.9842, 0.0000)) - 0.02) / 0.16; e *= 1.0 - 0.75 * exp(-h * h);
  e += klawzLamp(d, float3(-0.4852, 0.6718, 0.5598), float3(-0.7010, -0.6815, 0.2103), float3(0.5228, -0.2904, 0.8015), float2(0.620, 0.360), 0.050, blur, float3(8.0000, 7.5095, 7.1034));
  e += klawzLamp(d, float3(0.9214, 0.2111, 0.3263), float3(0.3338, 0.0000, -0.9426), float3(-0.1990, 0.9775, -0.0705), float2(0.090, 0.950), 0.020, blur, float3(8.1420, 8.4482, 9.0000));
  e += klawzLamp(d, float3(-0.8516, -0.3517, 0.3888), float3(0.4153, -0.0000, 0.9097), float3(-0.3200, 0.9361, 0.1461), float2(0.200, 0.420), 0.100, blur, float3(2.0000, 1.5516, 1.6456));
  e += klawzLamp(d, float3(0.0605, 0.3427, 0.9375), float3(0.9189, -0.3859, 0.0818), float3(0.3898, 0.8565, -0.3383), float2(0.130, 0.340), 0.035, blur, float3(10.0000, 10.0000, 10.0000));
  e += klawzLamp(d, float3(0.5075, 0.1952, 0.8393), float3(0.8352, -0.3508, -0.4234), float3(0.2118, 0.9159, -0.3410), float2(0.035, 0.400), 0.020, blur, float3(8.0000, 8.0000, 8.0000));
  return mix(e, float3(0.8479, 0.5374, 0.5803), 1.0 - smoothstep(-0.10, 0.02, d.z)); }
K_FN float3 klawzSoftDay(float3 n) {
  float3 e = mix(float3(0.0685, 0.0103, 0.0176), float3(0.6308, 0.3916, 0.4233), smoothstep(0.10, 0.92, dot(n, float3(0.0000, 0.9439, 0.3304)) * 0.5 + 0.5)) * 0.8;
  e += float3(8.0000, 7.5095, 7.1034) * (max(dot(n, float3(-0.4852, 0.6718, 0.5598)), 0.0) * 0.2046);
  e += float3(8.1420, 8.4482, 9.0000) * (max(dot(n, float3(0.9214, 0.2111, 0.3263)), 0.0) * 0.0784);
  e += float3(2.0000, 1.5516, 1.6456) * (max(dot(n, float3(-0.8516, -0.3517, 0.3888)), 0.0) * 0.0770);
  e += float3(10.0000, 10.0000, 10.0000) * (max(dot(n, float3(0.0605, 0.3427, 0.9375)), 0.0) * 0.0405);
  e += float3(8.0000, 8.0000, 8.0000) * (max(dot(n, float3(0.5075, 0.1952, 0.8393)), 0.0) * 0.0128);
  return e + float3(0.8479, 0.5374, 0.5803) * max(0.0, 1.0 - n.z) * 0.75; }
K_FN float3 klawzShadeDay(float3 n, float3 v, float wall) {
  float nv = max(dot(n, v), 0.0); float3 r = reflect(-v, n); float3 base = mix(float3(0.2623, 0.0018, 0.0097), float3(0.1441, 0.0012, 0.0060), wall);
  float f = pow(clamp(1.0 - nv, 0.0, 1.0), 5.0); float3 room = klawzRoomDay(r, min(length(fwidth(r)) * 0.8, 0.6));
  float F = 0.05 + 0.95 * f; float3 c = room * F + base * klawzSoftDay(n) * (1.0 - F);
  c *= 0.76; float3 s = float3(0.62) + 0.38 * (float3(1.0) - exp(-(c - float3(0.62)) / 0.38 * 0.92));
  return mix(c, s, step(float3(0.62), c)); }
K_FN float3 klawzRoomNight(float3 d, float blur) {
  float y = dot(d, float3(0.0000, 0.9439, 0.3304)) * 0.5 + 0.5; float3 e = mix(float3(0.0070, 0.0030, 0.0103), float3(0.1441, 0.0976, 0.1746), smoothstep(0.10, 0.92, y));
  float h = (dot(d, float3(0.1772, 0.9842, 0.0000)) - 0.02) / 0.16; e *= 1.0 - 0.75 * exp(-h * h);
  e += klawzLamp(d, float3(-0.4529, 0.6498, 0.6104), float3(-0.6988, -0.6839, 0.2096), float3(0.5537, -0.3316, 0.7638), float2(0.520, 0.260), 0.070, blur, float3(4.6000, 4.0844, 4.0083));
  e += klawzLamp(d, float3(0.9524, 0.0501, 0.3008), float3(0.3011, 0.0000, -0.9536), float3(-0.0478, 0.9987, -0.0151), float2(0.070, 0.900), 0.060, blur, float3(1.2850, 0.8615, 1.9534));
  e += klawzLamp(d, float3(-0.1001, 0.4004, 0.9109), float3(0.8898, -0.3737, 0.2620), float3(0.4453, 0.8367, -0.3188), float2(0.085, 0.420), 0.050, blur, float3(4.5000, 4.1471, 3.9957));
  e += klawzLamp(d, float3(0.0403, 0.1610, 0.9861), float3(0.9282, -0.3713, 0.0227), float3(0.3698, 0.9145, -0.1644), float2(0.300, 0.500), 0.400, blur, float3(1.7279, 1.5030, 1.8299));
  return mix(e, float3(0.0030, 0.0012, 0.0024), 1.0 - smoothstep(-0.10, 0.02, d.z)); }
K_FN float3 klawzSoftNight(float3 n) {
  float3 e = mix(float3(0.0070, 0.0030, 0.0103), float3(0.1441, 0.0976, 0.1746), smoothstep(0.10, 0.92, dot(n, float3(0.0000, 0.9439, 0.3304)) * 0.5 + 0.5)) * 0.8;
  e += float3(4.6000, 4.0844, 4.0083) * (max(dot(n, float3(-0.4529, 0.6498, 0.6104)), 0.0) * 0.1239);
  e += float3(1.2850, 0.8615, 1.9534) * (max(dot(n, float3(0.9524, 0.0501, 0.3008)), 0.0) * 0.0578);
  e += float3(4.5000, 4.1471, 3.9957) * (max(dot(n, float3(-0.1001, 0.4004, 0.9109)), 0.0) * 0.0327);
  e += float3(1.7279, 1.5030, 1.8299) * (max(dot(n, float3(0.0403, 0.1610, 0.9861)), 0.0) * 0.1375);
  return e + float3(0.0030, 0.0012, 0.0024) * max(0.0, 1.0 - n.z) * 0.75; }
K_FN float3 klawzShadeNight(float3 n, float3 v, float wall) {
  float nv = max(dot(n, v), 0.0); float3 r = reflect(-v, n); float3 base = mix(float3(0.6105, 0.5210, 0.6240), float3(0.2542, 0.1946, 0.2789), wall);
  float f = pow(clamp(1.0 - nv, 0.0, 1.0), 5.0); float3 room = klawzRoomNight(r, min(length(fwidth(r)) * 0.8, 0.6));
  float3 c = room * (base + (float3(1.0) - base) * f);
  c *= 0.90; float3 s = float3(0.62) + 0.38 * (float3(1.0) - exp(-(c - float3(0.62)) / 0.38 * 0.92));
  return mix(c, s, step(float3(0.62), c)); }

    void main() { vec3 a = normalize(n), v = normalize(-w); float d = dot(a, v); if (d < 0.0) a = normalize(a - v * d * 1.02);
      vec3 c = clamp(klawzShade${night ? "Night" : "Day"}(a, v, 0.0), 0.0, 1.0);
      colour = vec4(mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)), 1.0); }`);
  // Shadows: a soft round one under the pool, and the blurred word behind the word.
  const round = build(`in vec3 place, facing; uniform mat4 view, lens; out vec2 at; void main() { at = facing.xy; gl_Position = lens * view * vec4(place, 1.0); }`,
    `in vec2 at; uniform float strength; uniform vec3 ink; out vec4 colour; void main() { float a = pow(max(0.0, 1.0 - length(at)), 1.4) * strength; colour = vec4(ink * a, a); }`);
  const print = build(`in vec3 place, facing; uniform mat4 view, lens; out vec2 at; void main() { at = facing.xy * 0.5 + 0.5; gl_Position = lens * view * vec4(place, 1.0); }`,
    `in vec2 at; uniform sampler2D pic; uniform float strength; out vec4 colour; void main() { colour = texture(pic, at) * strength; }`);

  class Shape {
    constructor() { this.vao = gl.createVertexArray(); this.points = gl.createBuffer(); this.order = gl.createBuffer(); this.count = 0;
      gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.points); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.order);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); }
    fill(points, order) { gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.points); gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
      if (order !== this.last) { gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW); this.last = order; this.count = order.length; } return this; }
  }
  const orders = {};
  const grid = (rows, sides) => orders[rows + "x" + sides] ??= (() => {
    const o = new Uint32Array((rows - 1) * sides * 6); let k = 0;
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; o.set([a, a + 1, b, a + 1, b + 1, b], k); k += 6; }
    return o; })();
  // An outline [how far out, how high], from top to bottom, turned around the middle.
  const turned = (shape, line, sides = 40) => {
    const p = new Float32Array(line.length * (sides + 1) * 6); let k = 0;
    line.forEach(([r, y], i) => {
      const a = line[max(i - 1, 0)], b = line[min(i + 1, line.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ox = l ? -dy / l : 1, oy = dx / l;
      for (let j = 0; j <= sides; j++) { const s = j / sides * 2 * PI, c = cos(s), z = sin(s); p[k++] = c * r; p[k++] = y; p[k++] = z * r; p[k++] = c * ox; p[k++] = oy; p[k++] = z * ox; }
    });
    return shape.fill(p, grid(line.length, sides));
  };
  const hanging = (shape, from, length, radius) => {
    const line = []; for (let i = 0; i <= 90; i++) { const s = from + (length - from) * (1 - (1 - i / 90) ** 1.5); line.push([max(0, radius(s)), -s]); }
    return turned(shape, line, 32);
  };
  const rounded = corners => {
    const out = [];
    for (let i = 0; i < corners.length - 1; i++) { const a = corners[max(i - 1, 0)], b = corners[i], c = corners[i + 1], d = corners[min(i + 2, corners.length - 1)];
      for (let s = 0; s < 10; s++) { const t = s / 10; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); out.at(-1)[0] = max(0, out.at(-1)[0]); } }
    return [...out, corners.at(-1)];
  };

  // MARK: the tap
  const BEND = 27, PIPE = 46; // the mouth is at zero
  const pipe = (() => {
    const path = []; for (let x = 420; x > BEND; x -= 2) path.push([x, PIPE]);
    for (let i = 0; i <= 24; i++) { const a = i / 24 * PI / 2; path.push([BEND - sin(a) * BEND, PIPE - BEND + cos(a) * BEND]); }
    for (let i = 1; i <= 19; i++) path.push([0, PIPE - BEND - i]);
    const end = path.length - 1, wide = path.map(([x, y], i) => { const left = end - i;
      return 9.5 + 4.2 * bump(left, 9, 4.5) + 1.5 * bump(left, 17, 2) + (y === PIPE ? 4 * bump(x, 82, 4) + 2.4 * bump(x, 33, 2.6) : 0) + (left < 3 ? sqrt(max(0, 1 - ((3 - left) / 3) ** 2)) * 3 - 3 : 0); });
    const sides = 40, p = new Float32Array(path.length * (sides + 1) * 6); let k = 0;
    path.forEach(([x, y], i) => { const a = max(i - 1, 0), b = min(i + 1, end), dx = path[b][0] - path[a][0], dy = path[b][1] - path[a][1], l = Math.hypot(dx, dy), tx = dx / l, ty = dy / l, slope = (wide[b] - wide[a]) / l;
      for (let j = 0; j <= sides; j++) { const s = j / sides * 2 * PI, ox = -ty * cos(s), oy = tx * cos(s), oz = sin(s), nx = ox - tx * slope, ny = oy - ty * slope, m = Math.hypot(nx, ny, oz);
        p.set([x + ox * wide[i], y + oy * wide[i], oz * wide[i], nx / m, ny / m, oz / m], k); k += 6; } });
    return new Shape().fill(p, grid(path.length, sides));
  })();
  const valve = turned(new Shape(), rounded([[0, 36], [5, 34], [6, 26], [11, 23], [11, 20], [8, 18], [8.5, 15], [13, 10], [16.5, 0], [13, -11], [0, -15]]));
  const arm = turned(new Shape(), rounded([[0, 25], [4.5, 24], [6, 20], [4.5, 16], [2.9, 13], [3.4, 4], [3.4, -4], [2.9, -13], [4.5, -16], [6, -20], [4.5, -24], [0, -25]]));
  const knob = turned(new Shape(), rounded([[0, 8], [6, 5], [7.5, 0], [6, -5], [0, -6]]));
  const flat = new Shape().fill(new Float32Array([-1, 0, -1, -1, -1, 0, 1, 0, -1, 1, -1, 0, 1, 0, 1, 1, 1, 0, -1, 0, 1, -1, 1, 0]), new Uint32Array([0, 1, 2, 0, 2, 3]));
  const wall = new Shape().fill(new Float32Array([-1, -1, 0, -1, -1, 0, 1, -1, 0, 1, -1, 0, 1, 1, 0, 1, 1, 0, -1, 1, 0, -1, 1, 0]), new Uint32Array([0, 1, 2, 0, 2, 3]));
  const stream = new Shape(), tail = new Shape(), pool = new Shape(), threads = [0, 1, 2, 3, 4].map(() => new Shape());

  // MARK: the letters
  const STEP = .5;
  const read = async night => {
    const reply = await fetch(`${home}words/${night ? "night" : "day"}-klawz.letters`); if (!reply.ok) throw new Error("no letters");
    const buffer = await new Response(reply.body.pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer(), v = new DataView(buffer); let at = 0;
    const float = () => (at += 4, v.getFloat32(at - 4, true)), count = () => (at += 4, v.getUint32(at - 4, true));
    const numbers = n => { const o = new Int16Array(buffer, at, n).slice(); at += n * 2; for (let i = 1; i < n; i++) o[i] += o[i - 1]; return o; };
    const width = float(), height = float(), base = float(), letters = [], flats = [];
    for (let l = count(); l > 0; l--) {
      const x = float(), y = float(), ox = float(), oy = float(), nx = count(), ny = count(), n = nx * ny, D = numbers(n), Z = numbers(n), X = numbers(n), Y = numbers(n);
      const points = [], order = [], made = new Int32Array(n).fill(-1), cut = new Int32Array(n * 2).fill(-1);
      const facing = i => { const a = X[i] / 32000, b = Y[i] / 32000; return [a, b, sqrt(max(0, 1 - a * a - b * b))]; };
      const place = i => [ox + (i % nx) * STEP, oy + (i / nx | 0) * STEP];
      const point = i => { if (made[i] < 0) { made[i] = points.length / 6; points.push(...place(i), Z[i] / 1000, ...facing(i)); } return made[i]; };
      const crossing = (a, b) => { const key = min(a, b) * 2 + (abs(a - b) === 1 ? 0 : 1); if (cut[key] < 0) { cut[key] = points.length / 6; const t = D[a] / (D[a] - D[b]), p = place(a), q = place(b), f = facing(a), g = facing(b);
        const sx = f[0] * (1 - t) + g[0] * t, sy = f[1] * (1 - t) + g[1] * t, m = Math.hypot(sx, sy) || 1; points.push(p[0] * (1 - t) + q[0] * t, p[1] * (1 - t) + q[1] * t, base, sx / m, sy / m, 0); } return cut[key]; };
      const edges = [];
      for (let r = 0; r < ny - 1; r++) for (let c = 0; c < nx - 1; c++) { const i = r * nx + c, q = [i, i + 1, i + nx + 1, i + nx], inside = q.map(k => D[k] > 0);
        if (!inside.includes(true)) continue;
        if (!inside.includes(false)) { const [a, b, d, e] = q.map(point); order.push(a, b, d, a, d, e); continue; }
        const shape = [], ends = []; q.forEach((here, k) => { const next = (k + 1) % 4; if (inside[k]) shape.push(point(here)); if (inside[k] !== inside[next]) { const e = crossing(here, q[next]); shape.push(e); ends.push(e); } });
        for (let k = 1; k < shape.length - 1; k++) order.push(shape[0], shape[k], shape[k + 1]); if (ends.length === 2) edges.push(ends); }
      const bottom = new Map(), below = i => { if (!bottom.has(i)) { bottom.set(i, points.length / 6); points.push(points[i * 6], points[i * 6 + 1], -base, points[i * 6 + 3], points[i * 6 + 4], points[i * 6 + 5]); } return bottom.get(i); };
      for (const [a, b] of edges) { const c = below(a), d = below(b); order.push(a, c, b, b, c, d); }
      let low = 0, feet = 0; for (let k = 0; k < points.length; k += 6) low = min(low, points[k + 1]); let sum = 0; for (let k = 0; k < points.length; k += 6) if (points[k + 1] < low + 6) { sum += points[k]; feet++; }
      letters.push({ x, y, low, foot: sum / feet, shape: new Shape().fill(new Float32Array(points), new Uint32Array(order)) });
      // The flat letter, for its shadow.
      const mask = new ImageData(nx, ny); for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) if (D[r * nx + c] > 0) mask.data[((ny - 1 - r) * nx + c) * 4 + 3] = 255;
      const pic = document.createElement("canvas"); pic.width = nx; pic.height = ny; pic.getContext("2d").putImageData(mask, 0, 0); flats.push([pic, x + ox, y + oy, nx * STEP, ny * STEP]);
    }
    const room = 40, w = width + room * 2, h = height + room * 2, c2 = document.createElement("canvas"), k = 2; c2.width = w * k; c2.height = h * k; const c = c2.getContext("2d");
    c.shadowColor = night ? "rgba(0,0,0,.85)" : "rgba(122,15,36,.42)"; c.shadowOffsetY = h * k * 2;
    for (const blur of [18, 52]) { c.shadowBlur = blur; for (const [pic, x, y, pw, ph] of flats) c.drawImage(pic, (w / 2 + x) * k, (h / 2 - y - ph) * k - h * k * 2, pw * k, ph * k); }
    const pic = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, pic); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return { letters, width, height, pic, picSize: [w / 2, h / 2], paint: polish(night), night };
  };

  // MARK: the film
  const FLOOR = -70, END = 3.4;
  let word = null, began = 0, now = 0, lean = [0, 0], wanted = [0, 0], lens, tall, eye, size, above;
  const fit = () => {
    const box = canvas.getBoundingClientRect(), sharp = min(devicePixelRatio || 1, 2); canvas.width = box.width * sharp; canvas.height = box.height * sharp;
    const shape = box.width / box.height, spot = place.getBoundingClientRect(), one = spot.width / 372; tall = box.height / one; eye = tall / 2 / Math.tan(14 * PI / 180);
    const middle = [spot.left + spot.width / 2 - box.left, spot.top + spot.height * .42 - box.top]; above = middle[1] / one;
    size = min(1.15, max(.6, (above - 55) / 110)); // as big as the room above the name allows
    const f = 1 / Math.tan(14 * PI / 180), near = eye / 10, far = eye * 3; lens = new Float32Array([f / shape, 0, 0, 0, 0, f, 0, 0, 1 - middle[0] / box.width * 2, middle[1] / box.height * 2 - 1, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const thick = (s, length, neck, bulb, top) => {
    const hold = neck + (top - neck) * exp(-((s / 9) ** 2)), x = s - (length - bulb); if (x > 0) return sqrt(max(0, bulb * bulb - x * x));
    const r = bulb / (1 + (x / (bulb * 1.5)) ** 2) ** 1.6, k = 2.5, h = max(k - abs(hold - r), 0) / k; return max(hold, r) + h * h * k * .25 * ramp(-x, 0, 4);
  };
  const puddle = t => {
    const grow = 1 - (1 - ramp(t, 1.04, 1.9)) ** 2.4, drink = smooth(t, 2.25, 2.95), r0 = 84 * grow * (1 - drink) + .01, wide = 1 + 1.35 * smooth(t, 1.12, 1.72), hit = ramp(t, 1.04, 1.12) * (1 - ramp(t, 1.7, 2.2)), high = min(5.5, r0 * .3);
    if (grow <= 0 || drink >= 1) return { spread: drink * 60 * (grow > 0), wide, gone: true };
    const edge = a => 1 + .05 * sin(2 * a + .6) + .035 * sin(3 * a + 2.1) + .02 * sin(5 * a), inner = p => 1 - smooth(p, .55, 1);
    const height = p => { const r = p * r0; return high * sqrt(max(0, 1 - p ** 7)) * (1 + .16 * (1 - p * p)) + (sin(r * .42 - (t - 1.05) * 24) * exp(-r * .045) * smooth(r, 3, 12) * 1.1 * inner(p) + 5 * exp(-r * r / 60) * (1 - ramp(t, 1.7, 1.9))) * hit; };
    const rings = 52, sides = 72, p = new Float32Array((rings + 1) * (sides + 1) * 6); let k = 0;
    for (let i = 0; i <= rings; i++) { const q = 1 - (1 - i / rings) ** 1.7, h = height(q), a1 = max(0, q - .004), a2 = min(1, q + .004), slope = i === rings ? -40 : (height(a2) - height(a1)) / ((a2 - a1) * r0), into = 1 - smooth(q, .97, 1);
      for (let j = 0; j <= sides; j++) { const a = j / sides * 2 * PI, r = q * r0 * edge(a); let nx = -cos(a) * slope / wide, ny = 1, nz = -sin(a) * slope, m = Math.hypot(nx, ny, nz); nx = nx / m + (cos(a) * q * r0 * .009 + .05) * into; ny /= m; nz = nz / m + (.72 + sin(a) * q * r0 * .008) * into; m = Math.hypot(nx, ny, nz);
        p.set([cos(a) * r * wide, h, sin(a) * r * .8, nx / m, ny / m, nz / m], k); k += 6; } }
    pool.fill(p, grid(rings + 1, sides)); return { spread: r0 + 14, wide };
  };
  const draw = () => {
    const t = min(began ? (now - began) / 1000 : END, 1e4), film = min(t, END), { paint, night } = word;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const camera = move(0, 0, -eye), page = camera, world = all(page, turnX(.26));
    const use = o => { gl.useProgram(o.p); gl.uniformMatrix4fv(o.at.lens, false, lens); return o.at; };
    const show = (at, shape, place) => { gl.uniformMatrix4fv(at.view, false, place); gl.bindVertexArray(shape.vao); gl.drawElements(gl.TRIANGLES, shape.count, gl.UNSIGNED_INT, 0); };
    // the word on the page
    const arrived = smooth(film, 2.3, 3.2);
    if (arrived > 0) { gl.depthMask(false); const at = use(print); gl.bindTexture(gl.TEXTURE_2D, word.pic); gl.uniform1f(at.strength, arrived); show(at, wall, all(page, move(4, -7, -26), scale(...word.picSize))); gl.depthMask(true); }
    const mouth = above - 80 * size, drop = mouth - FLOOR;
    if (film < END) {
      // Nobody sees the floor, but it hides the letters while they are still under the pool.
      let at = use(round); gl.colorMask(false, false, false, false); gl.uniform1f(at.strength, 0); show(at, flat, all(world, move(0, FLOOR - .6, 0), scale(1500))); gl.colorMask(true, true, true, true);
      const p = puddle(film);
      if (p.spread > 1) { gl.depthMask(false); gl.uniform1f(at.strength, (night ? .55 : .4) * (1 - arrived)); gl.uniform3fv(at.ink, night ? [0, 0, 0] : [.48, .06, .14]); show(at, flat, all(world, move(3, FLOOR - .3, 3), scale(p.spread * p.wide, 1, p.spread * .88))); gl.depthMask(true); }
      at = use(paint); if (!p.gone) show(at, pool, mul(world, move(0, FLOOR, 0)));
      const away = smooth(film, 2.1, 2.8), slide = (1 - ramp(film, 0, .4)) ** 3 * 160 + away * 40, lift = away * above * 1.6;
      if (away < 1) {
        const tap = all(world, move(slide, mouth + lift, 0), scale(size)), grip = all(tap, move(56, PIPE + 35, 0), turnY(.35 + 2.2 * (smooth(film, .15, .6) - smooth(film, 1.4, 1.8))));
        show(at, pipe, tap); show(at, valve, mul(tap, move(56, PIPE, 0))); show(at, knob, grip); show(at, arm, mul(grip, turnZ(PI / 2))); show(at, arm, all(grip, turnY(PI / 2), turnZ(PI / 2)));
        const swell = smooth(film, .3, .8), fall = ramp(film, .72, 1.08), cut = ramp(film, 1.5, 1.74), here = all(world, move(slide, mouth + lift, 0));
        if (cut > 0) {
          const back = 7 + 26 * exp(-9 * (film - 1.5)) * abs(cos((film - 1.5) * 16)); show(at, hanging(stream, 0, back, s => thick(s, back, 5 * size, 5.5 * size, 6.5 * size)), here);
          if (cut < 1) { const top = 24 + (drop - 24) * cut * cut; show(at, hanging(tail, top, drop + 1, s => { const e = min(1, (s - top) / 9); return (3.4 - 1.4 * cut) * sqrt(max(0, 1 - (1 - e) ** 2)) + 7 * exp(-(drop - s) / 5) * (1 - cut); }), all(world, move(0, mouth, 0))); }
        } else if (swell > 0) {
          const long = 3 + 21 * swell + (drop - 24) * fall * fall, landed = ramp(film, 1.05, 1.16), neck = (6.2 - 4.2 * smooth(film, .7, .95) + 2.2 * smooth(film, 1.05, 1.3)) * size;
          show(at, hanging(stream, 0, long, s => thick(s, long + landed * 22 * size, neck, (4 + 6.5 * swell) * size * (1 - landed * .6), 6.5 * size) * (1 + .12 * landed * sin(s * .16 - film * 26) * smooth(s, 8, 40)) + 8 * landed * exp(-(drop - s) / 5)), here);
        }
      }
    }
    // The letters rise from the middle outwards, a bit too far, then settle and keep swaying.
    const at = use(paint), turnedBy = [-.2 + lean[1] * .16, .2 * smooth(film, 2, 3.2) + lean[0] * .3];
    word.letters.forEach((l, i) => {
      const from = 1.52 + abs(i - 2) * .12, rise = film >= END ? 1 : ramp(film, from, from + 1.25); if (rise <= 0) return;
      const spring = 1 - exp(-5.2 * rise) * cos(rise * 7.2) + exp(-5.2) * cos(7.2) * rise, speed = exp(-5.2 * rise) * (1 - rise), wait = 2.6 + i * .22;
      const sway = still.matches || t < wait ? 0 : .17 * (1 - cos((t - wait) / 1.9 * PI)) , y = l.y - (150 + l.y) * (1 - spring);
      show(at, l.shape, all(page, turnX(turnedBy[0]), turnY(turnedBy[1]), move(l.x, y, 0), turnX(sway * .15), turnY(-.17 + sway - .6 * (1 - rise) ** 2), scale(1 - .16 * speed, 1 + .3 * speed, 1 - .16 * speed)));
      const pull = ramp(film, from + .14, from + .5); if (film >= END || pull <= 0 || pull >= 1) return;
      const foot = [l.x + l.foot, y + l.low + 4], long = foot[1] - FLOOR; if (long < 1) return;
      const thin = 4 * (1 - pull) ** 1.3 + .25; show(at, hanging(threads[i], 0, long + 1, s => thin * (1 + .9 * exp(-s / 7) + 1.5 * exp(-(long - s) / 6))), all(world, move(foot[0], FLOOR + long, 4)));
    });
  };

  // MARK: running, only while somebody can see it
  let seen = true, running = false;
  const frame = time => { now = time; began ||= time + 200; if (still.matches) began = now - END * 1000; for (const k of [0, 1]) lean[k] += (wanted[k] - lean[k]) * .06; draw();
    if (seen && !document.hidden && !still.matches) requestAnimationFrame(frame); else running = false; };
  const run = () => { if (word && !running) { running = true; requestAnimationFrame(frame); } };
  const load = async () => { try { const night = dark.matches, new_ = await read(night); if (night !== dark.matches) return; word = new_; hero.classList.add("live"); run(); } catch (e) { console.warn(e); hero.classList.remove("live"); } };
  new ResizeObserver(() => { fit(); if (word) { draw(); run(); } }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); }).observe(canvas);
  document.addEventListener("visibilitychange", run); dark.addEventListener("change", load); still.addEventListener("change", run);
  addEventListener("pointermove", e => { wanted = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  canvas.addEventListener("click", () => { if (word && now - began > END * 1000) { began = now; run(); } });
  fit(); load();
  window.klawz = { at: s => { seen = false; began = now - s * 1000; draw(); } }; // to look at one moment
})();

// The three tiles lean towards the pointer.
document.querySelectorAll(".cards li").forEach(tile => {
  const lean = (x, y) => { tile.style.setProperty("--px", y); tile.style.setProperty("--py", x); };
  tile.addEventListener("pointermove", e => { const b = tile.getBoundingClientRect(); lean(((e.clientX - b.left) / b.width - .5) * 14, (.5 - (e.clientY - b.top) / b.height) * 12); }, { passive: true });
  tile.addEventListener("pointerleave", () => lean(0, 0));
});
