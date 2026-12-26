// The Utah State Capitol: a granite temple of a building with long rows of Corinthian columns, four gables, and a copper dome on a drum with a ring of columns.
// Its plan and the height of every ledge, gable, roof, terrace and stage of the dome come from the public 2013 laser scan, and the spacing of the columns and windows from openly licensed photos on Wikimedia Commons whose cameras were solved against that scan.
//   node site/scripts/art/utah-capitol.mjs OUT.glb
import { ShapeUtils, Vector2 } from "three";
import { gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, hypot, max, min, round, sin, sqrt } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/utah-capitol.mjs OUT.glb");
const k = kit(), WALL = "flood #dcd9d1", TRIM = "flood #e6e3dc", ROUGH = "flood #cfccc3", BACK = "flood #d3d0c8", FLOOR = "stone #c4c1b8", STEP = "stone #cbc8c0", ROOF = "slate #7b8082", COPPER = "copper #565d58", RIB = "copper #424a45", GREEN = "copper #5a9580", DARK = "copper #3a4139", GLASS = "glass #36434c", FRAME = "paint #2c3335", SKY = "glass #9fb6bd", BRONZE = "paint #3a322a", IRON = "metal #2f3d38", LAMP = "lamp #fff0cf", GOLD = "gold #d9b45a", LOW = -8;
// The shared bar draws its sides facing inward, which gives them the wrong light, so turn them around here.
{ const bar = k.bar; k.bar = (m, ...more) => { const from = k.s.sets.get(m)?.length ?? 0; bar(m, ...more); const p = k.s.sets.get(m); for (let i = from; i < p.length; i += 9) for (let j = 3; j < 6; j++) [p[i + j], p[i + j + 3]] = [p[i + j + 3], p[i + j]]; }; }
/** A flat shape of any outline, seen from above, or from below with `down`. */
const sheet = (m, r, z, down = false) => { const t = ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), []); for (const [a, b, c] of t) { const [p, q, s] = [r[a], r[b], r[c]], up = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]) > 0; const l = up !== down ? [p, q, s] : [p, s, q]; k.tri(m, ...l.map((v) => [...v, z])); } };
const side = (n) => { const d = [-n[1], n[0]], at = (u, o) => [n[0] * o + d[0] * u, n[1] * o + d[1] * u]; return { n, d, at, wall: (m, u0, u1, o, low, high, more) => { const w = k.wall(m, at(u0, o), at(u1, o), low, high, more); return { ...w, u: (v) => v - u0 }; }, box: (m, u, o, w, deep, z0, z1) => { const [x, y] = at(u, o); k.box(m, x, y, n[0] ? deep : w, n[0] ? w : deep, z0, z1); } }; };
const W = side([-1, 0]), E = side([1, 0]), N = side([0, 1]), S = side([0, -1]);
const strip = (w, m, [u0, z0], [u1, z1], wide, o) => { const l = hypot(u1 - u0, z1 - z0) || 1, a = (-(z1 - z0) / l) * wide * 0.5, b = ((u1 - u0) / l) * wide * 0.5; k.quad(m, w.p(u0 - a, z0 - b, o), w.p(u1 - a, z1 - b, o), w.p(u1 + a, z1 + b, o), w.p(u0 + a, z0 + b, o)); };
const rake = (w, m, [u0, z0], [u1, z1], line) => { for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, d]] = [line[i], line[i + 1]]; k.quad(m, w.p(u0, z0 + b, a), w.p(u1, z1 + b, a), w.p(u1, z1 + d, c), w.p(u0, z0 + d, c)); } };

// ---- Heights, as the scan has them. The south plaza is 0 here, and everything moves down to the map's own zero at the end. ----

const LAND = 1.7, FOOT = 6.65, BASE = 8.05, CAP = 19.3, EAVE = 22.3, RAIL = 25.15, FLAT = 21.9;
/** The face of the frieze, counterclockwise. */
const FACE = [[-58.9, -23.9], [-16.2, -23.9], [-16.2, -28.95], [16.2, -28.95], [16.2, -23.9], [58.9, -23.9], [58.9, -16.2], [61.95, -16.2], [61.95, 16.2], [58.9, 16.2], [58.9, 23.9], [18, 23.9], [18, 37], [12.5, 37], [12.5, 37.9], [-12.5, 37.9], [-12.5, 37], [-18, 37], [-18, 23.9], [-58.9, 23.9], [-58.9, 16.2], [-61.95, 16.2], [-61.95, -16.2], [-58.9, -16.2]];

// ---- Columns and their capitals ----

