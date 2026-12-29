// The moving 3D name on klawz.app, and the opening: the K lands and four claws tear the page open.
// Same letters, light and film as the app (Letters3D.swift, ClawRip.swift). SHADE is filled in by build.py.
(() => {
  const home = new URL(".", document.currentScript.src).href, root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)"), dark = { get matches() { return root.classList.contains("dark"); } }; // set in the page itself, see build.py
  const { sin, cos, sqrt, abs, min, max, tan, PI } = Math;
  // 4x4, column by column
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const scale = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const turnX = a => new Float32Array([1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1]);
  const turnY = a => new Float32Array([cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1]);
  const turnZ = a => new Float32Array([cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const all = (...m) => m.reduce(mul);

  // MARK: drawing 3D letters into one canvas
  const letters3D = gl => {
  const build = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(kind); gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "place"); gl.bindAttribLocation(p, 1, "facing"); gl.linkProgram(p);
    const at = {}; for (const n of ["view", "lens", "strength", "ink", "time", "night", "page", "unit", "seen", "K", "chances"]) at[n] = gl.getUniformLocation(p, n);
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
  class Shape {
    constructor() { this.vao = gl.createVertexArray(); this.points = gl.createBuffer(); this.order = gl.createBuffer(); this.count = 0;
      gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.points); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.order);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); }
    fill(points, order) { gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.points); gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
      if (order !== this.last) { gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW); this.last = order; this.count = order.length; } return this; }
  }
  const wall = new Shape().fill(new Float32Array([-1, -1, 0, -1, -1, 0, 1, -1, 0, 1, -1, 0, 1, 1, 0, 1, 1, 0, -1, 1, 0, -1, 1, 0]), new Uint32Array([0, 1, 2, 0, 2, 3]));
  const read = async (name, night) => {
    const STEP = name === "k-fine" ? .25 : .5; // the opening shows the K so big that the usual steps would look like saw teeth
    const reply = await fetch(`${home}words/${night ? "night" : "day"}-${name}.letters`); if (!reply.ok) throw new Error("no letters");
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
      letters.push({ x, y, shape: new Shape().fill(new Float32Array(points), new Uint32Array(order)) });
      // The flat letter, for its shadow.
      const mask = new ImageData(nx, ny); for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) if (D[r * nx + c] > 0) mask.data[((ny - 1 - r) * nx + c) * 4 + 3] = 255;
      const pic = document.createElement("canvas"); pic.width = nx; pic.height = ny; pic.getContext("2d").putImageData(mask, 0, 0); flats.push([pic, x + ox, y + oy, nx * STEP, ny * STEP]);
    }
    if (name === "k-fine") return { letters, paint: polish(night) }; // no shadow needed
    const room = 40, w = width + room * 2, h = height + room * 2, c2 = document.createElement("canvas"), k = 2; c2.width = w * k; c2.height = h * k; const c = c2.getContext("2d");
    c.shadowColor = night ? "rgba(0,0,0,.85)" : "rgba(122,15,36,.42)"; c.shadowOffsetY = h * k * 2;
    for (const blur of [18, 52]) { c.shadowBlur = blur; for (const [pic, x, y, pw, ph] of flats) c.drawImage(pic, (w / 2 + x) * k, (h / 2 - y - ph) * k - h * k * 2, pw * k, ph * k); }
    const pic = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, pic); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return { letters, width, height, pic, picSize: [w / 2, h / 2], paint: polish(night), night };
  };

  const show = (at, shape, place) => { gl.uniformMatrix4fv(at.view, false, place); gl.bindVertexArray(shape.vao); gl.drawElements(gl.TRIANGLES, shape.count, gl.UNSIGNED_INT, 0); };
  return { build, read, show, wall };
  };

  // MARK: the opening
  const LANDING = 1.15, HIT = 1.5, END = 2.55, gently = x => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); };
  const CHANCES = "Z+kxt9mZbGQF/1VKm8+Qju2xC2IGFxIfpBljjqoOQfcZRHytjokPPSZXfLmPLkS9DqiIOQLo9zL0QyfJJRTZCucOhF77/q7w0PCQBTJQ3lZlYijXVR2jauVhRCEDAFIIpGSLEynJkDK8XbnHebD4Oexsz88xAi1ERCZrcPeRXxpTOxAsv2DSkM+wNZG9vESkiGwQOxGJh+8zcc0So1lVrLqw4sODTiu89HRRCP7KfarMRZwqX71XyEqi5YfyOIUaSZa+4xSItyzCn1xLapZyz+qAgOvL5ILTQyyZFqsS/QNinv/LMrWIiw6PMmyAnmLv/RKMFpkNScKC5Muct6L3z3KWopG1n8IskA5XAL6WSczRhfKH5TY4KFe9X1weDlCqfcqAeyx09LwNNwf34rC67mFroxLNqGg8h4kRTIcE46RE0fFQvBrPLZImqzgQO/W2QIOAcJ2sIfF8AjFOtmciOfgE8TigG7yxBRuZgItkxXeUjC8h7uG0rQAdNpi60Hwc3m8iSJqi0Fr7WLVb80bLvyonNsno0nSS1rO9SAlWgghdFVP95xKQ1wV3Q7pY0j+AhyksjiGQpa7p3LVsbV0awpC3nEp/jLVCgrfP4ngvzr3rziJmVvMOCznhalvzNmhOXRqoGxufc4kE7J2Ct8/ibZBVVTYqofYj8w4LOc+2C+MWkISN76gbGxwHOoCAg3a8gYptkFVOoitw9zUZpuR+z7YLL81UUkzIvPKqHAc6gHX16pzrAFZpS06iK3BpjZ1WqWJylnIvzVS0lqkAFGMVCooAdfXqVQ1DN7OtqzLQjWmNnRtZ5soIj9RdsbSWqQB+Q4l8f3/F+ONVDUM3cntv6Rz0STCBG1nm3Ale1cmqqm+SdX5DiWIT+3aMYOTkVxBye2/JDKSVHsb08QzcCV7VFEIx0IcdMEh9YhP7drVjSG895aKxl8kMpFFab95x06mZ3TEUQjG8iPoob+29SnOAtWNIqfa3Qkwp1aKZUVpv3tVANLkM5z90RbyI+ii33ZAh4+p1632p9rdSSx4R3tB45X3Y1UA0ZuT6TkPkM5kOZbdEvOeinUbBzxpw50ObDa7OdmYcwAh6EKm9hSBV6Ifuerg63gbs4sUfGng0ULAwbN7nQ9gN+M52ZhynCHoQ3wKMktBdil9ktm/eBgLitR8aeDQbsDBsaSf1UWUYGL1Q4aQIehDfj4yS0F38X2S2X7OEQLRIQFlBvrWwMGxpRvVRZRicvVDhpP68TVZxiAgvs29fZLZfDoRAtEhAWUG+r7omEDyQXfI/w2a9UOGkWLxNVnFQCC+zkYckfGAXt1wazgs=";
  // Measured on a page 500 wide, with 541.5 in the middle. A wider page shows more around it.
  const TEAR = `uniform float time, night, unit, seen; uniform vec2 page; uniform sampler2D K, chances;
    const float hit = 1.5; const float across[4] = float[4](132., 226., 316., 396.), top[4] = float[4](318., 232., 246., 345.), bottom[4] = float[4](800., 905., 890., 775.), broad[4] = float[4](15., 21., 19., 12.);
    #define sat(x) clamp(x, 0.0, 1.0)
    float chanceAt(int i) { return texelFetch(chances, ivec2(i, 0), 0).r; }
    float fixedChance(float n) { return chanceAt(clamp(int(n) + 40, 0, 799)); }
    float wander(float x) { float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(fixedChance(i), fixedChance(i + 1.), f); }
    float easeOut(float x) { return 1. - pow(1. - sat(x), 2.6); }
    float straightPath(int k, float y) { float v = 540. - y; return 264. + (across[k] - 264.) * (1. + v * .00022) + v * .27 + v * v * .00016; }
    float path(int k, float y) { return straightPath(k, y) + (wander(y * .012 + float(k) * 9.) - .5) * 9.; }`;
  const PAGE = TEAR + `
    out vec4 colour;
    float speck(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
    float grain(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(speck(i), speck(i + vec2(1, 0)), f.x), mix(speck(i + vec2(0, 1)), speck(i + 1.), f.x), f.y); }
    vec2 corner() { return (page - vec2(500, 1083)) / 2.; }
    vec4 letter(vec2 at, float level) { vec2 u = at / page; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return vec4(0); return textureLod(K, vec2(u.x, 1. - u.y), max(0., level - log2(unit * 2.358))); }
    // The nearest tear: how far away its edge is (below zero: in the hole), on which side, how wide it is there.
    struct Tear { float away, side, broad; int finger; };
    Tear nearest(vec2 q) {
      Tear t = Tear(1e4, 1., 0., 0);
      for (int k = 0; k < 4; k++) {
        float e = easeOut((time - hit - float(3 - k) * .028) / .27); if (e <= 0.) continue;
        float a = top[k], b = mix(a, bottom[k], e), v = (q.y - a) / max(b - a, 1.); if (v <= 0. || v >= 1.) continue;
        if (abs(q.x - straightPath(k, q.y)) > 110.) continue;
        float w = broad[k] * pow(sin(3.14159265 * pow(v, .62)), .85) * (1. + .16 * easeOut((time - hit - .25) / .3)); if (w <= .02) continue;
        float x = (q.x - path(k, q.y)) * .95, s = x < 0. ? -1. : 1., seed = float(k) * 17. + s * 5.;
        float rough = ((wander(q.y * .045 + seed) - .5) * 9. + (wander(q.y * .16 + seed) - .5) * 4.5 + (wander(q.y * .6 + seed) - .5) * 1.8) * min(1., w / 11.);
        float d = abs(x) - w - rough;
        if (d < t.away) t = Tear(d, s, w, k); }
      return t; }
    // The whole page: paper, the K with its shadow.
    vec3 wholePage(vec2 q, out float onK) {
      bool n = night > .5; vec2 at = q + corner(); float g = sat((at.x / page.x + at.y / page.y) * .5);
      vec3 a = n ? vec3(.150, .102, .172) : vec3(.984, .886, .898), b = n ? vec3(.072, .044, .084) : vec3(.965, .812, .835), c = n ? vec3(.030, .014, .036) : vec3(.914, .639, .690);
      vec3 col = g < .5 ? mix(a, b, g * 2.) : mix(b, c, g * 2. - 1.);
      col *= 1. + (grain(q * 1.3) - .5) * .035 + (grain(q * vec2(.35, .5)) - .5) * .02;
      float shade = 0.;
      if (letter(at + vec2(-9, -16), 7.).a > 0.) for (int i = 0; i < 12; i++) { float r = sqrt((float(i) + .5) / 12.) * 24., turn = float(i) * 2.4; shade += letter(at + vec2(-9, -16) + r * vec2(cos(turn), sin(turn)), 4.).a; }
      col *= 1. - shade / 12. * (n ? .75 : .36) * seen;
      vec4 k = letter(at, 0.) * seen; onK = k.a; col = col * (1. - k.a) + k.rgb;
      return col; }
    // The page with its torn edges: a pale rough rim, curled flaps, and shadows.
    vec3 paper(vec2 q, Tear t) {
      bool n = night > .5; float onK; vec3 col = wholePage(q, onK); if (t.away > 60.) return col;
      float d = max(t.away, 0.), full = min(1., t.broad / 9.), seed = float(t.finger) * 31. + t.side * 7., bend = full * full * sat(1. - d / 30.);
      col *= 1. - t.side * (onK > .5 ? (t.side < 0. ? 0. : .10) : .16) * bend * exp(-d / 15.) - .05 * bend * exp(-d / 34.);
      col *= 1. + (wander((q.y + q.x * .9 * t.side) * .11 + seed) - .5) * .18 * bend * exp(-d / 20.) * (1. - onK);
      if (onK > .5) {
        float b = sat(d / (3.2 * full + .3)); if (b >= 1.) return col;
        vec3 rim = n ? mix(vec3(.16, .12, .20), vec3(.86, .80, .94), b * b) : mix(vec3(.25, 0, .03), vec3(.93, .32, .38), b * b);
        return t.side > 0. ? rim : rim * .55; }
      float fibre = grain(vec2(q.x * .9 + q.y * .35, q.y * .22) * 1.5);
      float rim = (t.side > 0. ? 2.5 + 15.3 * wander(q.y * .05 + seed) * wander(q.y * .19 + seed + 4.) : .8 + 2.6 * wander(q.y * .13 + seed)) * full + (grain(q * .8) - .5) * 2.2 * full;
      float v = sat(d / max(rim, .01));
      vec3 torn = (n ? vec3(.50, .44, .56) : vec3(1, .965, .955)) * (.80 + .13 * fibre + .09 * grain(q * 2.3)) * (t.side > 0. ? .86 + .14 * v : .97) * (.86 + .14 * smoothstep(0., .35, v));
      float beyond = smoothstep(-.3, .3, d - rim);
      col *= 1. - .16 * full * (1. - smoothstep(0., 2.4, d - rim));
      float row = q.y / (62. + 22. * fixedChance(seed)) + fixedChance(seed + 2.), i = floor(row), f = row - i;
      float luck = chanceAt(800 + t.finger * 48 + (t.side > 0. ? 24 : 0) + clamp(int(i), 0, 23));
      float tongue = luck > (t.side < 0. ? .30 : .62) ? pow(f, 1.25) * (1. - smoothstep(.72, 1., f)) : 0.;
      float flap = tongue * t.broad * (.65 + .75 * fixedChance(i + seed + 9.)), edge = flap + (wander(q.y * .4 + seed) - .5) * 1.6 * step(.02, tongue);
      col *= 1. - .34 * smoothstep(1., 12., flap) * exp(-max(0., d - flap) / 6.);
      col = mix(torn, col, beyond);
      if (edge > 1.5) {
        float b = sat(d / edge);
        vec3 back = (n ? vec3(.38, .32, .44) : vec3(.995, .93, .93)) * (.62 + .50 * sin(3.14159265 * pow(b, .75)) - .18 * b * (t.side > 0. ? 1.5 : .6)) * (.93 + .12 * fibre);
        col = mix(back, col, smoothstep(-.3, .3, d - edge)); }
      return col; }
    // The satin behind the page: soft folds that sway a little. Not the site: pieces of a hand photo looked like hurt skin.
    vec3 satin(vec2 q) {
      bool n = night > .5; vec2 u = vec2(q.x * .82 - q.y * .30, q.x * .30 + q.y * .82) * .0165; float t = time * .5;
      vec2 w = u + .55 * vec2(sin(u.y * .9 + t), sin(u.x * .7 - t * .8)); w += .28 * vec2(sin(w.y * 1.7 - t), sin(w.x * 1.9 + 1.3));
      float fold = .5 + .5 * sin(w.x * 2.1 + .6 * sin(w.y * .8)), shine = pow(fold, 5.) * (.7 + .3 * sin(w.y * 1.3 + 2.));
      vec3 deep = n ? vec3(.135, .090, .180) : vec3(.870, .520, .590), mid = n ? vec3(.430, .350, .530) : vec3(.965, .735, .775), light = n ? vec3(.930, .890, .985) : vec3(1, .975, .970);
      return mix(mix(deep, mid, smoothstep(0., .8, fold)), light, sat(shine)); }
    void main() {
      vec2 p = vec2(gl_FragCoord.x * unit, page.y - gl_FragCoord.y * unit) - corner(); float since = time - hit, onK;
      if (since <= 0.) { colour = vec4(sat(wholePage(p, onK)), 1); return; }
      float jolt = exp(-since * 11.) * 6.; vec2 q = p + vec2(sin(since * 85.) * jolt + jolt * .5, -cos(since * 70.) * jolt);
      Tear t = nearest(q); float here = smoothstep(-unit * .7, unit * .7, t.away);
      colour = here > 0. ? vec4(sat(paper(q, t)), 1) * here : vec4(0);
      if (here < 1.) { // What the page throws onto the satin behind it.
        float shade = 0.;
        for (int i = 0; i < 8; i++) { float r = float(i + 1) / 8.; shade += smoothstep(-1. - 5. * r, 1. + 5. * r, nearest(q - vec2(12, 19.5) * r).away); }
        colour += (1. - here) * vec4(satin(p) * mix(vec3(1), night > .5 ? vec3(.28) : vec3(.60, .27, .34), pow(shade / 8., .75)), 1); }
      colour = min(colour, 1.); }`;
  // Crumbs of paper, each on its own little square.
  const CRUMB = [TEAR + `out vec2 at; flat out float size; flat out vec3 paint; flat out int number;
    void main() { int i = gl_InstanceID, k = i % 4; float n = float(i), r1 = fixedChance(n + 20.), r2 = fixedChance(n + 70.), r3 = fixedChance(n + 130.);
      float y = mix(top[k], bottom[k], r1), a = time - hit - .03 - r1 * .2, turn = r2 * 6. + a * (r3 - .5) * 16.;
      number = i; size = 1.2 + 3. * r3 * r3; at = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * 7.;
      paint = (night > .5 ? vec3(.55, .48, .62) : r1 > .5 ? vec3(.95, .76, .80) : vec3(1, .96, .95)) * (.8 + .25 * r2);
      vec2 d = vec2(at.x, at.y * (.3 + .7 * abs(cos(a * 9. + r1 * 6.)))); d = vec2(cos(turn) * d.x - sin(turn) * d.y, sin(turn) * d.x + cos(turn) * d.y);
      d += vec2(path(k, y) + (r2 - .6) * 230. * a, y + (60. - r3 * 190.) * a + 900. * a * a) + (page - vec2(500, 1083)) / 2.;
      gl_Position = a <= 0. ? vec4(2, 2, 0, 1) : vec4(d.x / page.x * 2. - 1., 1. - d.y / page.y * 2., 0, 1); }`,
    TEAR + `in vec2 at; flat in float size; flat in vec3 paint; flat in int number; out vec4 colour;
    void main() { float away = abs(at.x) + abs(at.y) * 1.5 - size * (1. + .5 * wander(atan(at.y, at.x) * 2. + float(number))); colour = vec4(min(paint, 1.), 1) * (1. - smoothstep(-.3, .3, away)); }`];

  let playing = false;
  /// Calls `ready` once the first picture is drawn, and `done` when the page is torn or something is missing.
  const play = async () => {
    if (playing) return; playing = true;
    const old = document.getElementById("opening"), canvas = old.cloneNode(); old.replaceWith(canvas); // a used canvas can't start again
    root.classList.add("opening"); const asked = performance.now(); let over = false, gl;
    const end = () => { if (over) return; over = true; canvas.classList.add("away"); try { sessionStorage.klawz = 1; } catch {}
      for (const e of ["wheel", "touchmove", "keydown"]) removeEventListener(e, end);
      setTimeout(() => { root.classList.remove("opening"); canvas.className = ""; playing = false; gl?.getExtension("WEBGL_lose_context")?.loseContext(); }, 600); };
    canvas.addEventListener("click", end); for (const e of ["wheel", "touchmove", "keydown"]) addEventListener(e, end, { passive: true }); // for whoever is in a hurry
    try {
      gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl || !window.DecompressionStream) return end();
      const night = dark.matches, { build, read, show } = letters3D(gl), k = await read("k-fine", night); if (over) return;
      const sheet = build("in vec3 place, facing; void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }", PAGE), crumbs = build(...CRUMB), empty = gl.createVertexArray();
      const near = (kind, how) => { for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, how); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, kind); };
      const luck = Uint8Array.from(atob(CHANCES), c => c.charCodeAt(0)), chances = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, chances); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, luck.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, luck); near(gl.NEAREST, gl.NEAREST);
      // The K is drawn to its own picture, and stays as it is once it stands still.
      let picture, soft, flat, w = 0, h = 0, unit, page, settled;
      const fit = () => {
        const box = canvas.getBoundingClientRect(), sharp = min(devicePixelRatio || 1, 2, sqrt(3e6 / (box.width * box.height))), W = Math.round(box.width * sharp), H = Math.round(box.height * sharp);
        if (W === w && H === h) return; [w, h] = [canvas.width, canvas.height] = [W, H]; settled = false;
        unit = max(500 / w, 640 / h); page = [w * unit, h * unit]; // on a wide screen the film fills the height
        gl.deleteTexture(picture); picture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, picture); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(max(w, h))) + 1, gl.RGBA8, w, h); near(gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
        soft ??= gl.createFramebuffer(); flat ??= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, soft);
        for (const [format, spot] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const store = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, store); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, format, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, spot, gl.RENDERBUFFER, store); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, flat); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
      };
      // Comes in a little bigger, then shrinks and turns to face you. Never wider than the page.
      const EYE = 330, drawK = time => {
        const t = min(1, max(0, time / LANDING)), p = gently(.12 + .88 * t), mix = (a, b) => a + (b - a) * p, wide = tan(17 * PI / 180) * page[0] / 500, tall = tan(17 * PI / 180) * page[1] / 500, n = 5, f = 3000;
        gl.bindFramebuffer(gl.FRAMEBUFFER, soft); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(k.paint.p); gl.uniformMatrix4fv(k.paint.at.lens, false, new Float32Array([1 / wide, 0, 0, 0, 0, 1 / tall, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]));
        const place = all(move(0, 0, -EYE * (1 / 1.7) ** (1 - p)), turnZ(mix(-.06, 0)), turnY(mix(-.5, .3)), turnX(mix(.04, -.16)), scale(1.3));
        for (const l of k.letters) show(k.paint.at, l.shape, mul(place, move(l.x, l.y, 0)));
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, picture); gl.generateMipmap(gl.TEXTURE_2D); settled = t === 1;
      };
      const use = (o, time) => { gl.useProgram(o.p); gl.uniform1f(o.at.time, time); gl.uniform1f(o.at.night, night ? 1 : 0); gl.uniform1f(o.at.unit, unit); gl.uniform1f(o.at.seen, gently(time / .5)); gl.uniform2f(o.at.page, ...page); gl.uniform1i(o.at.K, 0); gl.uniform1i(o.at.chances, 1); };
      const draw = time => {
        fit(); gl.activeTexture(gl.TEXTURE0); if (!settled) drawK(time);
        gl.bindTexture(gl.TEXTURE_2D, picture); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, chances); gl.activeTexture(gl.TEXTURE0);
        gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty);
        const slow = time < HIT ? time : HIT + (time - HIT) * .6; // the tear runs a little slower than it was drawn
        use(sheet, slow); gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (slow > HIT) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(crumbs, slow); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 44); }
      };
      draw(0); await word3D; // so the name is there when the page tears
      if (over) return; if (performance.now() - asked > 3500) return end(); // never keep anyone waiting
      let began = 0; canvas.classList.add("live");
      const frame = now => { if (over) return; began ||= now; const time = (now - began) / 1000; draw(time); if (time >= END) end(); else requestAnimationFrame(frame); };
      window.claws = time => { over = true; canvas.classList.add("live"); draw(time); }; // to look at one moment
      requestAnimationFrame(frame);
    } catch (e) { console.warn(e); end(); }
  };

  // MARK: the name
  let named; const word3D = Promise.race([new Promise(done => named = done), new Promise(done => setTimeout(done, 2500))]);
  const name = () => {
  const canvas = document.getElementById("name"), hero = document.getElementById("hero"), place = document.getElementById("place");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl || !window.DecompressionStream) return named(); // the picture of the name stays
  const { build, read, show, wall } = letters3D(gl);
  // The blurred word behind the word.
  const print = build(`in vec3 place, facing; uniform mat4 view, lens; out vec2 at; void main() { at = facing.xy * 0.5 + 0.5; gl_Position = lens * view * vec4(place, 1.0); }`,
    `in vec2 at; uniform sampler2D pic; uniform float strength; out vec4 colour; void main() { colour = texture(pic, at) * strength; }`);

  let word = null, began = 0, now = 0, lean = [0, 0], wanted = [0, 0], lens, tall, eye;
  const fit = () => {
    const box = canvas.getBoundingClientRect(), sharp = min(devicePixelRatio || 1, 2); canvas.width = box.width * sharp; canvas.height = box.height * sharp;
    const shape = box.width / box.height, spot = place.getBoundingClientRect(), one = spot.width / 372; tall = box.height / one; eye = tall / 2 / Math.tan(14 * PI / 180);
    const middle = [spot.left + spot.width / 2 - box.left, spot.top + spot.height * .42 - box.top];
    const f = 1 / Math.tan(14 * PI / 180), near = eye / 10, far = eye * 3; lens = new Float32Array([f / shape, 0, 0, 0, 0, f, 0, 0, 1 - middle[0] / box.width * 2, middle[1] / box.height * 2 - 1, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const draw = () => {
    const t = (now - began) / 1000, { paint } = word, page = move(0, 0, -eye);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const use = o => { gl.useProgram(o.p); gl.uniformMatrix4fv(o.at.lens, false, lens); return o.at; };
    gl.depthMask(false); let at = use(print); gl.bindTexture(gl.TEXTURE_2D, word.pic); gl.uniform1f(at.strength, 1); show(at, wall, all(page, move(4, -7, -26), scale(...word.picSize))); gl.depthMask(true);
    // Every letter keeps swaying, one after the other.
    at = use(paint);
    word.letters.forEach((l, i) => {
      const wait = i * .22, sway = still.matches || t < wait ? 0 : .17 * (1 - cos((t - wait) / 1.9 * PI));
      show(at, l.shape, all(page, turnX(-.2 + lean[1] * .16), turnY(.2 + lean[0] * .3), move(l.x, l.y, 0), turnX(sway * .15), turnY(-.17 + sway)));
    });
  };

  // Running, only while somebody can see it.
  let seen = true, running = false;
  const frame = time => { now = time; began ||= time; for (const k of [0, 1]) lean[k] += (wanted[k] - lean[k]) * .06; draw();
    if (seen && !document.hidden && !still.matches) requestAnimationFrame(frame); else running = false; };
  const run = () => { if (word && !running) { running = true; requestAnimationFrame(frame); } };
  const load = async () => { try { const night = dark.matches, new_ = await read("klawz", night); if (night !== dark.matches) return; word = new_; draw(); hero.classList.add("live"); run(); } catch (e) { console.warn(e); hero.classList.remove("live"); } named(); root.dispatchEvent(new Event("named")); };
  new ResizeObserver(() => { fit(); if (word) { draw(); run(); } }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); }).observe(canvas);
  document.addEventListener("visibilitychange", run); root.addEventListener("mode", load); still.addEventListener("change", run);
  addEventListener("pointermove", e => { wanted = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  canvas.addEventListener("click", () => { if (!still.matches) play(); }); // once more
  fit(); load();
  };

  if (root.classList.contains("opening")) play();
  name();
})();

// The three tiles lean towards the pointer.
document.querySelectorAll(".cards li").forEach(tile => {
  const lean = (x, y) => { tile.style.setProperty("--px", y); tile.style.setProperty("--py", x); };
  tile.addEventListener("pointermove", e => { const b = tile.getBoundingClientRect(); lean(((e.clientX - b.left) / b.width - .5) * 14, (.5 - (e.clientY - b.top) / b.height) * 12); }, { passive: true });
  tile.addEventListener("pointerleave", () => lean(0, 0));
});
