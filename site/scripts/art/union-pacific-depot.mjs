// The Union Pacific Depot in Salt Lake City: a brick hall of 1909 under a great copper mansard, two square towers with iron crowns, long wings with round dormers, and the railroad's name in lights.
// Every wall line and roof height comes from the public 2013 laser scan, and the shops behind it from OpenStreetMap. The spacing and shape of its windows follow the Historic American Buildings Survey's
// measured drawings of 1974. Stonework, signs and today's colors follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/union-pacific-depot.mjs OUT.glb
import { gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, atan2, cos, hypot, max, min, round, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/union-pacific-depot.mjs OUT.glb");
const k = kit(), LOW = -4, BRICK = "brick #8a4a3b", BRICK2 = "brick #7b3f33", STONE = "ashlar #b3a98f", TRIM = "stone #bfb69d", TRIM2 = "stone #a89e86", GREEN = ["copper #7d9489", "copper #73897e", "copper #85978a"], BROWN = "copper #61554e", DARK = "metal #37332f", GLASS = "glass #4b5a60", FRAME = "paint #3f4f45", IRON = "metal #232527", AWN = "copper #74897e", GRAY = "stone #a7a294", TIN = "metal #7b8284";

/** A straight bar whose sides face outward. */
k.bar = (m, a, b, w, h = w) => {
  const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, u = d.map((v) => v / l), s = abs(u[2]) > 0.95 ? [1, 0, 0] : [u[1] / hypot(u[0], u[1]), -u[0] / hypot(u[0], u[1]), 0], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], at = (p, i, j) => p.map((v, q) => v + (s[q] * i * w + t[q] * j * h) / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  c.forEach(([i, j], n) => { const [x, y] = c[(n + 1) % 4]; k.quad(m, at(a, i, j), at(b, i, j), at(b, x, y), at(a, x, y)); }); k.quad(m, ...c.map(([i, j]) => at(a, i, j))); k.quad(m, ...[...c].reverse().map(([i, j]) => at(b, i, j)));
};
const slab = (w, m, u0, u1, z0, z1, o, back = 0) => w.block(m, u0, u1, z0, z1, o, { back });
/** A band with a shaped edge. At an outer corner (1) it runs on to meet the band of the next wall, and at an inner one (-1) it stops short. */
const band = (w, m, u0, u1, line, e0 = 0, e1 = 0) => { const p = w.p; for (let i = 0; i + 1 < line.length; i++) { const [[o0, z0], [o1, z1]] = [line[i], line[i + 1]]; k.quad(m, p(u0 - e0 * o0, z0, o0), p(u1 + e1 * o0, z0, o0), p(u1 + e1 * o1, z1, o1), p(u0 - e0 * o1, z1, o1)); } for (const [u, e, f] of [[u0, e0, 0], [u1, e1, 1]]) if (!e) for (let i = 1; i + 1 < line.length; i++) { const t = [p(u, line[0][1], line[0][0]), p(u, line[i][1], line[i][0]), p(u, line[i + 1][1], line[i + 1][0])]; k.tri(m, ...(f ? t.reverse() : t)); } };
/** A triangle that faces the sky, whichever way its corners run. */
const sky = (m, a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? k.tri(m, a, b, c) : k.tri(m, a, c, b));
const box4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// ---- Parts of the walls ----

/** Dressed stone from the ground to the ledge, in flat courses with grooves. `gaps` are the openings, as [from, to, top]. */
function footing(w, u0, u1, gaps, top = 5.25, e0 = 0, e1 = 0) {
  { let x = u0; for (const [a, b] of [...gaps.filter((g) => g[3]).sort((p, q) => p[0] - q[0]), [u1, u1]]) { if (a - x > 0.06) slab(w, TRIM2, x, a, 0.7, 1.06, 0.06); x = b; } } const n = 9; for (let i = 0; i < n; i++) { const z0 = 0.75 + ((top - 0.75) * i) / n + 0.02, z1 = 0.75 + ((top - 0.75) * (i + 1)) / n - 0.03; let x = u0; for (const [a, b] of [...gaps.filter((g) => z0 < g[2] && (g[3] || z0 > 0.9)).sort((p, q) => p[0] - q[0]), [u1, u1]]) { if (a - x > 0.06) slab(w, STONE, x === u0 ? x - e0 * 0.12 : x, a === u1 ? a + e1 * 0.12 : a, z0, z1, 0.12); x = max(x, b); } }
  let x = u0; for (const [a, b] of [...gaps.filter((g) => g[3]).sort((p, q) => p[0] - q[0]), [u1, u1]]) { if (a - x > 0.06) band(w, TRIM2, x, a, [[0.26, LOW], [0.26, 0.62], [0.12, 0.76]], x === u0 ? e0 : 0, a === u1 ? e1 : 0); if (b > a) slab(w, TRIM2, a, b, LOW, 0.09, 0.26); x = b; }
  band(w, TRIM, u0, u1, [[0.1, top - 0.05], [0.22, top + 0.02], [0.24, top + 0.3], [0.36, top + 0.42], [0.36, top + 0.56], [0.06, top + 0.7]], e0, e1);
}
/** The heavy cornice: a frieze, small brackets, and a wide shelf. */
const cornice = (w, u0, u1, z, high = 2.3, o = 1, e0 = 0, e1 = 0) => {
  band(w, TRIM, u0, u1, [[0.06, z - high], [0.2, z - high + 0.08], [0.2, z - high + 0.25], [0.1, z - high + 0.32], [0.1, z - 1.05], [0.26, z - 0.95], [0.26, z - 0.72], [o * 0.82, z - 0.66], [o * 0.86, z - 0.4], [o * 0.98, z - 0.26], [o, z - 0.06], [o * 0.95, z], [0, z + 0.12]], e0, e1);
  const n = round((u1 - u0) / 0.78); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) / n) * (u1 - u0); slab(w, TRIM2, u - 0.14, u + 0.14, z - 1.0, z - 0.66, o * 0.7); }
};
/** A window with several sashes: a wide pane in the middle, narrower ones beside it, and a row of small panes on top. */
function sashes(w, u, z0, z1, wide, { parts = [0.27, 0.73], rail = 0.68, deep = 0.35 } = {}) {
  w.window(u, z0, z1, wide, { arch: "flat", deep, glass: GLASS, frame: FRAME, jamb: BRICK2, bars: 1, bar: 0.09 }); const v = { p: (a, b, o) => w.p(a, b, o - deep) }, at = (m, a, b, c, d, o) => w.block(m, a, b, c, d, o - deep, { back: -deep }); void v;
  for (const t of parts) at(FRAME, u - wide / 2 + t * wide - 0.06, u - wide / 2 + t * wide + 0.06, z0, z1, 0.12); const r = z0 + (z1 - z0) * rail; at(FRAME, u - wide / 2, u + wide / 2, r - 0.06, r + 0.06, 0.13); if (wide < 1.6) at(FRAME, u - wide / 2, u + wide / 2, z0 + (z1 - z0) * 0.34 - 0.03, z0 + (z1 - z0) * 0.34 + 0.03, 0.08);
  slab(w, TRIM, u - wide / 2 - 0.16, u + wide / 2 + 0.16, z0 - 0.24, z0, 0.16);
  // Bricks set on end over it.
  slab(w, BRICK2, u - wide / 2 - 0.3, u + wide / 2 + 0.3, z1, z1 + 0.42, 0.05); for (const s of [-1, 0, 1]) slab(w, s ? BRICK2 : TRIM, u + s * wide * 0.36 - 0.13, u + s * wide * 0.36 + 0.13, z1 - 0.01, z1 + 0.56, 0.1);
}
/** A round-topped window in a deep arch of brick, with a keystone. */
function arched(w, u, z0, spring, wide, glass = GLASS) {
  w.window(u, z0, spring, wide, { arch: "round", deep: 0.75, steps: 1, glass, frame: FRAME, jamb: BRICK2, bars: 1, bar: 0.13, parts: 20 }); const o = -0.62, line = (a, b, t = 0.1) => k.bar(FRAME, w.p(...a, o), w.p(...b, o), t, 0.12), R = wide / 2;
  for (const s of [-1, 1]) { line([u + s * R * 0.42, z0], [u + s * R * 0.42, spring + R * 0.5]); line([u + s * R * 0.72, z0], [u + s * R * 0.72, spring + R * 0.55], 0.07); } line([u - R, spring - 0.1], [u + R, spring - 0.1], 0.14); line([u - R, z0 + (spring - z0) * 0.5], [u + R, z0 + (spring - z0) * 0.5], 0.06);
  for (let i = 0; i < 16; i++) { const [a, b] = [i, i + 1].map((q) => (q / 16) * 2 * PI), r = R * 0.4, c = spring + R * 0.5; line([u + r * cos(a), c + r * sin(a)], [u + r * cos(b), c + r * sin(b)], 0.08); } line([u, spring], [u, spring + R * 0.12], 0.08);
  // Rings of brick around the arch, each a little farther out.
  for (const [r0, r1, h, m] of [[R + 0.02, R + 0.42, 0.06, BRICK2], [R + 0.42, R + 0.86, 0.14, BRICK], [R + 0.86, R + 0.98, 0.2, BRICK2]]) for (let i = 0; i < 20; i++) { const [a, b] = [i, i + 1].map((q) => PI - (q / 20) * PI), p = (r, t, e) => w.p(u + r * cos(t), spring + r * sin(t), e); k.quad(m, p(r0, a, h), p(r0, b, h), p(r1, b, h), p(r1, a, h)); k.quad(m, p(r1, a, h), p(r1, b, h), p(r1, b, 0), p(r1, a, 0)); k.quad(m, p(r0, b, h), p(r0, a, h), p(r0, a, -0.1), p(r0, b, -0.1)); }
  const g = (x, z, e) => w.p(u + x, z, e), kz = spring + R - 0.12, kt = spring + R + 1.45; k.quad(TRIM, g(-0.24, kz, 0.34), g(0.24, kz, 0.34), g(0.42, kt, 0.4), g(-0.42, kt, 0.4)); k.quad(TRIM, g(-0.24, kz, 0), g(-0.24, kz, 0.34), g(-0.42, kt, 0.4), g(-0.42, kt, 0)); k.quad(TRIM, g(0.24, kz, 0.34), g(0.24, kz, 0), g(0.42, kt, 0), g(0.42, kt, 0.4)); k.quad(TRIM, g(-0.42, kt, 0.4), g(0.42, kt, 0.4), g(0.42, kt, 0), g(-0.42, kt, 0)); k.quad(TRIM, g(-0.24, kz, 0), g(0.24, kz, 0), g(0.24, kz, 0.34), g(-0.24, kz, 0.34));
  slab(w, TRIM, u - R - 0.24, u + R + 0.24, z0 - 0.3, z0, 0.2);
}
/** A half-round window of colored glass, in rings of brick. */
function lunette(w, u, z, wide) {
  const R = wide / 2, o = -0.35, l = (a, b, t = 0.08) => k.bar(FRAME, w.p(...a, o), w.p(...b, o), t, 0.1); w.window(u, z - 0.02, z, wide, { arch: "round", deep: 0.45, glass: "glass #8b7f45", frame: FRAME, jamb: BRICK2, bars: 1, bar: 0.12, parts: 20 });
  for (let i = 1; i < 6; i++) { const a = (i / 6) * PI; l([u + R * 0.4 * cos(a), z + R * 0.4 * sin(a)], [u + R * cos(a), z + R * sin(a)]); } for (let i = 0; i < 10; i++) { const [a, b] = [i, i + 1].map((v) => (v / 10) * PI); l([u + R * 0.4 * cos(a), z + R * 0.4 * sin(a)], [u + R * 0.4 * cos(b), z + R * 0.4 * sin(b)]); }
  for (const [r0, r1, h, m] of [[R + 0.02, R + 0.5, 0.08, BRICK2], [R + 0.5, R + 0.62, 0.14, BRICK]]) for (let i = 0; i < 18; i++) { const [a, b] = [i, i + 1].map((q) => PI - (q / 18) * PI), p = (r, t, e) => w.p(u + r * cos(t), z + r * sin(t), e); k.quad(m, p(r0, a, h), p(r0, b, h), p(r1, b, h), p(r1, a, h)); k.quad(m, p(r1, a, h), p(r1, b, h), p(r1, b, 0), p(r1, a, 0)); } slab(w, TRIM, u - R - 0.5, u + R + 0.5, z - 0.3, z, 0.18); slab(w, TRIM, u - 0.22, u + 0.22, z + R - 0.05, z + R + 0.8, 0.22);
}
/** Doors of dark wood and glass, three pairs side by side, with lights over them. */
function doors(w, u, wide, top = 3.6, deep = 0.9) { w.window(u, 0.1, top, wide, { arch: "flat", deep, glass: "glass #3a403d", frame: "paint #33291f", jamb: STONE, bars: 1, bar: 0.14 }); const at = (a, b, c, d, o) => w.block("paint #3d3024", a, b, c, d, o - deep, { back: -deep }); const n = round(wide / 1.05); for (let i = 0; i <= n; i++) at(u - wide / 2 + (wide * i) / n - 0.07, u - wide / 2 + (wide * i) / n + 0.07, 0.1, top, 0.12); at(u - wide / 2, u + wide / 2, 2.5, 2.66, 0.14); at(u - wide / 2, u + wide / 2, 0.1, 0.5, 0.09); at(u - wide / 2, u + wide / 2, 1.15, 1.23, 0.1); }