/** One acanthus leaf: it stands at a spot, faces along `d`, and curls over at the tip. */
function leaf(x, y, d, z, high, wide, out) { const t = [-d[1], d[0]], L = [[0, 0, 0.8], [0.12, 0.45, 1], [0.34, 0.8, 0.9], [0.8, 1, 0.62], [1, 0.86, 0.3]].map(([o, h, w]) => [o * out, z + h * high, (w * wide) / 2]), p = ([o, h, w], s) => [x + d[0] * o + t[0] * w * s, y + d[1] * o + t[1] * w * s, h]; for (let i = 0; i + 1 < L.length; i++) k.quad(TRIM, p(L[i], -1), p(L[i], 1), p(L[i + 1], 1), p(L[i + 1], -1)); }
/** A scroll under a corner of a capital, standing in the upright plane that runs along `d`. */
function scroll(x, y, d, z, r, thick) { const t = [-d[1], d[0]], n = 9, p = (i, s, q = r) => { const a = (i / n) * 2 * PI; return [x + d[0] * q * cos(a) + (t[0] * s * thick) / 2, y + d[1] * q * cos(a) + (t[1] * s * thick) / 2, z + q * sin(a)]; }; for (let i = 0; i < n; i++) { k.quad(TRIM, p(i, 1), p(i + 1, 1), p(i + 1, -1), p(i, -1)); for (const s of [-1, 1]) { const c = [x + (t[0] * s * thick * 0.8), y + (t[1] * s * thick * 0.8), z]; s > 0 ? k.tri(TRIM, c, p(i + 1, s), p(i, s)) : k.tri(TRIM, c, p(i, s), p(i + 1, s)); } } }
/** The plate on top, with sides that curve in and cut corners. */
function plate(x, y, h, z0, z1) { const o = []; for (let q = 0; q < 4; q++) { const a = (q * PI) / 2, c = cos(a), s = sin(a); for (const [u, v] of [[-0.88, -1], [-0.45, -0.88], [0, -0.84], [0.45, -0.88], [0.88, -1]]) o.push([x + (u * c - v * s) * h, y + (u * s + v * c) * h]); } const mid = z0 + (z1 - z0) * 0.55, sc = (f) => o.map(([a, b]) => [x + (a - x) * f, y + (b - y) * f]); k.skin(TRIM, [[sc(0.93), z0], [sc(0.96), mid], [o, mid + 0.02], [o, z1]], { base: true }); }
/** A round column of granite drums on an Attic base, with a Corinthian capital. */
function column(x, y, r, z0, z1, { n = 16, leaves = 8, plain = false } = {}) {
  const c = r * 2.3, neck = z1 - c, q = r * 0.86; k.box(TRIM, x, y, r * 2.7, r * 2.7, z0, z0 + r * 0.42);
  k.lathe(TRIM, x, y, [[r * 1.32, z0 + r * 0.42], [r * 1.36, z0 + r * 0.55], [r * 1.3, z0 + r * 0.7], [r * 1.12, z0 + r * 0.76], [r * 1.1, z0 + r * 0.86], [r * 1.18, z0 + r * 0.95], [r * 1.12, z0 + r * 1.05], [r, z0 + r * 1.16]], n, { cap: false });
  const a = z0 + r * 1.16, L = neck - a; k.lathe(WALL, x, y, plain ? [[r, a], [r * 0.985, a + L * 0.4], [q, neck]] : [[r, a], [r, a + L * 0.33], [r * 0.955, a + L * 0.66], [q, neck]], n, { cap: false });
  k.lathe(TRIM, x, y, [[q, neck - 0.02], [q * 1.13, neck + 0.03], [q * 1.13, neck + 0.08], [q * 0.98, neck + 0.12], [q * 0.98, neck + c * 0.62], [q * 1.12, neck + c * 0.78], [q * 1.32, neck + c * 0.87]], n, { cap: false });
  for (const [m, h, from, o] of [[leaves, 0.42, 0.06, 0.34], [leaves, 0.62, 0.08, 0.42]]) for (let i = 0; i < m; i++) { const t = ((i + (h > 0.5 ? 0.5 : 0)) / m) * 2 * PI, d = [cos(t), sin(t)]; leaf(x + d[0] * q * (h > 0.5 ? 0.96 : 1.02), y + d[1] * q * (h > 0.5 ? 0.96 : 1.02), d, neck + c * from, c * h, ((2 * PI * q) / m) * 0.98, r * o); }
  if (!plain) for (const t of [1, 3, 5, 7]) { const d = [cos((t * PI) / 4), sin((t * PI) / 4)]; scroll(x + d[0] * r * 1.42, y + d[1] * r * 1.42, d, neck + c * 0.76, r * 0.27, r * 0.3); k.bar(TRIM, [x + d[0] * r * 0.8, y + d[1] * r * 0.8, neck + c * 0.55], [x + d[0] * r * 1.4, y + d[1] * r * 1.4, neck + c * 0.88], r * 0.22, r * 0.16); }
  plate(x, y, r * (plain ? 1.45 : 1.5), neck + c * 0.87, z1); if (!plain) for (const d of [[1, 0], [0, 1], [-1, 0], [0, -1]]) k.box(TRIM, x + d[0] * r * 1.24, y + d[1] * r * 1.24, r * 0.34, r * 0.34, neck + c * 0.84, z1 - 0.03);
}
/** A flat pilaster on a wall, `o` out from the middle, with the same capital pressed flat. */
function pilaster(f, u, o, wide, deep, z0 = BASE, z1 = CAP, ends = true) {
  const c = 1.23, h = wide / 2, w = f.wall(WALL, u - h, u + h, o, z0, z0 + 0.01), B = (m, a, b, y0, y1, q) => w.block(m, a, b, y0, y1, deep + q, { back: 0 });
  B(TRIM, -0.16, wide + 0.16, z0, z0 + 0.24, 0.16); B(TRIM, -0.12, wide + 0.12, z0 + 0.24, z0 + 0.42, 0.12); B(TRIM, -0.05, wide + 0.05, z0 + 0.42, z0 + 0.6, 0.05); B(WALL, 0, wide, z0 + 0.6, z1 - c, 0); B(TRIM, -0.05, wide + 0.05, z1 - c - 0.03, z1 - c + 0.08, 0.05); B(TRIM, 0, wide, z1 - c, z1 - 0.2, 0.01); B(TRIM, -0.17, wide + 0.17, z1 - 0.18, z1, 0.18);
  const row = (many, z, high, shift, reach) => { for (let i = 0; i < many; i++) { const a = ((i + 0.5 + shift) / many) * wide; if (a > wide + 0.01) continue; leaf(...w.p(a, 0, deep).slice(0, 2), f.n, z, high, (wide / many) * 0.96, reach); } if (ends) for (const s of [0, 1]) for (let q = 0; q < max(1, round(deep / 0.4)); q++) leaf(...w.p(s * wide, 0, deep * ((q + 0.5) / max(1, round(deep / 0.4)))).slice(0, 2), s ? f.d : f.d.map((v) => -v), z, high, min(0.4, deep), reach * 0.8); }; row(3, z1 - c + 0.07, 0.48, 0, 0.17); row(3, z1 - c + 0.12, 0.72, -0.5 + 0.5, 0.24);
  for (const s of [0, 1]) scroll(...w.p(s * wide + (s ? 0.05 : -0.05), 0, deep + 0.08).slice(0, 2), f.d, z1 - 0.38, 0.15, 0.2);
}
/** Small turned posts between a low sill and a handrail. */
function rail(a, b, z, high = 1.05, { every = 0.46, wide = 0.3, m = TRIM, n = 5 } = {}) {
  const l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) return; const P = (t, h) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l, z + h]; k.bar(m, P(0, 0.07), P(l, 0.07), wide, 0.14); k.bar(m, P(0, high - 0.1), P(l, high - 0.1), wide + 0.06, 0.2);
  const many = max(1, round(l / every)), h = high - 0.34; for (let i = 0; i < many; i++) { const [x, y] = P(((i + 0.5) / many) * l, 0), g = z + 0.14; k.lathe(m, x, y, [[0.095, g], [0.06, g + h * 0.14], [0.12, g + h * 0.4], [0.055, g + h * 0.8], [0.095, g + h]], n, { cap: false }); }
}

// ---- The rough stone base, with its windows and doors ----

const dressed = { glass: GLASS, frame: FRAME, jamb: TRIM, bars: 2, rows: 1, bar: 0.1, deep: 0.45 };
/** A stretch of the base. `holes` are spots of windows, and `doors` of doors. */
function base(f, u0, u1, o, holes = [], doors = []) {
  const w = f.wall(ROUGH, u0, u1, o, LOW, FOOT - 0.35), at = [...holes, ...doors].map((v) => w.u(v)).sort((a, b) => a - b); for (const v of holes) w.window(w.u(v), 2.75, 5.25, 2.05, dressed); for (const v of doors) { w.window(w.u(v), LAND + 0.05, 5.25, 2.2, { ...dressed, frame: BRONZE, rows: 2, deep: 0.6, bar: 0.14 }); }
  w.done(); w.block(WALL, -0.02, w.long + 0.02, LOW, 2.25, 0.3);
  // Blocks with a rough face, in four courses, around the openings.
  const edges = [0, ...at.flatMap((v) => [v - 1.15, v + 1.15]), w.long]; for (let i = 0; i + 1 < edges.length; i += 2) for (let c = 0; c < 4; c++) { const [a, b] = [edges[i] + 0.03, edges[i + 1] - 0.03], z = 2.29 + c * 0.76, many = max(1, round((b - a) / 1.5)); for (let j = 0; j < many; j++) { const [p, q] = [j, j + 1].map((v) => a + ((b - a) * v) / many), e = 0.07 + 0.05 * abs(sin(p * 12.7 + c * 5.1 + u0)); if (q - p > 0.2) { const m = [(p + q) / 2 + 0.2 * sin(p * 9), z + 0.36 + 0.12 * cos(p * 7)], r = [[p + 0.04, z + 0.03], [q - 0.04, z + 0.03], [q - 0.04, z + 0.71], [p + 0.04, z + 0.71]]; r.forEach((s, v) => k.tri(ROUGH, w.p(...m, e + 0.03), w.p(...s, e * 0.4), w.p(...r[(v + 1) % 4], e * 0.4))); } } }
  for (const v of at) w.block(TRIM, v - 1.35, v + 1.35, 5.28, 5.9, 0.12); return w;
}
const step = 4.35, bays = Array.from({ length: 10 }, (_, i) => 17.97 + i * step), between = bays.slice(0, 9).map((v) => v + step / 2), eight = Array.from({ length: 8 }, (_, i) => (i - 3.5) * 4.31), seven = Array.from({ length: 7 }, (_, i) => (i - 3) * 4.31), three = [-8.62, -4.31, 0, 4.31, 8.62];
const P = 0.45; // How far the base stands out past the frieze.
for (const s of [-1, 1]) { const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]); base(S, ...o(16.2 + P, 58.9 + P), 23.9 + P, between.slice(s > 0 ? 0 : 0).map((v) => v * s)); base(N, ...o(18 + P, 58.9 + P), 23.9 + P, bays.slice(1, 9).map((v) => (v + step / 2) * s)); base(N, ...o(12.5, 18 + P), 37 + P, [15.4 * s]); const t = side([s, 0]), y = [37, 37.9 + P].map((v) => v * t.d[1]); base(t, min(...y), max(...y), 12.5 + P); const z = [23.9, 28.95 + P].map((v) => -v * t.d[1]); base(t, min(...z), max(...z), 16.2 + P); }
base(S, -16.2 - P, 16.2 + P, 28.95 + P);
for (const f of [W, E]) { base(f, -16.2 - P, 16.2 + P, 61.95 + P, [-12.93, -8.62, 8.62, 12.93], [-4.31, 0, 4.31]); for (const s of [-1, 1]) { const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]); base(f, ...o(16.2, 23.9 + P), 58.9 + P, [20.1 * s]); const t = side([0, f.d[1] * s]), e = [58.9, 61.95 + P].map((v) => v * f.n[0] * t.d[0]); base(t, min(...e), max(...e), 16.2 + P); } }
base(N, -12.5 - P, 12.5 + P, 37.9 + P, [-8.62, 8.62], [-4.31, 0, 4.31]);
for (const s of [-1, 1]) { const t = side([s, 0]), e = [23.9, 37 + P].map((v) => v * t.d[1]); base(t, min(...e), max(...e), 18 + P, [26.6, 30.5, 34.4].map((v) => v * t.d[1])); }
k.molding(TRIM, k.inset(FACE, -P), [[0, 5.95], [0.1, 6], [0.1, 6.25], [0.34, 6.4], [0.34, 6.62], [-0.05, 6.66]]);
sheet(FLOOR, k.inset(FACE, -P + 0.02), FOOT);

