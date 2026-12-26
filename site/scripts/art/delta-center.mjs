// The Delta Center in Salt Lake City: a square arena turned halfway to the streets, with gray concrete panels over blue-green glass that steps out in the middle of each side, and a long white canopy over the main doors.
// The plan is OpenStreetMap's and the heights come from the public 2013 laser scan. The canopy and the solar panels are newer, so they follow openly licensed photos on Wikimedia Commons, as do the glass, the panels and the name.
//   node site/scripts/art/delta-center.mjs OUT.glb
import { slcKit } from "./slc-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, atan2, cos, hypot, max, min, round, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/delta-center.mjs OUT.glb");
const k = slcKit(), WALL = "concrete #a8a49d", PIER = "concrete #aeaaa3", EDGE = "concrete #b9b5ab", JOINT = "concrete #8d8983", GLASS = "glass #3f7d86", BAND = "glass #57a0ac", DEEP = "glass #2c4a52", RAIL = "metal #c9d2d2", POST = "metal #4b5a5e", WHITE = "metal #eef0ef", ROOF = "dull #e9eae8", SOLAR = "metal #343a44", GRILLE = "metal #6f6d69", NAVY = "paint #1f3467", RED = "paint #c8283c", LOW = -11;
// The building's own axes: `u` runs along the front to the southeast, and `v` points out of the front to the northeast.
const C = [-5, -5.4], A = atan2(-75.2, 76.3), at = (u, v) => [C[0] + cos(A) * u - sin(A) * v, C[1] + sin(A) * u + cos(A) * v], box = (m, u, v, w, d, z0, z1) => k.box(m, ...at(u, v), w, d, z0, z1, (A * 180) / PI), wall = (m, a, b, z0, z1) => k.wall(m, at(...a), at(...b), z0, z1);
const T1 = 18.3, B0 = 19.6, B1 = 22.6, MAIN = 34, STEP = 30.2;