// ---- The hall and its two towers ----

const CX = 14, TX = 15.9, BX = -15.1, BY = 20.75, T0 = 12, SHELF = 15.7;
{
  // The front, a little behind the towers. Three round windows over the doors.
  const w = k.wall(BRICK, [CX, -T0], [CX, T0], LOW, SHELF), L = w.long, c = L / 2, sp = 6.9; const open = [[c - sp - 2.3, c - sp + 2.3, 3.75, 1], [c - 2.2, c + 2.2, 3.45, 0], [c + sp - 2.3, c + sp + 2.3, 3.75, 1]];
  for (const s of [-1, 0, 1]) arched(w, c + s * sp, 6.75, 8.85, 3.7); for (const s of [-1, 1]) doors(w, c + s * sp, 4.6, 3.7); w.window(c, 1.1, 3.4, 4.4, { arch: "flat", deep: 0.5, glass: GLASS, frame: FRAME, jamb: STONE, bars: 4, rows: 1, bar: 0.1 });
  w.done(); footing(w, 0, L, open); cornice(w, 0, L, SHELF, 2.5, 1.05);
  // A row of posts and panels stands on the cornice, and carries the letters.
  slab(w, TRIM, 0, L, SHELF, SHELF + 0.45, 0.5, -0.5); slab(w, TRIM, 0, L, 16.85, 17.1, 0.55, -0.55); slab(w, TRIM2, 0, L, SHELF + 0.4, 16.9, 0.18, -0.2); for (const [a, b] of [[0, 1.4], [8.1, 9.3], [14.7, 15.9], [L - 1.4, L]]) slab(w, TRIM, a, b, SHELF + 0.4, 16.9, 0.42, -0.4); for (const [a, b] of [[1.7, 7.8], [16.2, L - 1.7]]) { const n = 26; for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) / n) * (b - a); slab(w, "stone #6f6857", u - 0.06, u + 0.06, SHELF + 0.55, 16.75, 0.2); } } slab(w, TRIM, 9.6, 14.4, SHELF + 0.4, 16.9, 0.3, -0.3);
  // The flat canopy of copper over the sidewalk, held by rods, with a fringe of small leaves.
  { const y0 = -10.6, y1 = 10.6, x1 = CX + 3.5; k.prism(AWN, box4(CX, y0, x1, y1), 4.1, 4.32, { base: true }); k.molding(AWN, box4(CX - 0.3, y0, x1, y1), [[0, 3.95], [0.05, 3.95], [0.08, 4.4], [0.2, 4.55], [0.2, 4.72], [0, 4.78]]); k.quad(AWN, [CX, y0, 4.78], [x1, y0, 4.75], [x1, y1, 4.75], [CX, y1, 4.78]); for (let i = 0; i < 48; i++) { const y = y0 + 0.22 + i * ((y1 - y0 - 0.44) / 47); k.box(AWN, x1 + 0.12, y, 0.08, 0.3, 3.78, 4.02); } for (let i = 0; i < 9; i++) k.box("lamp #ffe3b0", CX + 1.8, y0 + 1.3 + i * 2.32, 0.42, 0.42, 4.04, 4.1); for (const y of [-9, -3.4, 3.4, 9]) { k.bar(IRON, [x1 - 0.5, y, 4.7], [CX + 0.1, y, 7.6], 0.06); k.box(IRON, CX + 0.1, y, 0.12, 0.4, 7.4, 7.8); } }
}
for (const s of [-1, 1]) {
  // A tower. Its walls: the front, the side toward the middle, and the outer side.
  const [y0, y1] = s < 0 ? [-BY, -T0] : [T0, BY], f = k.wall(BRICK, [TX, y0], [TX, y1], LOW, SHELF), L = f.long, c = L / 2; sashes(f, c, 6.85, 10.75, 3.3); sashes(f, c, 1.25, 3.7, 4.2, { parts: [0.25, 0.5, 0.75], rail: 0.7 }); f.done(); footing(f, 0, L, [[c - 2.1, c + 2.1, 3.7, 0]], 5.25, 1, 1); cornice(f, 0, L, SHELF + 0.5, 2.9, 1.1, 1, 1);
  const inner = s < 0 ? k.wall(BRICK, [TX, y1], [CX - 0.4, y1], LOW, SHELF) : k.wall(BRICK, [CX - 0.4, y0], [TX, y0], LOW, SHELF); inner.done(); const [i0, i1] = s < 0 ? [1, 0] : [0, 1]; footing(inner, 0, inner.long, [], 5.25, i0, i1); cornice(inner, 0, inner.long, SHELF + 0.5, 2.9, 1.1, i0, i1);
  const side = s < 0 ? k.wall(BRICK, [BX, y0], [TX, y0], LOW, SHELF) : k.wall(BRICK, [TX, y1], [BX, y1], LOW, SHELF), at = s < 0 ? (u) => u - BX : (u) => TX - u; sashes(side, at(11.2), 6.85, 10.75, 3); sashes(side, at(11.2), 1.25, 3.7, 3.2); side.done(); footing(side, min(at(TX), at(5.9)), max(at(TX), at(5.9)), [[at(11.2) - 1.6, at(11.2) + 1.6, 3.7, 0]], 5.25, s > 0 ? 1 : 0, s < 0 ? 1 : 0); { const [j0, j1] = [min(at(TX), at(6.8)), max(at(TX), at(6.8))]; cornice(side, j0, j1, SHELF + 0.5, 2.9, 1.1, s > 0 ? 1 : 0, s < 0 ? 1 : 0); const [h0, h1] = [min(at(BX), at(6.8)), max(at(BX), at(6.8))]; cornice(side, h0, h1, SHELF + 0.2, 2.6, 1, s < 0 ? 1 : 0, s > 0 ? 1 : 0); }
  // Corner stones.
  for (const [w, u] of [[f, 0], [f, L - 0.62]]) for (let i = 0; i < 12; i++) if (i % 2) slab(w, BRICK2, u, u + 0.62, 6.1 + i * 0.58, 6.1 + i * 0.58 + 0.5, 0.05);
  // The steep roof with a curve at its foot, a round eye on each side, and a crown of iron.
  const x = TX - 4.35, y = (y0 + y1) / 2, g = (q) => rect(x, y, q * 2, q * 2), P = [[5.05, SHELF + 0.52], [4.75, SHELF + 0.95], [4.2, 17.8], [3.5, 19.8], [2.72, 22.2], [2, 24.9]]; k.skin(BROWN, P.map(([q, z]) => [g(q), z])); k.skin("copper #453d38", [[g(2), 24.85], [g(2.14), 24.95], [g(2.14), 25.1], [g(2.04), 25.18], [g(2.16), 25.45], [g(2.42), 25.65], [g(2.42), 25.85], [g(2.25), 25.92]]);
  for (let i = 0; i + 1 < P.length; i++) { const [[q0, h0], [q1, h1]] = [P[i], P[i + 1]], A = g(q0), B = g(q1); for (let e = 0; e < 4; e++) { const a = A[e], b = A[(e + 1) % 4], c2 = B[e], d = B[(e + 1) % 4], n = 15; for (let j = 0; j <= n; j++) { const v = (p, r, t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]; const t = j / n; k.bar("copper #564b45", [...v(a, b, t), h0], [...v(c2, d, t), h1], j % n ? 0.05 : 0.14, 0.12); } } }
  for (let e = 0; e < 4; e++) { const a = (e * PI) / 2; eye([x + cos(a) * 3.4, y + sin(a) * 3.4, 20], a, 0.78, 1.15); }
  crown(x, y, 2.1, 25.85);
}
/** A round window that stands out of a steep roof, in a stone ring with a scroll on both sides. `deep` is how far it reaches back into the roof. */
function eye([x, y, z], turn, r, deep) {
  const n = 18, C = cos(turn), S = sin(turn), p = (o, a, q) => [x + C * o - S * q * cos(a), y + S * o + C * q * cos(a), z + q * sin(a)], front = 0.55;
  for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((v) => (v / n) * 2 * PI), quad = (...q) => k.quad(TRIM, ...q); quad(p(front, a, r), p(front, a, r * 1.36), p(front, b, r * 1.36), p(front, b, r)); quad(p(front, a, r * 1.36), p(-deep, a, r * 1.36), p(-deep, b, r * 1.36), p(front, b, r * 1.36)); quad(p(front - 0.25, a, r), p(front, a, r), p(front, b, r), p(front - 0.25, b, r)); k.tri(GLASS, p(front - 0.22, 0, 0), p(front - 0.22, a, r), p(front - 0.22, b, r)); }
  for (const a of [0, PI / 2]) k.bar(TRIM, p(front - 0.18, a, r), p(front - 0.18, a + PI, r), 0.07); const q = (u, h, o) => [x + C * o - S * u, y + S * o + C * u, z + h];
  for (const [u, h, w, t] of [[0, r * 1.45, 0.42, 0.55], [r * 1.4, 0, 0.5, 0.5], [-r * 1.4, 0, 0.5, 0.5], [0, -r * 1.45, 0.5, 0.35]]) { const b = [q(u - w / 2, h - t / 2, front + 0.08), q(u + w / 2, h - t / 2, front + 0.08), q(u + w / 2, h + t / 2, front + 0.08), q(u - w / 2, h + t / 2, front + 0.08)], c = [q(u - w / 2, h - t / 2, -deep), q(u + w / 2, h - t / 2, -deep), q(u + w / 2, h + t / 2, -deep), q(u - w / 2, h + t / 2, -deep)]; k.quad(TRIM, ...b); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(TRIM, b[j], b[i], c[i], c[j]); } }
}
/** An iron crown on a tower: posts with knobs on the corners, and curls between two rails. */
function crown(x, y, h, z) {
  for (const [a, b] of rect(x, y, h * 2, h * 2)) k.lathe(IRON, a, b, [[0.16, z], [0.16, z + 0.3], [0.09, z + 0.42], [0.09, z + 1.7], [0.22, z + 1.85], [0.22, z + 1.98], [0.08, z + 2.12], [0.17, z + 2.4], [0.06, z + 2.62], [0.01, z + 3.05]], 8);
  const r = rect(x, y, h * 2, h * 2); for (let i = 0; i < 4; i++) { const w = k.wall(IRON, r[i], r[(i + 1) % 4], z, z + 0.01), L = w.long, p = (u, v) => w.p(u, v, 0); for (const v of [0.18, 1.3]) k.bar(IRON, p(0, z + v), p(L, z + v), 0.07); const n = 5, st = L / n; for (let j = 0; j < n; j++) { const c = (j + 0.5) * st; k.bar(IRON, p(c, z + 0.18), p(c, z + 1.75), 0.05); for (const s of [-1, 1]) for (let q = 0; q < 6; q++) { const f = (v) => { const a = -PI / 2 + (v / 6) * PI * 1.35; return p(c + s * (0.22 + 0.2 * cos(a)) * 1, z + 0.72 + 0.42 * sin(a)); }; k.bar(IRON, f(q), f(q + 1), 0.045); } k.bar(IRON, p(c - 0.14, z + 1.58), p(c + 0.14, z + 1.58), 0.05); } }
}
{ // The back of the hall: brick, a stone belt, and three round windows of colored glass.
  const w = k.wall(BRICK, [BX, BY], [BX, -BY], LOW, SHELF), L = w.long, c = L / 2; for (const u of [-14.6, -7.3, 0, 7.3, 14.6]) { lunette(w, c + u, 9.7, 4.1); w.window(c + u, 0.55, 3.7, 2.9, { arch: "round", rise: 0.18, deep: 0.35, glass: GLASS, frame: FRAME, jamb: BRICK2, bars: 3, rows: 2, bar: 0.1 }); for (const s of [-1, 0, 1]) slab(w, s ? BRICK2 : TRIM, c + u + s * 1.1 - 0.2, c + u + s * 1.1 + 0.2, s ? 4 : 4.18, 4.75, 0.1); }
  w.done(); band(w, TRIM2, 0, L, [[0, 5.5], [0.16, 5.6], [0.2, 5.9], [0, 6]], 1, 1); band(w, TRIM2, 0, L, [[0, 13.3], [0.14, 13.38], [0.14, 13.6], [0, 13.7]], 1, 1); band(w, STONE, 0, L, [[0.2, LOW], [0.2, 0.35], [0, 0.5]], 1, 1); for (const u of [-18.2, -10.95, -3.65, 3.65, 10.95, 18.2]) slab(w, BRICK, c + u - 0.5, c + u + 0.5, 0.4, 5.55, 0.16); cornice(w, 0, L, SHELF + 0.2, 2, 1, 1, 1);
  // The frame of steel with the name of the shopping street behind it.
  const f = (y, z) => [BX - 1.4, y, z]; for (const z of [15.4, 17.2]) k.bar(IRON, f(-10.6, z), f(10.6, z), 0.07); for (const y of [-10.6, -3.5, 3.5, 10.6]) { k.bar(IRON, f(y, 13.4), f(y, 17.6), 0.09); k.bar(IRON, f(y, 13.4), [BX, y, 13.4], 0.09); } words("THE GATEWAY", 1.45, 0.2, (u, h, o) => [BX - 1.45 - o, -u, 15.55 + h], "neon #ffd98a"); }