// ---- Walls behind the columns, and pilasters ----

/** A tall wall with three rows of windows. */
function storeys(f, us, u0, u1, o, { doors = [] } = {}) {
  const w = f.wall(BACK, u0, u1, o, FOOT, CAP + 0.4), g = { ...dressed, deep: 0.4 }; for (const v of us) { const u = w.u(v); if (doors.includes(v)) { w.window(u, FOOT + 0.35, 10.55, 2.3, { ...g, glass: GLASS, frame: BRONZE, bars: 2, rows: 3, deep: 0.7, bar: 0.15 }); for (const q of [-1, 1]) for (const z of [7.7, 9.2]) { const a = u + q * 0.55; for (const [i, j] of [[1, 1], [1, -1]]) strip(w, BRONZE, [a - i * 0.4, z - j * 0.6], [a + i * 0.4, z + j * 0.6], 0.07, -0.6); } } else w.window(u, 7.95, 10.5, 2.05, g); w.window(u, 11.5, 14.45, 2.05, g); w.window(u, 16.45, 18.5, 2.05, g); }
  w.done(); for (const v of us) { const u = w.u(v); if (!doors.includes(v)) w.block(TRIM, u - 1.25, u + 1.25, 7.65, 7.93, 0.1); for (const z of [11.2, 16.2]) w.block(TRIM, u - 1.25, u + 1.25, z, z + 0.26, 0.12); for (const z of [14.5]) w.block(TRIM, u - 1.2, u + 1.2, z, z + 0.24, 0.07); }
  w.course(TRIM, 0, w.long, [[0, 10.7], [0.06, 10.76], [0.06, 10.98], [0, 11.02]]); return w;
}
for (const s of [-1, 1]) {
  const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
  storeys(S, between.map((v) => v * s), ...o(15.9, 56.25), 20.9); for (const v of bays) column(v * s, -23.15, 0.535, BASE, CAP); pilaster(S, s * 58.6, 23.05, 1.2, 0.72);
  storeys(N, bays.slice(1, 9).map((v) => (v + step / 2) * s), ...o(17.6, 58.6), 23.15); for (const v of bays.slice(1)) pilaster(N, s * v, 23.15, 1.05, 0.42); pilaster(N, s * 58.45, 23.15, 1.05, 0.6); pilaster(N, s * 18.75, 23.15, 0.9, 0.3);
  storeys(N, [14.7 * s], ...o(11.9, 17.7), 36.25); pilaster(N, s * 17.25, 36.25, 1.05, 0.6);
  { const e = [56.2, 58.3].map((v) => v * s), w = S.wall(BACK, min(...e), max(...e), -22.5, FOOT, CAP + 0.4); w.done(); }
  const t = side([s, 0]), y = [23, 36.6].map((v) => v * t.d[1]); storeys(t, [26.6, 30.5, 34.4].map((v) => v * t.d[1]), min(...y), max(...y), 17.25); for (const v of [24.6, 28.55, 32.45, 36.3]) pilaster(t, v * t.d[1], 17.25, 1.05, 0.55);
}
storeys(N, three, -12.2, 12.2, 37.1); for (const v of [-10.85, -6.47, -2.16, 2.16, 6.47, 10.85]) pilaster(N, v, 37.1, 1.15, 0.6);
for (const f of [W, E]) {
  storeys(f, seven, -15.6, 15.6, 58.9); for (const v of eight) column(...f.at(v, 61.2), 0.535, BASE, CAP);
  for (const s of [-1, 1]) { const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]); storeys(f, [s * 18.6], ...o(15.5, f.d[1] * s > 0 ? 22.5 : 20.95), 56.2); for (const v of [18, 22.15]) column(...f.at(v * s, 58.15), 0.535, BASE, CAP); pilaster(f, s * 23.2, 57.9, 1.2, 0.95); pilaster(f, s * 15.9, 57.4, 1, 1.4); const t = side([0, f.d[1] * s]), e = [56.2, 58.9].map((v) => v * f.n[0] * t.d[0]), q = t.wall(BACK, min(...e), max(...e), 15.6, FOOT, CAP + 0.4); q.done(); }
}
// The south porch: eight columns before three bronze doors under one long ledge.
storeys(S, seven, -16.2, 16.2, 20.9, { doors: [-4.31, 0, 4.31] }); for (const v of eight) column(v, -28.2, 0.535, BASE, CAP);
{ const w = S.wall(BACK, -16.2, 16.2, 20.9, 0, 0.01), c = 16.2; w.block(TRIM, c - 6.2, c + 6.2, 10.72, 10.95, 0.5); w.block(TRIM, c - 6.4, c + 6.4, 10.95, 11.2, 0.7); for (const u of [-5.95, -2.15, 2.15, 5.95]) w.block(TRIM, c + u - 0.2, c + u + 0.2, 9.9, 10.75, 0.42, { lean: -0.2 }); for (const u of [-6.45, 6.45]) { const [x, y] = w.p(c + u, 0, 0.3); k.lathe(IRON, x, y, [[0.05, 8.9], [0.13, 9.1], [0.05, 9.2]], 8); k.lathe(LAMP, x, y, [[0.12, 9.2], [0.2, 9.4], [0.17, 9.6], [0.04, 9.7]], 8); } }
for (const s of [-1, 1]) { pilaster(S, s * 15.6, 21.6, 1.1, 1.6); const t = side([s, 0]), y = [-20.9, -23.4].map((v) => v * t.d[1]), q = t.wall(BACK, min(...y), max(...y), 16.15, FOOT, CAP + 0.4); q.done(); const i = side([-s, 0]), z = [-20.9, -23.4].map((v) => v * i.d[1]); i.wall(BACK, min(...z), max(...z), -15.2, FOOT, CAP + 0.4).done(); }

// ---- The band above the columns, with its ledge, and the open railing on the roof ----

