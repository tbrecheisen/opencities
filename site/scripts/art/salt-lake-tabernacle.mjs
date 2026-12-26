// The Salt Lake Tabernacle: an oval dome of aluminum sheets, 76 meters long, over a deep cream cornice and 44 piers of red sandstone, with doors and tall windows between them.
// The dome's curve, its ridge and its vents come from the public 2013 laser scan. The number of piers and their spacing follow the Historic American Engineering Record's drawings of 1971.
// Doors, windows, cornice and seams follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/salt-lake-tabernacle.mjs OUT.glb
import { kit, rect, roll } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, floor, hypot, max, min, round, sin, sqrt } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/salt-lake-tabernacle.mjs OUT.glb");
const k = kit(), LOW = -4, STONE = ["stone #b0806b", "stone #bd9a80", "stone #a06d5a", "stone #c4aa90", "stone #9d7b6c"], CREAM = "flood #e6dcc8", CREAM2 = "flood #d8ccb5", TIN = ["metal #c9ced2", "metal #c1c7cc", "metal #d1d5d8"], SEAM = "metal #aab1b7", WHITE = "paint #ece5d6", GLASS = "glass #353c40", DOOR = "paint #8a4a2c", DOOR2 = "paint #5f301c", FLOOR = "stone #c4bcae";

/** A straight bar whose sides face outward. */
k.bar = (m, a, b, w, h = w) => {
  const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, u = d.map((v) => v / l), s = abs(u[2]) > 0.95 ? [1, 0, 0] : [u[1] / hypot(u[0], u[1]), -u[0] / hypot(u[0], u[1]), 0], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], at = (p, i, j) => p.map((v, q) => v + (s[q] * i * w + t[q] * j * h) / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  c.forEach(([i, j], n) => { const [x, y] = c[(n + 1) % 4]; k.quad(m, at(a, i, j), at(b, i, j), at(b, x, y), at(a, x, y)); }); k.quad(m, ...c.map(([i, j]) => at(a, i, j))); k.quad(m, ...[...c].reverse().map(([i, j]) => at(b, i, j)));
};

// ---- The oval: two half circles joined by straight sides, half as long as `S` ----

const S = 14.65, R = 22.7;
const LINE = 23, AROUND = 4 * S + 2 * PI * LINE;
/** A spot `r` from the spine, `d` meters along the line of the piers, and the way out from there. It starts in the middle of the north side and runs west, counterclockwise. */
const ring = (d, r) => { d = ((d % AROUND) + AROUND) % AROUND; const arc = PI * LINE; if (d <= S) return { p: [-d, r], n: [0, 1] }; d -= S; if (d <= arc) { const a = PI / 2 + d / LINE; return { p: [-S + r * cos(a), r * sin(a)], n: [cos(a), sin(a)] }; } d -= arc; if (d <= 2 * S) return { p: [-S + d, -r], n: [0, -1] }; d -= 2 * S; if (d <= arc) { const a = -PI / 2 + d / LINE; return { p: [S + r * cos(a), r * sin(a)], n: [cos(a), sin(a)] }; } d -= arc; return { p: [S - d, r], n: [0, 1] }; };

// ---- The dome ----