/** The great roof. Its slopes bend a little, a dark band flares at the top, and the crown is nearly flat. */
{
  const X0 = BX - 0.75, X1 = 7.1, Y = BY + 0.75, z0 = SHELF + 0.3, P = [[0, z0], [0.5, z0 + 0.5], [1.7, 18.9], [2.75, 22], [3.65, 25], [4.35, 27.6]], R = (d) => box4(X0 + d, -Y + d * 0.95, X1 - d, Y - d * 0.95);
  for (let i = 0; i + 1 < P.length; i++) { const [[d0, h0], [d1, h1]] = [P[i], P[i + 1]], A = R(d0), B = R(d1); for (let e = 0; e < 4; e++) { const a = A[e], b = A[(e + 1) % 4], c = B[e], d = B[(e + 1) % 4], n = round(hypot(b[0] - a[0], b[1] - a[1]) / 0.62), v = (p, q, t, z) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z]; for (let j = 0; j < n; j++) { const m = GREEN[abs(round(sin(j * 12.9 + e * 7 + i * 3) * 43758)) % 3]; k.quad(m, v(a, b, j / n, h0), v(a, b, (j + 1) / n, h0), v(c, d, (j + 1) / n, h1), v(c, d, j / n, h1)); k.bar("copper #6f8579", v(a, b, j / n, h0), v(c, d, j / n, h1), j ? 0.05 : 0.2, 0.12); } } }
  const f = (d) => R(4.35 - d); k.skin(DARK, [[f(0), 27.55], [f(0.12), 27.62], [f(0.12), 27.8], [f(0), 27.9], [f(0.1), 28.8], [f(0.5), 29.1], [f(0.5), 29.35]], { cap: false }); k.skin("copper #7f8f86", [[f(0.5), 29.34], [box4(-4.6, -13, -4.3, 13), 30.1]]);
  for (const y of [-7.6, 7.6]) lantern(y); for (const y of [-12, 0, 12]) k.lathe(DARK, -4.5, y, [[0.1, 30], [0.1, 30.5], [0.2, 30.55], [0.02, 30.8]], 8);
  // Two dormers with a round window under a small arch look out over the front.
  function lantern(y) { const x = 4.35, z = 21.2; eye([x, y, z + 0.5], 0, 0.72, 3); k.prism(TRIM, rect(x - 0.9, y, 2.7, 2.5), z - 1.05, z - 0.55, { base: true }); for (const s of [-1, 1]) k.prism(TRIM, rect(x - 0.9, y + s * 1.05, 2.6, 0.42), z - 0.6, z + 1.05); k.prism(TRIM, rect(x - 0.9, y, 2.8, 1.5), z + 1.5, z + 1.95, { base: true }); }
  // The flat roof behind the front's railing.
  k.quad(TRIM, [CX, -T0 - 1, SHELF + 0.12], [CX, T0 + 1, SHELF + 0.12], [5, T0 + 1, SHELF + 0.12], [5, -T0 - 1, SHELF + 0.12]); k.quad("dull #8b877b", [5.4, -BY, SHELF + 0.3], [TX - 0.2, -BY, SHELF + 0.3], [TX - 0.2, BY, SHELF + 0.3], [5.4, BY, SHELF + 0.3]);
}