sheet(WALL, k.inset(FACE, 0.02), CAP, true);
k.molding(WALL, FACE, [[0, CAP], [0, 19.6], [0.05, 19.6], [0.05, 19.95], [0.1, 19.95], [0.1, 20.2], [0.2, 20.3], [0.2, 20.38], [0, 20.42], [0, 21.2], [0.1, 21.26], [0.16, 21.3]]);
k.molding(TRIM, FACE, [[0.16, 21.3], [0.16, 21.55], [0.34, 21.6], [0.34, 21.72], [1, 21.74], [1, 21.98], [1.05, 22], [1.2, 22.18], [1.22, 22.3], [-0.2, 22.42]]);
const each = (ring, run) => ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]), w = k.wall(WALL, a, b, 0, 0.01); run(w, l, i); });
each(FACE, (w, l) => { const many = max(1, round(l / 0.36)); for (let i = 0; i < many; i++) { const u = ((i + 0.5) / many) * l; w.block(TRIM, u - 0.1, u + 0.1, 21.33, 21.53, 0.3, { back: 0.12 }); } const some = max(1, round(l / 0.88)); for (let i = 0; i < some; i++) { const u = ((i + 0.5) / some) * l; w.block(TRIM, u - 0.15, u + 0.15, 21.52, 21.74, 0.92, { back: 0.3, lean: 0 }); } });
/** A wreath on the frieze. */
const wreath = (w, u) => { const n = 12, p = (r, i) => [u + r * cos((i / n) * 2 * PI), 20.82 + r * sin((i / n) * 2 * PI)]; for (let i = 0; i < n; i++) for (const [a, b, c, d] of [[0.3, 0, 0.25, 0.09], [0.25, 0.09, 0.16, 0.09], [0.16, 0.09, 0.12, 0]]) k.quad(TRIM, w.p(...p(a, i), b), w.p(...p(a, i + 1), b), w.p(...p(c, i + 1), d), w.p(...p(c, i), d)); };
const frieze = (f, o) => f.wall(WALL, -60, 60, o, 0, 0.01), FONT = { A: "0026 2640 1232", E: "4000 0006 0646 0333", F: "0006 0646 0333", H: "0006 4046 0343", O: "1030 3041 4145 4536 3616 1605 0501 0110", S: "4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001", T: "2026 0646", U: "0601 0110 1030 3041 4146" };
for (const [f, o, wide] of [[S, 28.95, eight], [W, 61.95, eight], [E, 61.95, eight], [N, 37.9, [-10.85, -6.47, 6.47, 10.85]]]) {
  const w = frieze(f, o); for (const v of wide) if (abs(v) > 5) wreath(w, 60 + v); w.block(TRIM, 60 - 5.7, 60 + 5.7, 20.44, 20.5, 0.06); w.block(TRIM, 60 - 5.7, 60 + 5.7, 21.14, 21.2, 0.06);
  let x = 60 - 4.1; for (const c of "STATE OF UTAH") { if (c === " ") { x += 0.55; continue; } for (const q of FONT[c].split(" ")) { const [a, b, d, e] = [...q].map(Number), s = 0.078; strip(w, "paint #8f8b80", [x + a * s, 20.59 + b * s], [x + d * s, 20.59 + e * s], 0.085, 0.02); } x += 0.72; } for (const s of [-1, 1]) { const u = 60 + s * 4.95; w.block(TRIM, u - 0.09, u + 0.09, 20.73, 20.91, 0.07); }
}
for (const s of [-1, 1]) { const a = frieze(S, 23.9), b = frieze(N, 23.9); for (const v of bays) { wreath(a, 60 + v * s); if (v > 19.5) wreath(b, 60 + v * s); } for (const f of [W, E]) for (const v of [18, 22.15]) wreath(frieze(f, 58.9), 60 + v * s); }
/** The gables: a plain field, a sloping ledge with blocks under it, and the roof behind. */
const HALF = 17.4;
for (const [f, o, half, back] of [[S, 28.95, HALF, 24], [W, 61.95, HALF, 56], [E, 61.95, HALF, 56], [N, 37.9, 13.6, 33]]) {
  const top = f === N ? 26.35 : 27.1, w = f.wall(WALL, -half, half, o, 0, 0.01), c = half, z0 = EAVE - 0.05; k.tri(WALL, w.p(0.5, z0 - 0.2, -0.05), w.p(2 * half - 0.5, z0 - 0.2, -0.05), w.p(c, top - 0.3, -0.05));
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [[0.2, z0], [c, top]] : [[c, top], [2 * half - 0.2, z0]]; rake(w, TRIM, a, b, [[-0.06, -1], [0.08, -0.95], [0.08, -0.72], [0.3, -0.68], [0.3, -0.58], [1, -0.56], [1, -0.3], [1.2, -0.12], [1.22, 0], [0, 0.03]]);
    const many = round(half / 0.88); for (let i = 1; i < many; i++) { const t = i / many, u = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (z - 0.8 < z0) continue; w.block(TRIM, u - 0.15, u + 0.15, z - 0.8, z - 0.55, 0.92, { back: 0 }); for (const d of [-0.22, 0.22]) w.block(TRIM, u + d - 0.09, u + d + 0.09, z - 0.93, z - 0.74, 0.26, { back: 0 }); }
    const p = (u, q, z) => [...f.at(u, q), z], [A, B, C, D] = [p(s * half, o, z0 + 0.02), p(s * half, back, z0 + 0.02), p(0, back, top + 0.02), p(0, o, top + 0.02)]; s < 0 ? k.quad(ROOF, A, D, C, B) : k.quad(ROOF, B, C, D, A);
    // The solid blocks beside the gable.
    f.box(TRIM, s * (half - 3.4), o - 2.6, 5.4, 1.7, FLAT, RAIL + 0.15); f.box(TRIM, s * (half - 3.4), o - 2.6, 5.7, 2, RAIL + 0.15, RAIL + 0.4);
  }
}
/** The parapet: a solid foot, then turned posts between pedestals. */
function parapet(a, b, spots) { const l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (t) => [a[0] + d[0] * t, a[1] + d[1] * t], turn = (Math.atan2(d[1], d[0]) * 180) / PI, c = at(l / 2); k.prism(WALL, rect(...c, l, 0.6, turn), FLAT, 23.55); k.prism(TRIM, rect(...c, l, 0.76, turn), 23.55, 23.72, { base: true }); const p = [0, ...spots, l]; for (const t of p) { k.prism(WALL, rect(...at(t), 0.95, 0.72, turn), 23.7, RAIL - 0.2); k.prism(TRIM, rect(...at(t), 1.1, 0.88, turn), RAIL - 0.2, RAIL, { base: true }); } for (let i = 0; i + 1 < p.length; i++) if (p[i + 1] - p[i] > 1.4) rail(at(p[i] + 0.48), at(p[i + 1] - 0.48), 23.72, 1.3, { every: 0.5, n: 5 }); }
for (const s of [-1, 1]) {
  parapet([s * 58.4, -23.4], [s * 16.4, -23.4], bays.slice(1).reverse().map((v) => 58.4 - v)); parapet([s * 58.4, 23.4], [s * 18, 23.4], bays.slice(1).reverse().map((v) => 58.4 - v)); parapet([s * 58.4, -23.4], [s * 58.4, -16], []); parapet([s * 58.4, 23.4], [s * 58.4, 16], []);
  parapet([s * 17.5, 23.4], [s * 17.5, 36.5], [4.4, 8.8]); parapet([s * 17.5, 36.5], [s * 13.4, 36.5], []); k.box(WALL, s * 57.8, -22.8, 2, 2, FLAT, RAIL + 0.25); k.box(WALL, s * 57.8, 22.8, 2, 2, FLAT, RAIL + 0.25);
}

// ---- The roofs, with long skylights ----

sheet(ROOF, k.inset(FACE, 0.3), FLAT);
/** A long low roof with a ridge: walls, slopes, and panes of glass with ribs between them. */
function skylight(f, half, near, far, eave, top, { glass = true } = {}) { const p = (u, o, z) => [...f.at(u, o), z], l = far - near; f.box(WALL, 0, (near + far) / 2, half * 2 - 0.3, l - 0.1, FLAT, eave); for (const s of [-1, 1]) { const q = (t, o, up = 0) => p(s * half * (1 - t), o, eave + (top - eave) * t + up), face = (m, t0, t1, a, b, up) => (s > 0 ? k.quad(m, q(t0, a, up), q(t1, a, up), q(t1, b, up), q(t0, b, up)) : k.quad(m, q(t0, b, up), q(t1, b, up), q(t1, a, up), q(t0, a, up))); face(ROOF, 0, 1, near, far, 0); if (glass) { face(SKY, 0.3, 0.92, near + 0.8, far - 0.8, 0.06); for (let o = near + 0.8; o <= far - 0.7; o += (l - 1.6) / round((l - 1.6) / 1.7)) k.bar(ROOF, q(0.29, o, 0.1), q(0.93, o, 0.1), 0.14, 0.1); for (const t of [0.3, 0.6, 0.92]) k.bar(ROOF, q(t, near + 0.8, 0.1), q(t, far - 0.8, 0.1), 0.14, 0.1); } else for (let o = near + 0.6; o < far; o += 0.7) k.bar(ROOF, q(0, o, 0.05), q(1, o, 0.05), 0.05, 0.08); } const ends = f.wall(WALL, -half, half, far - 0.05, 0, 0.01); k.tri(WALL, ends.p(0, eave), ends.p(2 * half, eave), ends.p(half, top)); k.bar(ROOF, p(0, near, top + 0.05), p(0, far, top + 0.05), 0.4, 0.14); }
for (const f of [W, E]) { skylight(f, 17.3, 16.5, 39.5, 23.6, 28.95); skylight(f, 11.4, 39, 53, 22.7, 26.65); } skylight(N, 7.6, 16.5, 35.5, 22.8, 26.2, { glass: false });