/** A curtain of glass: rails close together, thinner posts, and the floors showing through as pale bands. */
function curtain(w, u0, u1, z0, z1, { m = GLASS, step = 1.15, post = 1.55, o = -0.35, floors = [] } = {}) {
  k.paneOn(w, m, u0, u1, z0, z1, o); const n = max(1, round((u1 - u0) / post)), r = max(1, round((z1 - z0) / step)); for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; k.slabOn(w, POST, max(u0, u - 0.04), min(u1, u + 0.04), z0, z1, o + 0.07, o, "tb"); } for (let j = 0; j <= r; j++) { const z = z0 + ((z1 - z0) * j) / r; k.slabOn(w, RAIL, u0, u1, max(z0, z - 0.045), min(z1, z + 0.045), o + 0.13, o, "lr"); }
  for (const f of floors) if (f > z0 && f + 0.7 < z1) k.paneOn(w, "glass #8fb4b6", u0, u1, f, f + 0.7, o + 0.02);
}
/** Concrete panels with their joints. */
function panels(w, u0, u1, z0, z1, { wide = 4.6, tall = 3.75, m = WALL } = {}) { k.paneOn(w, m, u0, u1, z0, z1, 0); const n = max(1, round((u1 - u0) / wide)); for (let i = 1; i < n; i++) { const u = u0 + ((u1 - u0) * i) / n; k.paneOn(w, JOINT, u - 0.025, u + 0.025, z0, z1, 0.025); } for (let z = z1 - tall; z > z0 + 0.4; z -= tall) k.paneOn(w, JOINT, u0, u1, z - 0.025, z + 0.025, 0.025); }
/** The lip of concrete around an opening, from the wall back to the glass. */
function lip(w, u0, u1, z0, z1, o = -0.35) { k.quad(PIER, w.p(u0, z0, 0), w.p(u0, z0, o), w.p(u0, z1, o), w.p(u0, z1, 0)); k.quad(PIER, w.p(u1, z0, o), w.p(u1, z0, 0), w.p(u1, z1, 0), w.p(u1, z1, o)); k.quad(PIER, w.p(u0, z1, o), w.p(u1, z1, o), w.p(u1, z1, 0), w.p(u0, z1, 0)); k.quad(PIER, w.p(u0, z0, 0), w.p(u1, z0, 0), w.p(u1, z0, o), w.p(u0, z0, o)); }
/** A corner of the main block: panels above, a bright band, a beam, and glass down to the ground. `solid` closes the glass below a height, as at the back. `ends` tells which end meets a step. */
function corner(a, b, { solid = 0 } = {}) {
  const w = wall(WALL, a, b, 0, MAIN), L = w.long; panels(w, 0, L, B1, MAIN); k.slabOn(w, EDGE, 0, L, MAIN - 0.35, MAIN + 0.02, 0.08, 0, ""); curtain(w, 0, L, B0, B1, { m: BAND, step: 1, o: -0.2 }); panels(w, 0, L, T1, B0, { tall: 9 }); k.quad(PIER, w.p(0, T1, -0.2), w.p(L, T1, -0.2), w.p(L, T1, 0), w.p(0, T1, 0)); k.quad(PIER, w.p(0, B1, -0.2), w.p(L, B1, -0.2), w.p(L, B1, 0), w.p(0, B1, 0)); k.quad(PIER, w.p(0, B0, 0), w.p(L, B0, 0), w.p(L, B0, -0.2), w.p(0, B0, -0.2));
  for (const u of [0, L - 0.12]) k.slabOn(w, PIER, u, u + 0.12, 0.4, B1, 0.01, -0.25, "tb");
  curtain(w, 0, L, solid || 0.4, T1, { o: -0.2, floors: [4.6, 9.2, 13.8] }); if (solid) { panels(w, 0, L, 0, solid); k.quad(PIER, w.p(0, solid, 0), w.p(L, solid, 0), w.p(L, solid, -0.2), w.p(0, solid, -0.2)); } k.paneOn(w, WALL, 0, L, LOW, solid ? 0 : 0.4); if (!solid) k.quad(WALL, w.p(0, 0.4, 0), w.p(L, 0.4, 0), w.p(L, 0.4, -0.2), w.p(0, 0.4, -0.2)); return w;
}
/** The name in two lines of plain letters. The airline's own sign beside it is left out. */
function name(w, u) {
  const put = (x0, z0) => (x, y, o) => w.p(u + x0 + x, z0 + y, 0.05 + o), z = 26.55; k.text(NAVY, "DELTA", 2.15, put(-2.4, z), { align: -1, thick: 0.17, gap: 0.3, deep: 0.3 }); k.text(NAVY, "CENTER", 2.15, put(1.6, z - 2.95), { align: -1, thick: 0.15, gap: 0.3, deep: 0.3 });
}
/** The part that steps out in the middle of a side. `back` is the plain side toward the loading docks. */
function step(a, b, deep, { back = false, low = 0.4 } = {}) {
  const w = wall(WALL, a, b, 0, STEP), L = w.long, P = 1.45, E = 8.1, open = [[P, P + E], [2 * P + E, L - 2 * P - E], [L - P - E, L - P]], T = 0.35;
  panels(w, 0, L, B1, STEP); k.slabOn(w, EDGE, 0, L, STEP - 0.35, STEP + 0.02, 0.1); panels(w, 0, L, T1, B0, { tall: 9 });
  for (const [u0, u1] of open) { curtain(w, u0, u1, B0, B1, { m: BAND, step: 1 }); lip(w, u0, u1, B0, B1); if (!back) { curtain(w, u0, u1, low, T1, { floors: [4.6, 9.2, 13.8] }); lip(w, u0, u1, low, T1); } } for (const [u0, u1] of [[0, P], [P + E, 2 * P + E], [L - 2 * P - E, L - P - E], [L - P, L]]) { panels(w, u0, u1, B0, B1, { m: PIER }); if (!back) panels(w, u0, u1, 0, T1, { m: PIER }); }
  if (back) { panels(w, 0, L, 6.4, T1); panels(w, 0, L, 0, 6.4, { m: EDGE }); } else k.paneOn(w, WALL, 0, L, 0, low); k.paneOn(w, WALL, 0, L, LOW, 0);
  // Two louvers near the top.
  for (const u of [2 * P + E + 3.3, L - 2 * P - E - 3.3]) { k.slabOn(w, GRILLE, u - 3.3, u + 3.3, 24, 27.7, 0.06); for (let z = 24.12; z < 27.6; z += 0.3) k.slabOn(w, "metal #8b8984", u - 3.2, u + 3.2, z, z + 0.12, 0.14, 0.06, "lr"); }
  name(w, L / 2);
  // The two short sides, with a strip of the same glass.
  const [ua, va] = a, [ub, vb] = b, nu = (vb - va) / L, nv = -(ub - ua) / L, inA = [ua - nu * deep, va - nv * deep], inB = [ub - nu * deep, vb - nv * deep];
  for (const [p, q] of [[inA, a], [b, inB]]) { const s = wall(WALL, p, q, 0, STEP), D = s.long, u0 = 1.6, u1 = D - 1.6; panels(s, 0, D, B1, STEP); panels(s, 0, D, T1, B0, { tall: 9 }); for (const [m, z0, z1] of [[BAND, B0, B1], [GLASS, back ? 9 : low, T1]]) { curtain(s, u0, u1, z0, z1, { m }); lip(s, u0, u1, z0, z1); panels(s, 0, u0, z0, z1, { m: PIER }); panels(s, u1, D, z0, z1, { m: PIER }); } k.paneOn(s, WALL, 0, D, LOW, back ? 9 : low); k.slabOn(s, EDGE, 0, D, STEP - 0.35, STEP + 0.02, 0.1); }
  // The roof of the step rises toward its middle, behind a parapet.
  const M = [(ua + ub) / 2, (va + vb) / 2], N = [M[0] - nu * deep, M[1] - nv * deep], g = (p, z) => [...at(...p), z]; for (const [p, q] of [[a, inA], [b, inB]]) { const l = [g(q, 28.2), g(p, 28.2), g(M, 29.6), g(N, 29.6)]; k.quad(ROOF, ...(p === a ? l : l.reverse())); } for (const [p, q] of [[a, b], [inA, a], [b, inB]]) { const e = wall(WALL, p, q, 0, 1); k.quad(EDGE, e.p(0, STEP + 0.02, 0.1), e.p(e.long, STEP + 0.02, 0.1), e.p(e.long, STEP + 0.02, -0.5), e.p(0, STEP + 0.02, -0.5)); k.quad(EDGE, e.p(e.long, 28, -0.5), e.p(0, 28, -0.5), e.p(0, STEP + 0.02, -0.5), e.p(e.long, STEP + 0.02, -0.5)); }
  return w;
}