// ---- Letters ----

/** Plain letters drawn with straight strokes, each about 0.62 as wide as it is tall. */
function words(text, high, thick, place, m, side = m) {
  const O = [[0.18, 0], [0.44, 0], [0.62, 0.2], [0.62, 0.8], [0.44, 1], [0.18, 1], [0, 0.8], [0, 0.2], [0.18, 0]], F = { U: [[[0, 1], [0, 0.2], [0.18, 0], [0.44, 0], [0.62, 0.2], [0.62, 1]]], N: [[[0, 0], [0, 1], [0.62, 0], [0.62, 1]]], I: [[[0.31, 0], [0.31, 1]]], O: [O], P: [[[0, 0], [0, 1], [0.46, 1], [0.62, 0.86], [0.62, 0.6], [0.46, 0.45], [0, 0.45]]], A: [[[0, 0], [0.31, 1], [0.62, 0]], [[0.12, 0.33], [0.5, 0.33]]], C: [[[0.62, 0.78], [0.44, 1], [0.18, 1], [0, 0.8], [0, 0.2], [0.18, 0], [0.44, 0], [0.62, 0.22]]], F: [[[0, 0], [0, 1], [0.6, 1]], [[0, 0.52], [0.48, 0.52]]], R: [[[0, 0], [0, 1], [0.46, 1], [0.62, 0.86], [0.62, 0.62], [0.46, 0.48], [0, 0.48]], [[0.3, 0.48], [0.62, 0]]], L: [[[0, 1], [0, 0], [0.58, 0]]], D: [[[0, 0], [0, 1], [0.4, 1], [0.62, 0.78], [0.62, 0.22], [0.4, 0], [0, 0]]], T: [[[0, 1], [0.62, 1]], [[0.31, 1], [0.31, 0]]], H: [[[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.5], [0.62, 0.5]]], E: [[[0.6, 1], [0, 1], [0, 0], [0.6, 0]], [[0, 0.52], [0.48, 0.52]]], G: [[[0.62, 0.78], [0.44, 1], [0.18, 1], [0, 0.8], [0, 0.2], [0.18, 0], [0.44, 0], [0.62, 0.22], [0.62, 0.48], [0.36, 0.48]]], W: [[[0, 1], [0.16, 0], [0.38, 0.8], [0.6, 0], [0.76, 1]]], Y: [[[0, 1], [0.31, 0.5], [0.62, 1]], [[0.31, 0.5], [0.31, 0]]], " ": [] };
  const wide = (c) => (c === "I" ? 0.3 : c === " " ? 0.4 : c === "W" ? 0.76 : 0.62), total = [...text].reduce((t, c) => t + wide(c) + 0.26, -0.26); let x = -total / 2;
  for (const c of text) { const dx = c === "I" ? -0.16 : 0; for (const line of F[c]) for (let i = 0; i + 1 < line.length; i++) { const e = (p, o) => place((x + dx + p[0]) * high, p[1] * high, o); const [a, b] = [line[i], line[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * (thick / high / 2), ((b[0] - a[0]) / l) * (thick / high / 2)], t = [((b[0] - a[0]) / l) * (thick / high / 2) * 0.7, ((b[1] - a[1]) / l) * (thick / high / 2) * 0.7], q = [[a[0] - t[0] - n[0], a[1] - t[1] - n[1]], [b[0] + t[0] - n[0], b[1] + t[1] - n[1]], [b[0] + t[0] + n[0], b[1] + t[1] + n[1]], [a[0] - t[0] + n[0], a[1] - t[1] + n[1]]]; k.quad(m, ...q.map((p) => e(p, 0.2))); k.quad(side, ...[...q].reverse().map((p) => e(p, 0))); for (let j = 0; j < 4; j++) { const [p, r] = [q[j], q[(j + 1) % 4]]; k.quad(side, e(p, 0), e(r, 0), e(r, 0.2), e(p, 0.2)); } } x += wide(c) + 0.26; }
}
{
  const X = CX + 0.15, face = (y, z) => (u, h, o) => [X + 0.3 + o, y + u, z + h]; words("UNION", 1.62, 0.36, face(-4.6, 17.3), "neon #ffcf3a", "paint #b98e1c"); words("PACIFIC", 1.62, 0.36, (u, h, o) => [X + 0.3 + o, 4.6 + u * 0.9, 17.3 + h], "neon #ffcf3a", "paint #b98e1c"); for (const [a, b] of [[-8.2, -1.2], [0.2, 9]]) { k.bar(IRON, [X + 0.2, a, 17.25], [X + 0.2, b, 17.25], 0.1); k.bar(IRON, [X + 0.2, a, 18.6], [X + 0.2, b, 18.6], 0.05); for (let y = a; y <= b; y += 1.65) k.bar(IRON, [X + 0.15, y, 17], [X + 0.15, y, 18.9], 0.05); }
  // The railroad's shield above the letters belongs to the railroad, so it is left out.
  k.lathe("metal #c9cdcf", 0.5, 0, [[0.12, 29], [0.1, 34], [0.05, 41], [0.16, 41.05], [0.16, 41.25], [0.01, 41.4]], 8);
}

// ---- The wings ----

/** Brick blocks that step in and out beside a pair of windows, and between them. */
const teeth = (w, u) => { for (let i = 0; i < 8; i++) { const z = 6.55 + i * 0.44, e = i % 2 ? 0.2 : 0.34; for (const s of [-1, 1]) { const [a, b] = [u + s * 1.58, u + s * (1.58 + e)].sort((p, q) => p - q); slab(w, BRICK2, a, b, z + 0.02, z + 0.42, 0.08); } slab(w, BRICK2, u - 0.32, u + 0.32, z + 0.02, z + 0.42, i % 2 ? 0.05 : 0.09); } };


for (const s of [-1, 1]) {
  const X0 = -15, X1 = 5.95, near = BY * s, far = 59.3 * s, EAVE = 11.75, top = 11.3, bays = 6, AT = [3.05, 9.3, 15.7, 22.1, 28.5, 35.2];
  const front = s < 0 ? k.wall(BRICK, [X1, far], [X1, near], LOW, top) : k.wall(BRICK, [X1, near], [X1, far], LOW, top), back = s < 0 ? k.wall(BRICK, [X0, near], [X0, far], LOW, top) : k.wall(BRICK, [X0, far], [X0, near], LOW, top), end = s < 0 ? k.wall(BRICK, [X0, far], [X1, far], LOW, top) : k.wall(BRICK, [X1, far], [X0, far], LOW, top);
  for (const w of [front, back]) {
    const flip = (w === front) === (s > 0), at = (i) => (flip ? AT[i] : w.long - AT[i]), gaps = []; for (let i = 0; i < bays; i++) { const u = at(i); for (const q of [-0.95, 0.95]) sashes(w, u + q, 6.6, 9.9, 1.2, { parts: [], rail: 0.62 }); teeth(w, u); if (w === front) for (let q = -3; q <= 3; q++) { const P = (e, z, o) => w.p(u + e, z, o), [a, b] = [(q - 0.44) * 0.5, (q + 0.44) * 0.5], [e, f] = [(q - 0.44) * 0.78, (q + 0.44) * 0.78], h = 5.12 + (q ? 0 : 0.18), m = q ? STONE : TRIM, o = q ? 0.2 : 0.27; k.quad(m, P(a, 3.86, o), P(b, 3.86, o), P(f, h, o), P(e, h, o)); k.quad(m, P(a, 3.86, 0.1), P(a, 3.86, o), P(e, h, o), P(e, h, 0.1)); k.quad(m, P(b, 3.86, o), P(b, 3.86, 0.1), P(f, h, 0.1), P(f, h, o)); } if ((i === 1 || i === 4) && w === front) { doors(w, u, 3.4, 3.8, 0.6); gaps.push([u - 1.7, u + 1.7, 3.8, 1]); } else { w.window(u, 1.1, 3.75, 3.4, { arch: "flat", deep: 0.35, glass: GLASS, frame: FRAME, jamb: STONE, bars: 3, rows: 1, bar: 0.1 }); gaps.push([u - 1.7, u + 1.7, 3.75, 0]); } }
    w.done(); const [e0, e1] = flip ? [0, 1] : [1, 0]; footing(w, 0, w.long, gaps, 5.25, e0, e1); cornice(w, 0, w.long, EAVE, 1.3, 0.85, e0, e1); if (w === front) for (let i = 0; i + 1 < bays; i += 1) { const u = (at(i) + at(i + 1)) / 2; if (u > 1 && u < w.long - 1) { k.lathe(IRON, ...w.p(u, 0, 0.55).slice(0, 2), [[0.05, 3.1], [0.12, 3.2], [0.12, 3.26]], 8); k.lathe("lamp #ffe5b8", ...w.p(u, 0, 0.55).slice(0, 2), [[0.12, 3.26], [0.2, 3.45], [0.16, 3.7], [0.03, 3.8]], 8); k.bar(IRON, w.p(u, 3.1, 0.12), w.p(u, 3.1, 0.55), 0.05); } }
  }
  { const L = end.long; for (const u of [4, L / 2, L - 4]) { for (const q of [-0.95, 0.95]) sashes(end, u + q, 6.6, 9.9, 1.2, { parts: [], rail: 0.62 }); } end.window(L / 2, 1.1, 3.75, 3.4, { arch: "flat", deep: 0.35, glass: GLASS, frame: FRAME, jamb: STONE, bars: 3, rows: 1, bar: 0.1 }); for (const u of [4, L - 4]) end.window(u, 1.1, 3.75, 2.6, { arch: "flat", deep: 0.35, glass: GLASS, frame: FRAME, jamb: STONE, bars: 2, rows: 1, bar: 0.1 }); end.done(); footing(end, 0, L, [[2.7, 5.3, 3.75, 0], [L / 2 - 1.7, L / 2 + 1.7, 3.75, 0], [L - 5.3, L - 2.7, 3.75, 0]], 5.25, 1, 1); cornice(end, 0, L, EAVE, 1.3, 0.85, 1, 1); }
  // The roof: steep near the eave, then nearly flat up to a ridge, with a hip at its end. Sheets run up it in strips.
  const e = 0.75, P = [[0, EAVE + 0.06], [1.2, 13.45], [2.5, 14.85], [3.7, 15.9], [4.9, 16.85], [8, 17.8], [11.2, 18.6]], mid = (X0 + X1) / 2, yEnd = far + s * e, yIn = near - s * 1, S = (d, y) => [[X1 + e - d, y], [X0 - e + d, y]];
  const strip = (a0, a1, b0, b1, h0, h1, n) => { for (let j = 0; j < n; j++) { const v = (p, q, t, z) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z], m = GREEN[abs(round(sin(j * 9.1 + h0 * 5) * 9999)) % 3]; k.quad(m, v(a0, a1, j / n, h0), v(a0, a1, (j + 1) / n, h0), v(b0, b1, (j + 1) / n, h1), v(b0, b1, j / n, h1)); k.bar("copper #72887c", v(a0, a1, j / n, h0), v(b0, b1, j / n, h1), 0.045, 0.1); } };
  for (let i = 0; i + 1 < P.length; i++) { const [[d0, h0], [d1, h1]] = [P[i], P[i + 1]], ya = yEnd - s * d0, yb = yEnd - s * d1, [A0, A1] = [S(d0, ya)[0], S(d0, ya)[1]], [B0, B1] = [S(d1, yb)[0], S(d1, yb)[1]], n = 56; const E0 = [A0[0], yIn], E1 = [B0[0], yIn], F0 = [A1[0], yIn], F1 = [B1[0], yIn]; if (s > 0) { strip(E0, A0, E1, B0, h0, h1, n); strip(A0, A1, B0, B1, h0, h1, i < 4 ? 24 : 12); strip(A1, F0, B1, F1, h0, h1, n); } else { strip(A0, E0, B0, E1, h0, h1, n); strip(A1, A0, B1, B0, h0, h1, i < 4 ? 24 : 12); strip(F0, A1, F1, B1, h0, h1, n); } }
  k.bar(DARK, [mid, yEnd - s * 11, 18.65], [mid, yIn, 18.65], 0.3, 0.2);
  for (let i = 0; i < bays - 1; i++) { const y = s * (BY + AT[i]); eye([X1 + e - 1.55, y, 13.7], 0, 0.62, 1.2); eye([X0 - e + 1.55, y, 13.7], PI, 0.62, 1.2); } for (const x of [X0 + 4, mid, X1 - 4]) eye([x, yEnd - s * 1.55, 13.7], (s * PI) / 2, 0.62, 1.2);
}