// ---- The dome ----

{ const q = rect(0, 0, 34, 34); k.prism(WALL, q, FLAT, 29.6); k.molding(TRIM, q, [[0, 29.2], [0.12, 29.3], [0.4, 29.5], [0.4, 29.75], [0, 29.8]]); k.skin(ROOF, [[k.inset(q, -0.3), 29.75], [rect(0, 0, 31, 31), 30.2]]);
  for (const f of [W, E, N, S]) { const w = f.wall(WALL, -17, 17, 17, 0, 0.01); for (const u of [12, 22]) { w.block("paint #4b4f50", u - 2.1, u + 2.1, 26.6, 28.9, 0.03); for (let z = 26.7; z < 28.8; z += 0.3) w.block("paint #6a6f70", u - 2.1, u + 2.1, z, z + 0.1, 0.1); for (const [a, b, c, d] of [[u - 2.3, u + 2.3, 28.9, 29.1], [u - 2.3, u + 2.3, 26.4, 26.6]]) w.block(TRIM, a, b, c, d, 0.12); } }
  const ring = (m, line, n = 72, o = { cap: false }) => k.lathe(m, 0, 0, line, n, o), spots = (many, r, shift = 0) => Array.from({ length: many }, (_, i) => { const a = ((i + shift) / many) * 2 * PI; return [r * cos(a), r * sin(a), a]; });
  ring(WALL, [[16.1, 30.1], [16.1, 30.6], [15.8, 30.75], [15.75, 33.7], [15.95, 33.85], [16.05, 34.05], [16.05, 34.25], [14.9, 34.35], [11.9, 34.36]]);
  // The wall behind the ring of columns, with twelve windows under curved hoods.
  const R = 11.95, flat = 24, half = R * Math.tan(PI / flat); for (let i = 0; i < flat; i++) { const a = (i / flat) * 2 * PI, n = [cos(a), sin(a)], t = [-n[1], n[0]], w = k.wall(BACK, [n[0] * R - t[0] * half, n[1] * R - t[1] * half], [n[0] * R + t[0] * half, n[1] * R + t[1] * half], 34.3, 43.6); if (i % 2 === 0) { w.window(half, 36.1, 39.9, 1.5, { ...dressed, bars: 3, rows: 5, bar: 0.07, frame: "paint #e8e6df", deep: 0.35 }); for (const s of [-1, 1]) w.block(TRIM, half + s * 0.95 - 0.16, half + s * 0.95 + 0.16, 35.8, 40.4, 0.1); w.block(TRIM, half - 1.3, half + 1.3, 40.35, 40.55, 0.32); for (let j = 0; j < 8; j++) { const [p, q] = [j, j + 1].map((v) => { const b = PI - (v / 8) * PI; return [half + 1.25 * cos(b), 40.55 + 0.62 * sin(b)]; }); k.bar(TRIM, w.p(...p, 0.16), w.p(...q, 0.16), 0.2, 0.34); k.tri(TRIM, w.p(half, 40.5, 0.06), w.p(...q, 0.06), w.p(...p, 0.06)); } w.block(TRIM, half - 1.2, half + 1.2, 35.6, 35.82, 0.18); } else { for (const [z0, z1] of [[36, 40.4]]) { w.block(TRIM, half - 0.8, half + 0.8, z0, z0 + 0.1, 0.06); w.block(TRIM, half - 0.8, half + 0.8, z1, z1 + 0.1, 0.06); for (const s of [-1, 1]) w.block(TRIM, half + s * 0.8 - 0.05, half + s * 0.8 + 0.05, z0, z1 + 0.1, 0.06); } } w.done(); }
  for (const [x, y, a] of spots(24, 14.1, 0.5)) { k.prism(WALL, rect(x, y, 1.15, 1.15, (a * 180) / PI), 34.3, 35.25); column(x, y, 0.44, 35.25, 43.3, { n: 12, leaves: 7, plain: true }); }
  for (const [i, [x, y, a]] of spots(24, 14.2).entries()) { void i; const t = [-sin(a), cos(a)]; rail([x - t[0] * 1.25, y - t[1] * 1.25], [x + t[0] * 1.25, y + t[1] * 1.25], 34.35, 0.85, { every: 0.42, wide: 0.24, n: 5 }); k.lathe(LAMP, 13 * cos(a), 13 * sin(a), [[0.02, 42.7], [0.16, 42.85], [0.16, 43], [0.05, 43.12]], 7); }
  ring(WALL, [[12.2, 43.3], [13.5, 43.3], [14.75, 43.3], [14.75, 43.75], [14.85, 43.78], [14.85, 44.05], [14.75, 44.1], [14.75, 44.65]]); ring(TRIM, [[14.75, 44.65], [14.9, 44.75], [14.9, 44.92], [15.3, 44.98], [15.3, 45.2], [15.45, 45.35], [15.45, 45.5], [14.9, 45.62], [13.9, 45.65], [12, 45.66]]); for (const [x, y, a] of spots(96, 15.05)) k.box(TRIM, x, y, 0.34, 0.2, 44.78, 45, (a * 180) / PI);
  { const r = 14.5, n = 24; for (const [x, y, a] of spots(n, r, 0.5)) { k.prism(WALL, rect(x, y, 0.6, 0.75, (a * 180) / PI), 45.6, 46.95); k.prism(TRIM, rect(x, y, 0.75, 0.9, (a * 180) / PI), 46.95, 47.12, { base: true }); } for (const [x, y, a] of spots(n, r * cos(PI / n))) { const t = [-sin(a), cos(a)]; rail([x - t[0] * 1.5, y - t[1] * 1.5], [x + t[0] * 1.5, y + t[1] * 1.5], 45.65, 1.35, { every: 0.43, wide: 0.26, n: 5 }); } }
  // The attic, with 24 square windows between flat piers.
  const Q = 12.05, h = Q * Math.tan(PI / 24); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI, n = [cos(a), sin(a)], t = [-n[1], n[0]], w = k.wall(WALL, [n[0] * Q - t[0] * h, n[1] * Q - t[1] * h], [n[0] * Q + t[0] * h, n[1] * Q + t[1] * h], 45.6, 51.2); w.window(h, 48.2, 49.95, 1.15, { ...dressed, frame: "paint #e8e6df", bars: 3, rows: 2, bar: 0.07, deep: 0.28 }); w.done(); for (const s of [0.24, 2 * h - 0.24]) w.block(TRIM, s - 0.24, s + 0.24, 47.3, 50.6, 0.12); w.block(TRIM, h - 0.75, h + 0.75, 47.95, 48.15, 0.14); w.block(TRIM, h - 0.75, h + 0.75, 50, 50.16, 0.1); w.block(TRIM, 0, 2 * h, 47.1, 47.3, 0.14); }
  ring(TRIM, [[12.1, 50.6], [12.25, 50.7], [12.25, 51.1], [12.5, 51.2], [12.55, 51.4], [12.95, 51.45], [12.95, 51.65], [13.1, 51.85], [13.05, 52], [12.1, 52.1], [11.75, 52.15], [11.7, 53.2], [11.75, 53.35], [11.2, 53.5]]); for (const [x, y, a] of spots(96, 12.75)) k.box(TRIM, x, y, 0.3, 0.18, 51.28, 51.46, (a * 180) / PI);
  // Scrolls with small urns around the dome's foot, and swags between them.
  for (const [x, y, a] of spots(24, 11.95, 0.5)) { const d = [cos(a), sin(a)], g = (a * 180) / PI; k.prism(TRIM, rect(x, y, 0.7, 0.62, g), 52.05, 53.3); scroll(x + d[0] * 0.38, y + d[1] * 0.38, d, 52.45, 0.34, 0.5); scroll(x + d[0] * 0.1, y + d[1] * 0.1, d, 53.25, 0.24, 0.44); k.lathe(TRIM, x - d[0] * 0.1, y - d[1] * 0.1, [[0.2, 53.3], [0.12, 53.45], [0.27, 53.7], [0.22, 53.95], [0.08, 54.1], [0.02, 54.3]], 8); }
  for (let i = 0; i < 24; i++) { const p = (t) => { const a = ((i + 0.5 + t) / 24) * 2 * PI, r = 11.85; return [r * cos(a), r * sin(a), 53 - 0.42 * sin(t * PI)]; }; for (let j = 1; j < 7; j++) k.bar(TRIM, p(j / 8), p((j + 1) / 8), 0.17, 0.17); }
  const shape = (z) => 10.95 * sqrt(max(0, 1 - ((z - 53) / 12.8) ** 2)), up = Array.from({ length: 15 }, (_, i) => 53 + 12.25 * sin(((i / 14) * PI) / 2)); ring(COPPER, [[10.98, 52.9], ...up.map((z) => [shape(z), z])], 96);
  for (const [i, [, , a]] of spots(48, 1, 0.25).entries()) { const e = a + (i % 2 ? -0.034 : 0.034), z = up.filter((_, j) => j % 2 === 0); for (let j = 0; j + 1 < z.length; j++) { const p = (v) => [shape(v) * cos(e) * 1.004, shape(v) * sin(e) * 1.004, v + 0.03]; k.bar(RIB, p(z[j]), p(z[j + 1]), 0.13 - j * 0.008, 0.2); } }
  // The lantern: a green gallery, a small round temple with eight openings, and a ball that shines at night.
  ring(GREEN, [[3.5, 65], [3.7, 65.3], [3.3, 65.6], [3.2, 66.3], [3.45, 66.5], [3.6, 66.75], [3.6, 66.95], [2.4, 67]], 32); for (const [x, y] of spots(8, 3.35, 0.5)) { k.box(GREEN, x, y, 0.4, 0.4, 66.9, 68.35); k.lathe(GREEN, x, y, [[0.1, 68.35], [0.17, 68.5], [0.02, 68.75]], 6); } for (const [x, y, a] of spots(8, 3.12)) { const t = [-sin(a), cos(a)]; rail([x - t[0] * 1.1, y - t[1] * 1.1], [x + t[0] * 1.1, y + t[1] * 1.1], 66.95, 1.25, { every: 0.36, wide: 0.2, m: GREEN, n: 5 }); }
  ring(TRIM, [[2.2, 66.9], [2.2, 68.3], [1.95, 68.4], [0.9, 68.4]], 32); ring(LAMP, [[0.95, 68.3], [0.95, 71.2]], 16); for (const [x, y, a] of spots(8, 1.75, 0.5)) { k.prism(TRIM, rect(x, y, 0.55, 0.5, (a * 180) / PI), 68.35, 71.3); const c = [cos(a), sin(a)]; k.lathe(TRIM, x + c[0] * 0.38, y + c[1] * 0.38, [[0.17, 68.4], [0.14, 68.6], [0.12, 71], [0.2, 71.25]], 8); } for (const [x, y, a] of spots(8, 1.8)) k.prism(TRIM, rect(x, y, 0.3, 0.9, (a * 180) / PI), 70.8, 71.3, { base: true });
  ring(GREEN, [[2, 71.25], [2.25, 71.35], [2.25, 71.6], [2.5, 71.75], [2.5, 71.95], [1.9, 72.05]], 32); ring(DARK, [[2, 72], [1.95, 72.7], [1.7, 73.3], [1.2, 73.8], [0.6, 74.1], [0.42, 74.3], [0.4, 74.75], [0.55, 74.9], [0.3, 75.1]], 24); for (const [x, y] of spots(8, 2.1, 0.5)) k.lathe(DARK, x, y, [[0.16, 72], [0.28, 72.3], [0.2, 72.7], [0.04, 73]], 7);
  k.lathe(LAMP, 0, 0, Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + (i / 8) * PI; return [max(0.05, 0.62 * cos(a)), 75.65 + 0.62 * sin(a)]; }), 16); ring(GOLD, [[0.64, 75.6], [0.67, 75.65], [0.64, 75.7]], 16); k.lathe(GOLD, 0, 0, [[0.09, 76.2], [0.03, 76.6]], 6); }