// ---- The main block and its four steps ----

const U = 53.4, V = 59.6, SU = 33.4, SV = 38.4;
for (const [a, b] of [[[U, V], [SU, V]], [[-SU, V], [-U, V]], [[-U, V], [-U, SV]], [[-U, -SV], [-U, -V]], [[U, -V], [U, -SV]], [[U, SV], [U, V]]]) corner(a, b); for (const [a, b] of [[[-U, -V], [-SU, -V]], [[SU, -V], [U, -V]]]) corner(a, b, { solid: 12.2 });
step([SU + 0.4, 69], [-SU, 69], 69 - V); step([-SU, -68.2], [SU, -68.2], 68.2 - V, { back: true }); step([-62.8, SV], [-62.8, -SV], 62.8 - U); step([62.8, -SV], [62.8, SV], 62.8 - U);
// The upper walls of the main block over the steps.
for (const [a, b] of [[[SU, V], [-SU, V]], [[-SU, -V], [SU, -V]], [[-U, SV], [-U, -SV]], [[U, -SV], [U, SV]]]) { const w = wall(WALL, a, b, 0, MAIN); panels(w, 0, w.long, 28, MAIN); k.slabOn(w, EDGE, 0, w.long, MAIN - 0.35, MAIN + 0.02, 0.08, 0, "lr"); }