/** How high the roof is at a distance from its spine, as the scan has it. */
const BASE = 7.55, TOP = 22.95, high = (r) => BASE + (TOP - BASE) * sqrt(max(0, 1 - (r / R) ** 2)) ** 0.97;
{
  // Rows of sheets from the eave to the ridge, each about 1.3 meters tall on the slope.
  const rows = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * (PI / 2); rows.push([R * cos(a), high(R * cos(a))]); } rows[26] = [0, TOP];
  // Its lowest meters bend outward over the cornice.
  rows.splice(0, 3, [24.4, 7.78], [23.75, 7.98], [23.2, 8.4], [22.85, 9.1]); const N = rows.length - 1;
  const COLS = round(AROUND / 1.14), step = AROUND / COLS, at = (d, r, z) => { const { p } = ring(d, r); return [...p, z]; };
  const straight = (d) => { const n = ring(d, 1).n; return abs(n[0]) < 1e-6; };
  for (let c = 0; c < COLS; c++) for (let i = 0; i < N; i++) {
    const [[r0, z0], [r1, z1]] = [rows[i], rows[i + 1]], a = c * step, b = a + step, m = TIN[floor(roll(c * 7.3 + floor((i + (c % 2)) / 2) * 3.1) * 3)];
    if (r1 > 0.01 || straight((a + b) / 2)) k.quad(m, at(a, r0, z0), at(b, r0, z0), at(b, r1, z1), at(a, r1, z1)); else k.tri(m, at(a, r0, z0), at(b, r0, z0), at(a, 0, z1));
    // A standing seam along the sheet's edge. On the round ends, fewer of them reach the top.
    const tight = !straight(a), stop = tight ? [1.2, 9, 4.5, 12, 2.4, 10, 5.5, 13][c % 8] : 0;
    if (r0 > stop) { const { n } = ring(a, 1), t = [-n[1], n[0]], w = 0.045, h = 0.085, l = hypot(r1 - r0, z1 - z0), u = [(z1 - z0) / l, (r0 - r1) / l], q = (r, z, s, o) => { const p = ring(a, r).p; return [p[0] + t[0] * s * w + n[0] * u[0] * o, p[1] + t[1] * s * w + n[1] * u[0] * o, z + u[1] * o]; }; k.quad(SEAM, q(r0, z0, -1, h), q(r0, z0, 1, h), q(r1, z1, 1, h), q(r1, z1, -1, h)); k.quad(SEAM, q(r0, z0, -1, 0), q(r0, z0, -1, h), q(r1, z1, -1, h), q(r1, z1, -1, 0)); k.quad(SEAM, q(r0, z0, 1, h), q(r0, z0, 1, 0), q(r1, z1, 1, 0), q(r1, z1, 1, h)); }
    // The lap where one sheet ends over the next. Neighbors are half a sheet apart.
    if (i && (i + c) % 2 === 0 && r0 > 3) { const l = hypot(r1 - r0, z1 - z0), o = 0.035, e = (d, f) => { const r = r0 + ((r1 - r0) * f) / l, z = z0 + ((z1 - z0) * f) / l, g = ring(d, 1).n, p = ring(d, r).p, nz = (r0 - r1) / l, nr = (z1 - z0) / l; return [p[0] + g[0] * nr * o, p[1] + g[1] * nr * o, z + nz * o]; }; k.quad(SEAM, e(a, 0), e(b, 0), e(b, 0.07), e(a, 0.07)); }
  }
}
/** Bands that run all the way around: `line` is a list of [from the spine, up]. */
const around = (m, line, many = 132) => { for (let i = 0; i < many; i++) { const a = (i / many) * AROUND, b = ((i + 1) / many) * AROUND; for (let j = 0; j + 1 < line.length; j++) { const [[r0, z0], [r1, z1]] = [line[j], line[j + 1]], p = (d, r, z) => [...ring(d, r).p, z]; k.quad(m, p(a, r0, z0), p(b, r0, z0), p(b, r1, z1), p(a, r1, z1)); } } };
// The gutter at the roof's foot, and little hooks that hold it.
around("metal #b4bac0", [[24.1, 7.42], [24.42, 7.46], [24.46, 7.72], [24.34, 7.76], [24.26, 7.66], [23.8, 7.7]]);
for (let i = 0; i < 176; i++) { const { p, n } = ring((i / 176) * AROUND, 24.48), t = [-n[1], n[0]]; k.prism("metal #b4bac0", [[p[0] - t[0] * 0.04 - n[0] * 0.1, p[1] - t[1] * 0.04 - n[1] * 0.1], [p[0] - t[0] * 0.04 + n[0] * 0.08, p[1] - t[1] * 0.04 + n[1] * 0.08], [p[0] + t[0] * 0.04 + n[0] * 0.08, p[1] + t[1] * 0.04 + n[1] * 0.08], [p[0] + t[0] * 0.04 - n[0] * 0.1, p[1] + t[1] * 0.04 - n[1] * 0.1]].reverse().reverse(), 7.4, 7.95, { base: true }); }
// The cornice: tall flat bands that step in toward the piers.
around(CREAM, [[20.2, 5.12], [23.7, 5.12], [23.7, 5.62], [23.78, 5.66], [23.78, 5.76], [23.86, 5.8], [23.86, 5.9]]); around(CREAM2, [[23.86, 5.9], [23.72, 5.96], [23.72, 6.42], [23.76, 6.66], [23.88, 6.88], [24.08, 7.04]]); around(CREAM, [[24.08, 7.04], [24.16, 7.08], [24.16, 7.18], [24.24, 7.22], [24.24, 7.5], [24.1, 7.5]]);

// ---- The ridge: a low curb, and a vent near each end ----