// ---- The shops and passages behind the hall, around a small court ----

{
  const hip = (x0, y0, x1, y1, z0, z1) => { const h = min(x1 - x0, y1 - y0) / 2, tall = y1 - y0 > x1 - x0, a = tall ? [(x0 + x1) / 2, y0 + h] : [x0 + h, (y0 + y1) / 2], b = tall ? [(x0 + x1) / 2, y1 - h] : [x1 - h, (y0 + y1) / 2], P = box4(x0, y0, x1, y1), up = (p) => [...p, z0], A = [...a, z1], B = [...b, z1]; if (tall) { k.tri(TIN, up(P[0]), up(P[1]), A); k.quad(TIN, up(P[1]), up(P[2]), B, A); k.tri(TIN, up(P[2]), up(P[3]), B); k.quad(TIN, up(P[3]), up(P[0]), A, B); } else { k.quad(TIN, up(P[0]), up(P[1]), B, A); k.tri(TIN, up(P[1]), up(P[2]), B); k.quad(TIN, up(P[2]), up(P[3]), A, B); k.tri(TIN, up(P[3]), up(P[0]), A); } k.molding(DARK, P, [[-0.75, z0 - 0.3], [0, z0 - 0.3], [0.08, z0 - 0.05], [0.08, z0 + 0.05], [-0.1, z0 + 0.06]]); const q = (x, y) => [x, y, z0 + ((z1 - z0) * min(x - x0, x1 - x, y - y0, y1 - y)) / h + 0.03]; for (let x = x0 + 0.6; x < x1; x += 0.6) for (const [y, d] of [[y0, 1], [y1, -1]]) { const t = min(h, x - x0, x1 - x); if (t > 0.3) k.bar("metal #6c7375", q(x, y + d * 0.02), q(x, y + d * t * 0.98), 0.05, 0.08); } for (let y = y0 + 0.6; y < y1; y += 0.6) for (const [x, d] of [[x0, 1], [x1, -1]]) { const t = min(h, y - y0, y1 - y); if (t > 0.3) k.bar("metal #6c7375", q(x + d * 0.02, y), q(x + d * t * 0.98, y), 0.05, 0.08); } };
  /** Shop fronts: wide panes between posts of stone, with a low arch when `round`. */
  const shop = (a, b, high, { every = 4.2, arch = "flat" } = {}) => { const w = k.wall(GRAY, a, b, LOW, high), n = max(1, round(w.long / every)), st = w.long / n; if (w.long > 1.6) for (let i = 0; i < n; i++) w.window((i + 0.5) * st, 0.35, high - (arch === "flat" ? 1.1 : 1.9), st - 1, { arch: arch === "flat" ? "flat" : "round", rise: 0.4, deep: 0.3, glass: GLASS, frame: DARK, jamb: GRAY, bars: 3, rows: arch === "flat" ? 1 : 2, bar: 0.08 }); w.done(); w.course(TRIM2, 0, w.long, [[0, high - 0.6], [0.14, high - 0.5], [0.14, high - 0.3], [0, high - 0.2]]); };
  const ring = (P, high, o) => P.forEach((p, i) => shop(p, P[(i + 1) % P.length], high, o));
  for (const s of [-1, 1]) {
    // A passage from the hall to a small pavilion with arched windows.
    const y0 = s < 0 ? -20.9 : 9.5, y1 = s < 0 ? -9.5 : 20.9, px = [-46.4, -37.6], p0 = s < 0 ? -21.2 : 4.9, p1 = s < 0 ? -7 : 21.2; for (const [a, b] of [[[-37.6, y0], [BX, y0]], [[BX, y1], [-37.6, y1]]]) shop(a, b, 4.9); hip(-38.6, y0 - 0.7, BX + 0.1, y1 + 0.7, 5, 7.3); ring(box4(px[0], p0, px[1], p1), 4.3, { arch: "round", every: 4.6 }); hip(px[0] - 0.8, p0 - 0.8, px[1] + 0.8, p1 + 0.8, 4.4, 8.1);
    // Shops that step along a curve from the pavilion to the end of the wing.
    const M = (s > 0 ? [[-44.4, 21.3], [-42, 25.3], [-40.1, 29.2], [-38.2, 32.9], [-35.7, 36.8], [-32.9, 40.1], [-30.3, 43.6], [-27.5, 46.8], [-23.8, 50], [-20.6, 50.1], [-20.6, 59], [-15, 59]] : [[-45.3, -21.3], [-44.3, -25.4], [-41.9, -29.5], [-40.2, -33.2], [-37.5, -36.9], [-33, -40.3], [-30.3, -44], [-27, -46.9], [-24, -49.8], [-20.5, -49.6], [-20.5, -47.4], [-15, -51]]), line = s > 0 ? [...M].reverse() : M; for (let i = 0; i + 1 < line.length; i++) shop(line[i], line[i + 1], 4.6, { every: 4.6 });
    const c = [-26, s * 32], inn = (p, d) => { const l = hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + ((c[0] - p[0]) * d) / l, p[1] + ((c[1] - p[1]) * d) / l]; }, rim = (m, d0, z0, d1, z1) => { for (let i = 0; i + 1 < line.length; i++) k.quad(m, [...inn(line[i], d0), z0], [...inn(line[i + 1], d0), z0], [...inn(line[i + 1], d1), z1], [...inn(line[i], d1), z1]); }; rim(DARK, 0.1, 4.33, -0.7, 4.35); rim(DARK, -0.7, 4.35, -0.75, 4.65); rim(TIN, -0.75, 4.65, 4.2, 6.3); rim(DARK, 4.2, 6.3, 4.25, 4.4); for (let i = 0; i + 1 < line.length; i++) sky("dull #97938a", [...inn(line[i], 4.2), 4.4], [...inn(line[i + 1], 4.2), 4.4], [BX, s * 32, 4.4]); sky("dull #97938a", [BX, s * 20.9, 4.4], [BX, s * 32, 4.4], [-40, s * 20.9, 4.4]);
  }
}
void atan2; void gon;
k.save(out);