// Warm lights on the ceiling behind the columns.
const bulb = (x, y) => k.lathe(LAMP, x, y, [[0.02, 18.85], [0.2, 18.95], [0.24, 19.1], [0.12, 19.3]], 8);
for (const s of [-1, 1]) { for (const v of between) bulb(s * v, -21.9); for (const v of seven) bulb(s * 60, v); } for (const v of seven) bulb(v, -25.4);
// Railings between the columns.
for (const s of [-1, 1]) { const ped = (x, y) => { k.box(WALL, x, y, 1.42, 1.42, FOOT, BASE - 0.12); k.box(TRIM, x, y, 1.52, 1.52, BASE - 0.12, BASE); }; for (const v of bays) ped(s * v, -23.15); for (const v of eight) { ped(s * 61.2, v); if (s > 0) ped(v, -28.2); } for (const v of [18, 22.15]) for (const t of [-1, 1]) ped(s * 58.15, v * t); k.box(WALL, s * 58.6, -23.2, 1.7, 1.6, FOOT, BASE);
  for (let i = 0; i + 1 < bays.length; i++) rail([s * (bays[i] + 0.74), -23.4], [s * (bays[i + 1] - 0.74), -23.4], FOOT, 1.15); for (let i = 0; i < 7; i++) rail([s * 61.45, eight[i] + 0.74], [s * 61.45, eight[i + 1] - 0.74], FOOT, 1.15); for (const t of [-1, 1]) rail([s * 58.4, t * 18.74], [s * 58.4, t * 21.4], FOOT, 1.15); for (const [a, b] of [[0, 1], [6, 7]]) if (s > 0) rail([eight[a] + 0.74, -28.4], [eight[b] - 0.74, -28.4], FOOT, 1.15); }

// ---- The great south steps ----

const LAMPS = [];
{ const flight = (half, y0, z0, y1, z1) => { const many = round((z0 - z1) / 0.17), run = (y0 - y1) / many, rise = (z0 - z1) / many; for (let i = 0; i < many; i++) { const y = y0 - i * run, z = z0 - i * rise; k.quad(STEP, [-half, y - run, z - rise], [half, y - run, z - rise], [half, y, z - rise], [-half, y, z - rise]); k.quad(TRIM, [-half, y, z - rise], [half, y, z - rise], [half, y, z], [-half, y, z]); } for (const s of [-1, 1]) for (let i = 0; i < many; i++) { const y = y0 - i * run, z = z0 - i * rise, a = [s * half, y - run], b = [s * half, y]; s > 0 ? k.quad(STEP, [...a, LOW], [...b, LOW], [...b, z - rise], [...a, z - rise]) : k.quad(STEP, [...b, LOW], [...a, LOW], [...a, z - rise], [...b, z - rise]); } };
  sheet(STEP, [[-15.6, -31.2], [15.6, -31.2], [15.6, -28], [-15.6, -28]], 6.98); flight(9.9, -31.2, 6.98, -37.2, 4.2); sheet(STEP, [[-9.9, -38.7], [9.9, -38.7], [9.9, -37.2], [-9.9, -37.2]], 4.2); flight(9.9, -38.7, 4.2, -42.4, 2.45); sheet(STEP, [[-16.6, -43.6], [16.6, -43.6], [16.6, -42.4], [-16.6, -42.4]], 2.45); flight(16.6, -43.6, 2.45, -49.2, 0);
  for (const s of [-1, 1]) { const b = (x0, x1, y0, y1, z) => { const r = rect((s * (x0 + x1)) / 2, (y0 + y1) / 2, x1 - x0, abs(y1 - y0)); k.prism(WALL, r, LOW, z - 0.3); k.molding(TRIM, r, [[0, z - 0.5], [0.1, z - 0.45], [0.22, z - 0.28], [0.22, z], [-0.2, z]]); k.flat(TRIM, k.inset(r, 0.1), z); }; b(9.9, 16.2, -31, -37.2, 7.05); b(9.9, 16.2, -37.2, -42.4, 4.75); b(16.6, 19.6, -39.6, -43.8, 1.6);
    k.box(TRIM, s * 12, -40.3, 1.7, 1.7, 4.75, 5.05); LAMPS.push([s * 18, -41.7, 1.6]); // The arch where the drive goes under the steps.
    const w = side([s, 0]).wall(WALL, ...[-37, -31.2].map((v) => v * s).sort((p, q) => p - q), 16.21, 0, 6.3); w.window(w.long / 2, 0.55, 2.9, 3.9, { arch: "round", rise: 0.55, deep: 1.5, glass: "paint #2a2c2c", frame: TRIM, jamb: WALL, bars: 1, hood: 0.1, hoodOf: TRIM, hoodWide: 0.3 }); w.done();
    for (const x of [3.3, 9.5]) for (const [y0, z0, y1, z1] of [[-31, 6.98, -37.2, 4.2], [-38.7, 4.2, -42.4, 2.45], [-43.6, 2.45, -49.2, 0]]) { const p = (t, h) => [s * x, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + h]; k.bar(IRON, p(0, 0.95), p(1, 0.95), 0.055); k.bar(IRON, p(0, 0.5), p(1, 0.5), 0.04); for (let i = 0; i <= 4; i++) k.bar(IRON, p(i / 4, 0), p(i / 4, 0.97), 0.05); } } }