k.box("metal #dfe1e0", -0.5, 0, 18.6, 2.5, TOP - 0.5, 23.72); k.molding("metal #cfd3d5", rect(-0.5, 0, 18.6, 2.5), [[0, 23.6], [0.14, 23.68], [0.14, 23.8], [0, 23.84]]); k.flat("metal #c5cacd", rect(-0.5, 0, 18.8, 2.7), 23.83);
for (const s of [-1, 1]) {
  const x = s * 13.4 + (s < 0 ? 0.4 : 0.4), y = 0, g = (q) => rect(x, y, q, q), M = "metal #cdd6d3";
  k.skin(M, [[g(3), TOP - 1.4], [g(3), 23.35], [g(2.7), 23.5], [g(2.3), 23.5], [g(2.3), 24.5], [g(2.72), 24.62], [g(2.72), 24.78], [g(1.1), 25.12], [g(1.1), 25.2]]);
  const r = g(2.3); for (let i = 0; i < 4; i++) { const w = k.wall(M, r[i], r[(i + 1) % 4], 23.5, 24.5); for (let j = 0; j < 7; j++) w.block("metal #97a3a1", 0.28, w.long - 0.28, 23.6 + j * 0.125, 23.66 + j * 0.125, 0.04); for (const u of [0.1, w.long - 0.28]) w.block(M, u, u + 0.18, 23.5, 24.5, 0.06); }
}

// ---- The piers and what stands between them ----