// ---- The roof ----
{
  // A white roof that rises a little toward the middle line, with gutters along two sides and a parapet all around.
  const line = [[-U + 0.7, 33.4], [-46, 31.8], [0.6, 33.85], [46, 31.8], [U - 0.7, 32.4]], g = (u, v, z) => [...at(u, v), z]; for (let i = 0; i + 1 < line.length; i++) for (let j = 0; j < 8; j++) { const v0 = -V + 0.7 + ((2 * V - 1.4) * j) / 8, v1 = v0 + (2 * V - 1.4) / 8; k.quad(ROOF, g(line[i][0], v0, line[i][1]), g(line[i + 1][0], v0, line[i + 1][1]), g(line[i + 1][0], v1, line[i + 1][1]), g(line[i][0], v1, line[i][1])); }
  for (const [a, b] of [[[U, V], [-U, V]], [[-U, V], [-U, -V]], [[-U, -V], [U, -V]], [[U, -V], [U, V]]]) { const w = wall(EDGE, a, b, 0, MAIN), L = w.long; k.quad(EDGE, w.p(0, MAIN + 0.02, 0.08), w.p(L, MAIN + 0.02, 0.08), w.p(L, MAIN + 0.02, -0.7), w.p(0, MAIN + 0.02, -0.7)); k.quad(EDGE, w.p(L, 31.5, -0.7), w.p(0, 31.5, -0.7), w.p(0, MAIN + 0.02, -0.7), w.p(L, MAIN + 0.02, -0.7)); }
  const top = (u) => { for (let i = 1; i < line.length; i++) if (u <= line[i][0]) return line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * (u - line[i - 1][0])) / (line[i][0] - line[i - 1][0]); return 32; };
  // Rows of solar panels, in blocks with walkways between them.
  for (const [u0, u1] of [[-42, -23.5], [-21.5, -7.5], [8.5, 22.5], [24.5, 43]]) for (const [v0, v1] of [[-50, -31], [-29, -9.5], [-7.5, 7], [9, 28.5], [30.5, 50]]) for (let v = v0; v < v1 - 1.2; v += 1.75) { const n = 3; for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n + 0.06, b = u0 + ((u1 - u0) * (i + 1)) / n - 0.06, za = top(a), zb = top(b); k.quad(SOLAR, g(a, v, za + 0.16), g(b, v, zb + 0.16), g(b, v + 1.32, zb + 0.44), g(a, v + 1.32, za + 0.44)); k.quad("metal #9aa0a4", g(b, v + 1.32, zb), g(a, v + 1.32, za), g(a, v + 1.32, za + 0.44), g(b, v + 1.32, zb + 0.44)); } }
  // The raised middle, and dishes over the back.
  box("metal #dcdedb", -0.4, -0.35, 11, 13.3, 32, 36.6); box(WHITE, -0.4, -0.35, 11.7, 14, 36.6, 37); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box("metal #b9bcba", -4.6 + i * 1.05, -0.35 + s * 6.68, 0.5, 0.1, 34.2, 36.2); box("metal #b7bab8", 5.6, 4.2, 1.2, 1.2, 33, 41.6 - 3.4); k.bar("metal #aeb2b1", [...at(7, 3.6), 33], [...at(7, 3.6), 42], 0.12);
  for (const [u, v, r] of [[2.5, -63.5, 1.7], [-3, -64, 0.8]]) { const [x, y] = at(u, v); k.lathe("metal #9da1a0", x, y, [[0.16, 29], [0.16, STEP + 1.2]], 8); const c = [x, y, STEP + 1.2 + r], n = [-0.55, -0.65, 0.52], l = hypot(...n), d = n.map((q) => q / l), e = [d[1], -d[0], 0], m = hypot(...e), f = e.map((q) => q / m), h = [f[1] * d[2] - f[2] * d[1], f[2] * d[0] - f[0] * d[2], f[0] * d[1] - f[1] * d[0]], p = (q, a) => c.map((s, i) => s + (f[i] * cos(a) + h[i] * sin(a)) * q + d[i] * (q * q * 0.18) / r); for (let i = 0; i < 20; i++) { const [a, b] = [i, i + 1].map((s) => (s / 20) * 2 * PI); k.tri(WHITE, c, p(r, b), p(r, a)); k.tri(WHITE, c.map((s, j) => s - d[j] * 0.05), p(r, a), p(r, b)); } k.bar("metal #9da1a0", p(r, 4.7), c.map((s, i) => s + d[i] * r * 0.9), 0.07); }
}