// ---- Terraces around the building, with railings, lamps, lions and side steps ----

const TERR = LAND, OUT = [[-59.4, -23], [-30, -23], [-30, -31], [-30, -41], [-60, -41], [-60, -46], [-86, -46], [-86, -24], [-80, -24], [-80, -17.6], [-73, -17.6], [-73, 15.5], [-80, 15.5], [-80, 23], [-86, 23], [-86, 39], [-50, 39], [-50, 23]];
for (const s of [-1, 1]) {
  const m = OUT.map(([x, y]) => [-s * x, y + 1]), ring = s < 0 ? [...m].reverse() : m, walls = ring.map((a, i) => [a, ring[(i + 1) % ring.length]]), cw = ring.reduce((t, [x, y], i) => { const n = ring[(i + 1) % ring.length]; return t + x * n[1] - n[0] * y; }, 0) < 0; sheet(FLOOR, ring, TERR);
  for (const [p, q] of walls) { const [a, b] = cw ? [q, p] : [p, q], l = hypot(b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const hidden = (abs(c[0]) < 60 && c[1] > -30 && c[1] < 39) || c[1] > 39 || (abs(a[0]) < 52 && c[1] > 20); if (hidden) continue; const w = k.wall(WALL, a, b, LOW, TERR); w.done(); w.course(TRIM, 0, l, [[0, TERR - 0.5], [0.12, TERR - 0.42], [0.12, TERR - 0.16], [0, TERR - 0.1]]);
    const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI, west = abs(abs(c[0]) - 73) < 0.1 && l > 20, at = (t) => w.p(t, 0, -0.32).slice(0, 2), parts = max(1, round(l / 6)); for (let i = 0; i <= parts; i++) { const t = (i / parts) * l; if (west && abs(at(t)[1]) < 8.2) continue; const end = i === 0 || i === parts; k.prism(WALL, rect(...at(end ? min(max(t, 0.35), l - 0.35) : t), end ? 1.1 : 0.8, end ? 1.1 : 0.6, turn), TERR - 0.1, TERR + 1.06); k.prism(TRIM, rect(...at(end ? min(max(t, 0.35), l - 0.35) : t), end ? 1.3 : 0.95, end ? 1.3 : 0.75, turn), TERR + 1.06, TERR + 1.2, { base: true }); if (i < parts) { const t1 = ((i + 1) / parts) * l; if (west && (abs(at(t)[1]) < 8.2 || abs(at(t1)[1]) < 8.2)) continue; rail(at(t + 0.6), at(t1 - 0.6), TERR, 1.12, { every: 0.72, n: 5 }); } } }
  for (const [x, y] of [[85.4, -44.4], [60.7, -44.4], [30.6, -39.4], [85.4, -22.6], [85.4, 24.6]]) { k.box(WALL, s * x, y, 1.7, 1.7, LOW, TERR + 1.5); k.box(TRIM, s * x, y, 1.95, 1.95, TERR + 1.5, TERR + 1.72); LAMPS.push([s * x, y, TERR + 1.72]); }
  // Steps down on the east and west, between walls.
  for (let i = 0; i < 31; i++) { const x = 73 + (i < 15 ? i * 0.5 : i * 0.5 + 1.6), z = TERR - (i + 1) * 0.17, w = i === 14 ? 2.1 : 0.5; k.quad(STEP, ...(s > 0 ? [[x, -4.6, z], [x + w, -4.6, z], [x + w, 6.4, z], [x, 6.4, z]] : [[-x - w, -4.6, z], [-x, -4.6, z], [-x, 6.4, z], [-x - w, 6.4, z]])); k.quad(TRIM, ...(s > 0 ? [[x, -4.6, z], [x, 6.4, z], [x, 6.4, z + 0.17], [x, -4.6, z + 0.17]] : [[-x, 6.4, z], [-x, -4.6, z], [-x, -4.6, z + 0.17], [-x, 6.4, z + 0.17]])); }
  for (const y of [-5.8, 7.6]) { k.box(WALL, s * 77.2, y, 9, 2.2, LOW, TERR + 0.75); k.box(TRIM, s * 77.2, y, 9.3, 2.5, TERR + 0.75, TERR + 0.95); k.box(WALL, s * 85.5, y, 7.6, 2.2, LOW, -0.45); k.box(TRIM, s * 85.5, y, 7.8, 2.4, -0.45, -0.25); LAMPS.push([s * 80.6, y, TERR + 0.95]); }
  for (const y of [-1.2, 3]) { const p = (x, z) => [s * x, y, z]; for (const h of [0.95, 0.5]) { k.bar(IRON, p(73, TERR + h), p(80.5, TERR - 2.55 + h), 0.05); k.bar(IRON, p(82.1, TERR - 2.55 + h), p(90, TERR - 5.3 + h), 0.05); } for (let i = 0; i < 6; i++) { k.bar(IRON, p(73 + i * 1.5, TERR - i * 0.51), p(73 + i * 1.5, TERR - i * 0.51 + 0.97), 0.05); k.bar(IRON, p(82.1 + i * 1.58, TERR - 2.55 - i * 0.55), p(82.1 + i * 1.58, TERR - 2.55 - i * 0.55 + 0.97), 0.05); } }
  // A lion on each side of the way in, lying down and looking out.
  for (const y of [-6.4, 8.2]) { const x0 = 71, z = TERR + 1.45, M = "flood #efece5", P2 = (a, b, c) => [s * (x0 + a), y + b, z + c], body = (list, n = 14) => { const rings = list.map(([a, b, c, rb, rc]) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * PI; return P2(a, b + rb * cos(t), c + rc * sin(t)); })), sk = s > 0 ? rings : rings.map((r) => [...r].reverse()); k.s.skin(M, sk.map((r) => r.map(([a, b, c]) => [a, c, -b])), { base: true }); };
    k.box(WALL, s * (x0 - 0.1), y, 4.4, 1.9, LOW, z - 0.16); k.box(TRIM, s * (x0 - 0.1), y, 4.7, 2.15, z - 0.16, z);
    body([[-1.75, 0, 0.42, 0.2, 0.25], [-1.6, 0, 0.5, 0.45, 0.45], [-1.2, 0, 0.62, 0.6, 0.58], [-0.6, 0, 0.6, 0.5, 0.52], [0, 0, 0.66, 0.5, 0.56], [0.5, 0, 0.82, 0.54, 0.68], [0.85, 0, 0.95, 0.42, 0.6], [1, 0, 1, 0.2, 0.3]]);
    body([[0.1, 0, 1.4, 0.35, 0.45], [0.3, 0, 1.45, 0.66, 0.78], [0.62, 0, 1.52, 0.74, 0.88], [0.92, 0, 1.62, 0.66, 0.76], [1.04, 0, 1.66, 0.44, 0.52], [1.2, 0, 1.68, 0.37, 0.42], [1.34, 0, 1.58, 0.28, 0.32], [1.52, 0, 1.52, 0.23, 0.24], [1.58, 0, 1.5, 0.12, 0.13]]);
    for (const q of [-1, 1]) { body([[0.4, q * 0.4, 0.3, 0.2, 0.28], [1.2, q * 0.42, 0.2, 0.17, 0.19], [1.75, q * 0.42, 0.18, 0.18, 0.17], [2, q * 0.42, 0.15, 0.17, 0.13], [2.08, q * 0.42, 0.12, 0.08, 0.06]], 8); body([[-1.5, q * 0.5, 0.4, 0.15, 0.3], [-1, q * 0.6, 0.42, 0.22, 0.42], [-0.5, q * 0.64, 0.24, 0.2, 0.24], [-0.05, q * 0.66, 0.14, 0.15, 0.13], [0.08, q * 0.66, 0.1, 0.06, 0.05]], 8); body([[0.95, q * 0.34, 2.1, 0.12, 0.12], [1.06, q * 0.35, 2.12, 0.11, 0.12], [1.12, q * 0.35, 2.1, 0.04, 0.05]], 6); }
    body([[-1.7, 0.4, 0.2, 0.08, 0.08], [-1.3, 0.85, 0.12, 0.08, 0.08], [-0.7, 0.92, 0.1, 0.08, 0.08], [-0.3, 0.88, 0.12, 0.13, 0.11], [-0.12, 0.86, 0.1, 0.04, 0.04]], 6);
    for (let i = 0; i < 18; i++) { const t = (i / 18) * 2 * PI, c = cos(t), e = sin(t); k.bar(M, P2(1.02, 0.5 * c, 1.64 + 0.58 * e), P2(0.6 + 0.1 * sin(i * 2), 0.78 * c, 1.5 + 0.92 * e - 0.05), 0.2, 0.15); k.bar(M, P2(0.65, 0.76 * c, 1.52 + 0.86 * e), P2(0.12 + 0.1 * cos(i * 3), 0.6 * c, 1.3 + 0.72 * e - 0.15), 0.2, 0.14); } }
}
// The lower drive beside the steps, and the plaza in front, with its short stairs, beehives and flag.
for (const s of [-1, 1]) { const r = rect(s * 23, -31.5, 14, 19); k.prism(FLOOR, r, LOW, 0.55); k.box(FLOOR, s * 28.5, -45, 24, 8.5, LOW, 0.02); } k.box(FLOOR, 0, -54.6, 78, 12.8, LOW, 0); 
for (let i = 0; i < 8; i++) k.box(i % 2 ? STEP : TRIM, 0, -61.2 - i * 0.42, 19, 0.44, LOW, -0.17 * (i + 1)); for (const s of [-1, 1]) { k.box(WALL, s * 10.4, -62.6, 1.8, 4, LOW, 0.55); k.box(TRIM, s * 10.4, -62.6, 2.05, 4.2, 0.55, 0.72); LAMPS.push([s * 10.4, -61.6, 0.72]); k.box(WALL, s * 6.2, -58.6, 1.5, 1.5, 0, 1.1); k.box(TRIM, s * 6.2, -58.6, 1.7, 1.7, 1.1, 1.25); k.lathe("gold #a9793c", s * 6.2, -58.6, Array.from({ length: 10 }, (_, i) => [[0.62 * cos((i / 10) * 1.5) + 0.05, 1.25 + i * 0.12], [0.62 * cos((i / 10) * 1.5) - 0.02, 1.33 + i * 0.12]]).flat(), 16); }
/** A flag on a pole. */
function flag(x, y, z0, z1, utah, long = 3.2, high = 1.9) { k.lathe("metal #9aa0a3", x, y, [[0.13, z0], [0.06, z1]], 8); k.lathe(GOLD, x, y, [[0.03, z1], [0.16, z1 + 0.14], [0.03, z1 + 0.3]], 8); const p = (u, v) => [x + 0.08 + u * long, y + 0.32 * sin(u * 7) * u, z1 - 0.35 - v * high - 0.35 * u * u], cell = (m, u0, u1, v0, v1) => { const n = 7; for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => u0 + ((u1 - u0) * j) / n); k.quad(m, p(a, v1), p(b, v1), p(b, v0), p(a, v0)); } };
  if (utah) { cell("paint #1c3f77", 0, 1, 0, 0.36); cell("paint #f2efe6", 0, 1, 0.36, 0.64); cell("paint #a3262f", 0, 1, 0.64, 1); } else for (let i = 0; i < 13; i++) cell(i % 2 ? "paint #f2efe9" : "paint #b22234", i < 7 ? 0.4 : 0, 1, i / 13, (i + 1) / 13); if (!utah) { cell("paint #2b3566", 0, 0.4, 0, 7 / 13); for (let j = 0; j < 9; j++) for (let i = j % 2; i < 11; i += 2) { const u = 0.4 * ((i + 1) / 12), v = (7 / 13) * ((j + 1) / 10), d = 0.011, e = 0.018, [a, b, c, q] = [p(u - d, v), p(u, v + e), p(u + d, v), p(u, v - e)], f = (l, o) => l.map(([x, y, z]) => [x, y + o, z]); k.quad("paint #ffffff", ...f([a, b, c, q], -0.012)); k.quad("paint #ffffff", ...f([q, c, b, a], 0.012)); } } }