const IN = 20.7, OUT = 23.4, FACE = 21.05;
/** Where the 44 piers stand along the oval: nine on each long side, 12 feet apart, and thirteen around each end. */
const SPOTS = (() => { const arc = PI * LINE, side = Array.from({ length: 9 }, (_, i) => (i - 4) * 3.66), end = Array.from({ length: 13 }, (_, i) => ((i + 1) / 14) * arc); return [...side.map((v) => v), ...end.map((v) => S + v), ...side.map((v) => 2 * S + arc - S + S + v), ...end.map((v) => 3 * S + arc + v)]; })();
for (const [i, d] of SPOTS.entries()) {
  const { n } = ring(d, 1), t = [-n[1], n[0]], c = (r, s) => { const { p } = ring(d, r); return [p[0] + t[0] * s, p[1] + t[1] * s]; };
  // Each pier is laid in rows of red and tan blocks of different sizes and tones, on its front and on both long sides.
  const w = 0.46, box = (m, r0, r1, a, b, z0, z1, o) => k.prism(m, [c(r1, a), c(r1, b), c(r0, b), c(r0, a)], z0, z1, o); box(STONE[2], IN, OUT + 0.02, -w, w, LOW, 0.05, { cap: false });
  let z = 0.02, row = 0; while (z < 4.36) { const h = min(4.42 - z, 0.22 + 0.2 * roll(i * 5 + row * 3.7)); for (const [face, long, at] of [[0, 2 * w, (u, o) => c(OUT + o, -w + u)], [1, OUT - IN, (u, o) => c(IN + u, -w - o)], [2, OUT - IN, (u, o) => c(OUT - u, w + o)]]) { let u = 0, j = 0; while (u < long - 0.01) { const l = min(long - u, 0.3 + 0.55 * roll(i * 7 + row * 11 + j * 3 + face)), e = long - u - l < 0.18 ? long - u : l, o = 0.01 + 0.035 * roll(i + row * 9 + j * 5 + face), m = STONE[floor(roll(i * 13 + row * 7 + j * 17 + face * 3) * STONE.length)], q = (v, y, g) => [...at(v, g), y], [u0, u1, z0, z1] = [u + 0.012, u + e - 0.012, z + 0.012, z + h - 0.012]; k.quad(m, q(u0, z0, o), q(u1, z0, o), q(u1, z1, o), q(u0, z1, o)); k.quad(m, q(u0, z1, o), q(u1, z1, o), q(u1, z1, -0.02), q(u0, z1, -0.02)); k.quad(m, q(u0, z0, -0.02), q(u0, z0, o), q(u0, z1, o), q(u0, z1, -0.02)); k.quad(m, q(u1, z0, o), q(u1, z0, -0.02), q(u1, z1, -0.02), q(u1, z1, o)); u += e; j++; } } z += h; row++; }
  box("stone #a08a7a", IN, OUT, -w + 0.005, w - 0.005, 0, 4.45, { cap: false });
  k.skin(CREAM, [[0.03, 4.38], [0.07, 4.42], [0.07, 4.62], [0.12, 4.66], [0.12, 4.74], [0.17, 4.84], [0.27, 4.93], [0.31, 4.98], [0.31, 5.16]].map(([o, q]) => [[c(OUT + o, -w - o), c(OUT + o, w + o), c(IN, w + o), c(IN, -w - o)], q]), { base: true });
}
SPOTS.forEach((d0, i) => {
  // The bay to the left of each pier, seen from outside. Doors stand in 20 of the 44, up a few steps.
  let d1 = SPOTS[(i + 1) % 44]; if (d1 < d0) d1 += AROUND; const g = 0.46 * (AROUND / AROUND) + 0.02, a = ring(d1 - g, FACE).p, b = ring(d0 + g, FACE).p, w = k.wall(CREAM2, b, a, LOW, 5.14), L = w.long, u = L / 2, straight = d1 - d0 < 4, end = !straight, nth = end ? (i - 8 + 44) % 22 : i % 22, door = end ? nth % 2 === 1 : [1, 4, 6].includes(nth);
  const pane = (m, u0, u1, z0, z1, o, back) => w.block(m, u0, u1, z0, z1, o, { back });
  if (door) {
    const W = min(2.35, L - 0.75), z = 0.5; w.window(u, z, 4.75, W, { arch: "flat", deep: 0.2, glass: GLASS, frame: WHITE, jamb: WHITE, bars: 1, bar: 0.12 }); pane(WHITE, u - W / 2, u + W / 2, 3.18, 3.42, -0.05, -0.2);
    for (const s of [-1, 1]) { const q = u + (s * W) / 4, h = W / 4 - 0.02; pane(DOOR, q - h, q + h, z, 3.18, -0.11, -0.2); for (let j = 1; j < 5; j++) pane(DOOR2, q - h + (2 * h * j) / 5 - 0.012, q - h + (2 * h * j) / 5 + 0.012, z + 0.06, 3.12, -0.103, -0.12); k.bar("metal #3b342b", w.p(u + s * 0.08, 1.55, -0.07), w.p(u + s * 0.08, 1.9, -0.07), 0.045); }
    for (let q = 1; q < 8; q++) pane(WHITE, u - W / 2 + (W * q) / 8 - 0.018, u - W / 2 + (W * q) / 8 + 0.018, 3.42, 4.72, -0.14, -0.19); for (let q = 1; q < 4; q++) pane(WHITE, u - W / 2, u + W / 2, 3.42 + q * 0.33 - (q === 2 ? 0.04 : 0.018), 3.42 + q * 0.33 + (q === 2 ? 0.04 : 0.018), -0.15, -0.19); for (const s of [-1, 1]) pane(WHITE, u + s * (W / 2 + 0.09) - 0.09, u + s * (W / 2 + 0.09) + 0.09, z, 4.86, 0.06, 0); pane(WHITE, u - W / 2 - 0.18, u + W / 2 + 0.18, 4.75, 4.92, 0.08, 0); k.box("metal #2e3133", ...w.p(u, 0, 0.04).slice(0, 2), 0.12, 0.12, 3.25, 3.37);
    for (let q = 0; q < 3; q++) w.block(FLOOR, 0.02, L - 0.02, LOW, z - q * 0.155, 1.15 + q * 0.34, { back: 0 }); for (const s of [-1, 1]) { const x = u + s * (W / 2 + 0.02), p = (o, h) => w.p(x, h, o); for (const [o, h] of [[1.0, z], [1.95, 0.08]]) k.bar("metal #26292a", p(o, h), p(o, h + 0.95), 0.045); k.bar("metal #26292a", p(1, z + 0.95), p(1.95, 1.03), 0.05); k.bar("metal #26292a", p(1, z + 0.5), p(1.95, 0.58), 0.03); }
  } else {
    const W = L - 0.55; w.window(u, 1.72, 4.82, W, { arch: "flat", deep: 0.2, glass: GLASS, frame: WHITE, jamb: WHITE, bars: 1, bar: 0.12 }); pane(WHITE, u - W / 2 - 0.1, u + W / 2 + 0.1, 1.56, 1.72, 0.12, 0); const n = round(W / 0.31); for (let q = 1; q < n; q++) pane(WHITE, u - W / 2 + (W * q) / n - 0.017, u - W / 2 + (W * q) / n + 0.017, 1.78, 4.76, -0.14, -0.19); for (let q = 1; q < 9; q++) { const wide = q === 3 || q === 6 ? 0.05 : 0.017; pane(WHITE, u - W / 2, u + W / 2, 1.72 + q * 0.344 - wide, 1.72 + q * 0.344 + wide, wide > 0.03 ? -0.1 : -0.15, -0.19); }
    pane(CREAM, 0, L, LOW, 0.2, 0.06, 0);
  }
  w.done();
  // A dark grille in the ceiling of the bay.
  const m = ring((d0 + d1) / 2, 22.4), A = (Math.atan2(m.n[1], m.n[0]) * 180) / PI; k.prism("metal #55514a", rect(...m.p, 0.55, 1.1, A), 5.05, 5.13, { base: true });
});

// ---- A low step of stone all around, under the cornice ----

around(FLOOR, [[24.6, LOW], [24.6, 0.03], [24.52, 0.05], [20.9, 0.06]]);
void abs;
k.save(out);