// ---- The canopy and the main doors ----
{
  const c0 = -33.4, c1 = 34.4, v0 = 69, v1 = 94, lift = (v) => 8.1 + ((v - v0) / (v1 - v0)) * 0.7, g = (u, v, z) => [...at(u, v), z];
  // A thin white wing that is thicker by the building and tilts up toward the plaza.
  k.quad(WHITE, g(c0, v0, 9.3), g(c1, v0, 9.3), g(c1, v1, 9.65), g(c0, v1, 9.65)); k.quad("metal #d5d8d7", g(c0, v1 - 1.2, lift(v1)), g(c1, v1 - 1.2, lift(v1)), g(c1, v0, lift(v0)), g(c0, v0, lift(v0))); const e = wall(WHITE, [c1, v1], [c0, v1], 0, 1); k.quad(WHITE, e.p(0, lift(v1), -1.2), e.p(e.long, lift(v1), -1.2), e.p(e.long, 8.95, 0), e.p(0, 8.95, 0)); k.paneOn(e, WHITE, 0, e.long, 8.95, 9.65, 0);
  for (const [u, f] of [[c0, 0], [c1, 1]]) { const q = [g(u, v1, 8.95), g(u, v1 - 1.2, lift(v1)), g(u, v0, lift(v0)), g(u, v0, 9.3), g(u, v1, 9.65)]; for (let i = 1; i + 1 < q.length; i++) { const t = [q[0], q[i], q[i + 1]]; k.tri(WHITE, ...(f ? t.reverse() : t)); } }
  for (let u = -28; u < 34; u += 5.4) k.quad("lamp #fff3d8", g(u, 72, lift(72) - 0.03), g(u, 90, lift(90) - 0.03), g(u + 0.18, 90, lift(90) - 0.03), g(u + 0.18, 72, lift(72) - 0.03)); for (let v = 72.5; v < 93; v += 3.4) k.quad("metal #b7bbba", g(c0, v + 0.05, lift(v) - 0.02), g(c1, v + 0.05, lift(v) - 0.02), g(c1, v - 0.05, lift(v) - 0.02), g(c0, v - 0.05, lift(v) - 0.02));
  for (const u of [-29.5, 30.5]) for (const v of [75, 89]) k.lathe("concrete #c9c6bd", ...at(u, v), [[0.55, -1], [0.55, lift(v)]], 20, { cap: false });
  // The lobby under it: a glass box, a dark board over the doors, and a white frame.
  const f = wall(DEEP, [24, 77.5], [-23, 77.5], 0, 8.4), L = f.long; curtain(f, 0, L, 0.2, 8.3, { m: DEEP, o: 0 }); k.paneOn(f, WALL, 0, L, LOW, 0.2); for (const [p, q] of [[[24, 69], [24, 77.5]], [[-23, 77.5], [-23, 69]]]) { const s = wall(DEEP, p, q, 0, 8.4); curtain(s, 0, s.long, 0.2, 8.25, { m: DEEP, o: 0 }); k.paneOn(s, WALL, 0, s.long, LOW, 0.2); }
  const c = L / 2; k.slabOn(f, "metal #23303f", c - 14.5, c + 14.5, 4.4, 8, 0.7); k.slabOn(f, WHITE, c - 14.5, c + 14.5, 3.9, 4.4, 1); for (const s of [-1, 1]) k.slabOn(f, WHITE, c + s * 14.1 - 0.4, c + s * 14.1 + 0.4, 0, 4, 1); k.paneOn(f, "glass #6d7f80", c - 13.7, c + 13.7, 0, 3.9, 0.2); for (let i = 0; i <= 18; i++) k.slabOn(f, i % 3 ? "metal #aeb6b7" : WHITE, c - 13.7 + (27.4 * i) / 18 - (i % 3 ? 0.06 : 0.16), c - 13.7 + (27.4 * i) / 18 + (i % 3 ? 0.06 : 0.16), 0, 3.9, 0.36, 0.2); k.slabOn(f, "metal #aeb6b7", c - 13.7, c + 13.7, 2.45, 2.6, 0.36, 0.2); for (let i = 0; i < 18; i++) k.slabOn(f, "metal #dfe3e3", c - 13.7 + (27.4 * (i + (i % 2 ? 0.2 : 0.8))) / 18 - 0.03, c - 13.7 + (27.4 * (i + (i % 2 ? 0.2 : 0.8))) / 18 + 0.03, 0.9, 1.4, 0.46, 0.36);
}
// The doors on the two long sides, each under a small white roof, and the low building at the back.
for (const s of [-1, 1]) {
  const o = 62.8 * s, f = 74.6 * s, w = wall(DEEP, s > 0 ? [f, -11.8] : [f, 11.8], s > 0 ? [f, 11.8] : [f, -11.8], 0, 4.4), L = w.long; curtain(w, 0.5, L - 0.5, 0.1, 3.7, { m: DEEP, o: -0.3 }); k.paneOn(w, WALL, 0, L, LOW, 0.1); for (const u of [0.35, L / 3, (2 * L) / 3, L - 0.35]) k.slabOn(w, PIER, u - 0.35, u + 0.35, 0, 3.7, 0.05, -0.3); for (const v of [-1, 1]) { const e = wall(DEEP, (v > 0) === (s > 0) ? [f, v * 11.8] : [o, v * 11.8], (v > 0) === (s > 0) ? [o, v * 11.8] : [f, v * 11.8], 0, 3.7); curtain(e, 0, e.long, 0.1, 3.7, { m: DEEP, o: 0 }); k.paneOn(e, WALL, 0, e.long, LOW, 0.1); } box(WHITE, (o + f) / 2 + s * 0.8, 0, 13.5, 26, 3.7, 4.5);
}
{ const w = wall(EDGE, [-33.5, -78.2], [32.4, -78.2], LOW, 6.6), L = w.long; panels(w, 0, L, LOW, 6.6, { m: EDGE }); for (let i = 0; i < 9; i++) k.slabOn(w, "metal #8d9294", 3.5 + i * 7, 7.6 + i * 7, -9.2, -4.8, 0.06); for (const [a, b] of [[[-33.5, -68], [-33.5, -78.2]], [[32.4, -78.2], [32.4, -68]]]) { const e = wall(EDGE, a, b, LOW, 6.6); panels(e, 0, e.long, LOW, 6.6, { m: EDGE }); } const g = (u, v) => [...at(u, v), 6.25]; k.quad(ROOF, g(-33.5, -78.2), g(32.4, -78.2), g(32.4, -68), g(-33.5, -68)); k.slabOn(w, EDGE, 0, L, 6.2, 6.6, 0.06, -0.4, "B"); for (let i = 0; i < 42; i++) k.bar(POST, w.p((L * i) / 41, 6.6, -0.2), w.p((L * i) / 41, 7.6, -0.2), 0.05); k.bar(POST, w.p(0, 7.6, -0.2), w.p(L, 7.6, -0.2), 0.06); }
// Heights above were measured from the middle of the ground around it. The map's own ground at its spot is 2.6 m lower.
k.lift(2.6).save(out);