flag(-57.6, 0, 26, 39.1, false); flag(57.6, 0, 26, 38.9, true); flag(0, -63.9, -3, 23.4, false, 4.2, 2.4);
for (const s of [-1, 1]) k.box(WALL, s * 57.6, 0, 1.2, 1.2, 25, 26.9);
/** Lampposts with a globe on top and four around it. */
for (const [x, y, z] of LAMPS) { k.lathe(IRON, x, y, [[0.36, z], [0.36, z + 0.18], [0.2, z + 0.4], [0.15, z + 0.9], [0.1, z + 1], [0.075, z + 2.3], [0.13, z + 2.4], [0.09, z + 2.6]], 10); for (const [dx, dy, dz, r] of [[0, 0, 3.05, 0.27], ...[0, 1, 2, 3].map((i) => [0.55 * cos((i * PI) / 2 + 0.78), 0.55 * sin((i * PI) / 2 + 0.78), 2.72, 0.2])]) { if (dx || dy) k.bar(IRON, [x, y, z + 2.35], [x + dx, y + dy, z + dz - r], 0.07); else k.bar(IRON, [x, y, z + 2.5], [x, y, z + dz - r], 0.09); k.lathe(LAMP, x + dx, y + dy, [[r * 0.4, z + dz - r * 0.92], [r * 0.92, z + dz - r * 0.4], [r, z + dz], [r * 0.7, z + dz + r * 0.72], [0.02, z + dz + r]], 9); } }
// Lanterns between the east, west and north doors.
for (const [f, o] of [[W, 62.75], [E, 62.75], [N, 38.7]]) for (const u of [-6.5, -2.16, 2.16, 6.5]) { const [x, y] = f.at(u, o); k.lathe(IRON, x, y, [[0.03, 3.3], [0.16, 3.5], [0.2, 3.6]], 6); k.lathe(LAMP, x, y, [[0.17, 3.6], [0.22, 4.4]], 6, { cap: false }); k.lathe(IRON, x, y, [[0.29, 4.4], [0.29, 4.48], [0.14, 4.7], [0.03, 4.95]], 6); k.bar(IRON, [...f.at(u, o - 0.45), 4.6], [x, y, 4.6], 0.08); }

// The map's zero under the dome is 1.2 meters above the plaza that the heights above count from.
for (const p of k.s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] -= 1.2;
for (const [m, p] of [...k.s.sets].sort((a, b) => b[1].length - a[1].length).slice(0, 6)) console.log(m, round(p.length / 9));
k.save(out);
