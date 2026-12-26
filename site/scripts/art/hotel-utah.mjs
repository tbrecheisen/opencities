// The Joseph Smith Memorial Building, once the Hotel Utah: ten stories of white glazed terra-cotta in two long wings, a middle block between two courts, and a tower with a beehive on top.
// The plan and every height come from the public 2013 laser scan. Windows, carvings, cornices and the tower's shape follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/hotel-utah.mjs OUT.glb
import { archOf, gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, hypot, max, min, round, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/hotel-utah.mjs OUT.glb");
const k = kit(), WALL = "flood #ebe7dd", TRIM = "flood #f3f0e8", SHADE = "flood #dcd7cb", BASE = "flood #e6e1d5", ROOF = "copper #6d6560", EAVE = "metal #3d3937", GLASS = "glass #4e6a70", PENT = "glass #3f6f7c", FRAME = "paint #e9e6dc", IRON = "metal #2f3133", LOW = -5, G = -1.2;

/** A straight bar whose sides face outward. */
k.bar = (m, a, b, w, h = w) => {
  if (!w) return;
  const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, u = d.map((v) => v / l), s = abs(u[2]) > 0.95 ? [1, 0, 0] : [u[1] / hypot(u[0], u[1]), -u[0] / hypot(u[0], u[1]), 0], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], at = (p, i, j) => p.map((v, q) => v + (s[q] * i * w + t[q] * j * h) / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  c.forEach(([i, j], n) => { const [x, y] = c[(n + 1) % 4]; k.quad(m, at(a, i, j), at(b, i, j), at(b, x, y), at(a, x, y)); }); k.quad(m, ...c.map(([i, j]) => at(a, i, j))); k.quad(m, ...[...c].reverse().map(([i, j]) => at(b, i, j)));
};
/** A block on a wall without the sides nobody sees, to save triangles. */
const fullBar = k.bar, lightly = (n, draw) => { k.bar = (m, a, b, w, h = w) => { const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, u = d.map((v) => v / l), N = [...n, 0], s = [N[1] * u[2] - N[2] * u[1], N[2] * u[0] - N[0] * u[2], N[0] * u[1] - N[1] * u[0]], p = (q, i, j) => q.map((v, e) => v + (s[e] * i * w + N[e] * j * h) / 2); k.quad(m, p(a, 1, 1), p(a, -1, 1), p(b, -1, 1), p(b, 1, 1)); k.quad(m, p(a, 1, -1), p(a, 1, 1), p(b, 1, 1), p(b, 1, -1)); k.quad(m, p(a, -1, 1), p(a, -1, -1), p(b, -1, -1), p(b, -1, 1)); }; draw(); k.bar = fullBar; };
/** A flat raised block that shows only its front and its two sides, or its top and bottom when `flat` is set. */
const chip = (w, m, u0, u1, z0, z1, o, flat = false) => { const p = w.p; k.quad(m, p(u0, z0, o), p(u1, z0, o), p(u1, z1, o), p(u0, z1, o)); if (flat) { k.quad(m, p(u0, z1, o), p(u1, z1, o), p(u1, z1, 0), p(u0, z1, 0)); k.quad(m, p(u0, z0, 0), p(u1, z0, 0), p(u1, z0, o), p(u0, z0, o)); } else { k.quad(m, p(u0, z0, 0), p(u0, z0, o), p(u0, z1, o), p(u0, z1, 0)); k.quad(m, p(u1, z0, o), p(u1, z0, 0), p(u1, z1, 0), p(u1, z1, o)); } };
/** A band with a shaped edge. At an outer corner (1) it runs on to meet the next wall's band, and at an inner one (-1) it stops short. */
const band = (w, m, u0, u1, line, e0 = 0, e1 = 0) => { const p = w.p; for (let i = 0; i + 1 < line.length; i++) { const [[o0, z0], [o1, z1]] = [line[i], line[i + 1]]; k.quad(m, p(u0 - e0 * o0, z0, o0), p(u1 + e1 * o0, z0, o0), p(u1 + e1 * o1, z1, o1), p(u0 - e0 * o1, z1, o1)); } for (const [u, e, f] of [[u0, e0, 0], [u1, e1, 1]]) if (!e) for (let i = 1; i + 1 < line.length; i++) { const t = [p(u, line[0][1], line[0][0]), p(u, line[i][1], line[i][0]), p(u, line[i + 1][1], line[i + 1][0])]; k.tri(m, ...(f ? t.reverse() : t)); } };
const slab = (w, m, u0, u1, z0, z1, o) => { const p = w.p; k.quad(m, p(u0, z0, o), p(u1, z0, o), p(u1, z1, o), p(u0, z1, o)); k.quad(m, p(u0, z0, 0), p(u0, z0, o), p(u0, z1, o), p(u0, z1, 0)); k.quad(m, p(u1, z0, o), p(u1, z0, 0), p(u1, z1, 0), p(u1, z1, o)); k.quad(m, p(u0, z1, o), p(u1, z1, o), p(u1, z1, 0), p(u0, z1, 0)); k.quad(m, p(u0, z0, 0), p(u1, z0, 0), p(u1, z0, o), p(u0, z0, o)); };
/** A raised oval, for the shields and cartouches. */
const oval = (w, m, u, z, rx, rz, o, n = 12) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((v) => (v / n) * 2 * PI), t = (q, e, y) => w.p(u + rx * q * cos(e), z + rz * q * sin(e), y); k.quad(m, t(1, a, 0), t(1, b, 0), t(0.92, b, o * 0.7), t(0.92, a, o * 0.7)); k.tri(m, t(0, 0, o), t(0.92, a, o * 0.7), t(0.92, b, o * 0.7)); } };
/** A rolled bracket: a bar along the wall with a round front, seen from the side as a scroll. */
const roll = (w, m, u, wide, z, r, o) => { const n = 9, p = (i, s) => { const a = -PI / 2 + (i / n) * PI * 1.5; return w.p(u + (s * wide) / 2, z + r * sin(a), o + r * cos(a)); }; for (let i = 0; i < n; i++) k.quad(m, p(i, -1), p(i, 1), p(i + 1, 1), p(i + 1, -1)); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const c = w.p(u + (s * wide) / 2, z, o), t = [c, p(i, s), p(i + 1, s)]; k.tri(m, ...(s > 0 ? t.reverse() : t)); } };

// ---- Heights of the floors ----

const F = 3.5, Z = [13.15, 16.55, 20, 23.4, 26.85, 30.3, 33.75], ATTIC = 37.35, CROWN = 40.95, WIN = 1.36, TALL = 1.95, BAND = 35.9, FOOT = 11.35;
/** A sash window with green curtains behind it. */
const sash = (w, u, z, { wide = WIN, tall = TALL, arch = "flat", rise = 1, glass = GLASS, deep = 0.3 } = {}) => { lightly(w.n, () => w.window(u, z - tall / 2, z + tall / 2, wide, { arch, rise, deep, glass, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.055, parts: 6 })); chip({ p: (a, b, o) => w.p(a, b, o - deep) }, FRAME, u - wide / 2, u + wide / 2, z - 0.05, z + 0.05, 0.1, true); };
/** One column of windows, from the pediment over the base to the attic. */
function strip(w, u, { rich = true, attic = true } = {}) {
  Z.forEach((z, i) => {
    if (i === 0) {
      sash(w, u, z - 0.1, { tall: 2.25, wide: 1.5 }); if (!rich) return;
      // The lowest one has pilasters and a pediment.
      for (const s of [-1, 1]) { slab(w, TRIM, u + s * 0.98 - 0.16, u + s * 0.98 + 0.16, z - 1.55, z + 1.12, 0.16); roll(w, TRIM, u + s * 0.98, 0.26, z + 1.3, 0.13, 0.2); }
      slab(w, TRIM, u - 1.35, u + 1.35, z + 1.42, z + 1.6, 0.38); const a = z + 1.6, P = w.p; k.tri(TRIM, P(u - 1.15, a, 0.2), P(u + 1.15, a, 0.2), P(u, a + 0.6, 0.2)); for (const s of [-1, 1]) { const q = [P(u + s * 1.38, a, 0.4), P(u, a + 0.75, 0.4), P(u, a + 0.56, 0.4), P(u + s * 1.08, a, 0.4)], r = [P(u + s * 1.38, a, 0.4), P(u + s * 1.38, a, 0), P(u, a + 0.75, 0), P(u, a + 0.75, 0.4)], v = [P(u + s * 1.08, a, 0.4), P(u, a + 0.56, 0.4), P(u, a + 0.56, 0.2), P(u + s * 1.08, a, 0.2)]; for (const e of [q, r, v]) k.quad(TRIM, ...(s > 0 ? e : [...e].reverse())); }
      return;
    }
    sash(w, u, z, i === 6 && rich ? { arch: "round", rise: 0.3, tall: 1.8 } : {}); if (!rich) { slab(w, TRIM, u - 0.85, u + 0.85, z - TALL / 2 - 0.16, z - TALL / 2, 0.1); return; }
    // Toothed blocks run up both sides like a ladder.
    const lo = i === 1 ? z - 1.3 : z - F / 2 + 0.03, hi = i === 6 ? BAND - 0.55 : z + F / 2; for (let q = 0; q < 5; q++) { const h = (hi - lo) / 5, a = lo + q * h; for (const s of [-1, 1]) { const e = q % 2 ? 1.24 : 1.06, [x0, x1] = [u + s * (WIN / 2 + 0.08), u + s * e].sort((g, j) => g - j); chip(w, TRIM, x0, x1, a + 0.03, a + h - 0.03, 0.09); } }
    slab(w, TRIM, u - 0.8, u + 0.8, z - TALL / 2 - 0.14, z - TALL / 2, 0.14);
    if (i < 6) {
      // A framed panel with a small shield and curls between two windows, or a carved lintel under the upper ledge.
      const c = z + F / 2 - 0.03; if (i < 5) { for (const [x0, x1, z0, z1] of [[-0.68, 0.68, 0.42, 0.52], [-0.68, 0.68, -0.52, -0.42], [-0.68, -0.58, -0.42, 0.42], [0.58, 0.68, -0.42, 0.42]]) chip(w, TRIM, u + x0, u + x1, c + z0, c + z1, 0.07, x1 - x0 > 0.5); oval(w, TRIM, u, c, 0.24, 0.27, 0.17, 8); for (const s of [-1, 1]) for (const e of [-1, 1]) oval(w, SHADE, u + s * 0.38, c + e * 0.2, 0.14, 0.13, 0.13, 4); }
      else { slab(w, TRIM, u - 1.35, u + 1.35, c + 0.4, c + 0.58, 0.36); slab(w, TRIM, u - 1.2, u + 1.2, c + 0.26, c + 0.4, 0.22); oval(w, TRIM, u, c - 0.12, 0.42, 0.32, 0.26, 12); for (const s of [-1, 1]) { roll(w, TRIM, u + s * 0.68, 0.2, c + 0.08, 0.17, 0.14); oval(w, TRIM, u + s * 0.56, c - 0.34, 0.16, 0.2, 0.16, 6); } }
    } else slab(w, TRIM, u - 0.17, u + 0.17, z + TALL / 2 + 0.02, z + TALL / 2 + 0.42, 0.16);
  });
  if (attic) sash(w, u, ATTIC, { tall: 1.85 });
}
/** Two tall doors behind a stone balcony with an iron railing, floor by floor. */
function balconies(w, u) {
  Z.forEach((z, i) => {
    for (const s of [-1, 1]) sash(w, u + s * 0.95, z - 0.12, { wide: 1.05, tall: 2.35, arch: i === 6 ? "round" : "flat", rise: 0.7 }); if (!i) { slab(w, TRIM, u - 2.1, u + 2.1, z + 1.42, z + 1.62, 0.34); return; }
    const f = z - 1.35, o = 1.05; w.block(TRIM, u - 2.05, u + 2.05, f - 0.22, f, o); w.block(TRIM, u - 1.95, u + 1.95, f - 0.36, f - 0.22, o - 0.14); for (const s of [-1.5, -0.5, 0.5, 1.5]) roll(w, TRIM, u + s, 0.24, f - 0.5, 0.17, 0.3);
    for (const h of [0.12, 0.98]) { k.bar(IRON, w.p(u - 1.98, f + h, o - 0.08), w.p(u + 1.98, f + h, o - 0.08), 0.05); for (const s of [-1, 1]) k.bar(IRON, w.p(u + s * 1.98, f + h, 0), w.p(u + s * 1.98, f + h, o - 0.08), 0.05); } for (let q = 0; q <= 14; q++) { const x = u - 1.98 + (3.96 * q) / 14; slab({ p: (a, b, c) => w.p(a, b, c + o - 0.1) }, IRON, x - 0.018, x + 0.018, f, f + 0.98, 0.036); }
    slab(w, TRIM, u - 0.14, u + 0.14, f, z + 1.1, 0.1); for (const s of [-1, 1]) slab(w, TRIM, u + s * 1.68 - 0.13, u + s * 1.68 + 0.13, f, z + 1.12, 0.12); slab(w, TRIM, u - 1.85, u + 1.85, z + 1.12, z + 1.28, 0.2);
    if (i === 6) for (const s of [-1.6, 0, 1.6]) roll(w, TRIM, u + s, 0.26, z + 1.5, 0.2, 0.18);
  });
  for (const s of [-1, 1]) sash(w, u + s * 0.95, ATTIC, { tall: 1.7, wide: 0.9 }); slab(w, TRIM, u - 0.28, u + 0.28, ATTIC - 0.8, ATTIC + 0.8, 0.05);
}
/** Grooved blocks from the base to the band, at a corner. */
const quoins = (w, u0, u1) => { const n = 44, a = FOOT + 0.35, b = BAND - 0.6; for (let i = 0; i < n; i++) { const z0 = a + ((b - a) * i) / n, z1 = a + ((b - a) * (i + 1)) / n; chip(w, WALL, u0, u1, z0 + 0.03, z1 - 0.03, 0.12, true); } chip(w, WALL, u0, u0 + 0.001, a, b, 0.12); };
/** The ledges that every outer wall has. */
function ledges(w, u0, u1, { rich = true, e0 = 0, e1 = 0 } = {}) {
  const course = (m, line) => band(w, m, u0, u1, line, e0, e1);
  // Over the base: a carved band, then a ledge with small teeth.
  course(TRIM, [[0.05, FOOT - 1.75], [0.18, FOOT - 1.68], [0.18, FOOT - 1.55], [0.05, FOOT - 1.5]]); course(TRIM, [[0.05, FOOT - 0.6], [0.22, FOOT - 0.5], [0.22, FOOT - 0.36], [0.62, FOOT - 0.12], [0.68, FOOT + 0.05], [0.68, FOOT + 0.16], [0, FOOT + 0.32]]);
  const n = round((u1 - u0) / 0.62); if (rich) for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) / n) * (u1 - u0); oval(w, SHADE, u, FOOT - 1.05, 0.26, 0.3, 0.2, 5); } const m = round((u1 - u0) / 0.42); for (let i = 0; i < m; i++) { const u = u0 + ((i + 0.5) / m) * (u1 - u0); chip(w, TRIM, u - 0.1, u + 0.1, FOOT - 0.36, FOOT - 0.14, 0.4); }
  course(TRIM, [[0, 14.95], [0.12, 15.02], [0.12, 15.16], [0, 15.22]]);
  // Under the attic: a ledge over a row of hanging leaves.
  course(TRIM, [[0.02, BAND - 0.55], [0.16, BAND - 0.45], [0.18, BAND - 0.1], [0.34, BAND + 0.02], [0.38, BAND + 0.2], [0, BAND + 0.3]]); const q = round((u1 - u0) / 0.66); for (let i = 0; i < q; i++) { const u = u0 + ((i + 0.5) / q) * (u1 - u0); oval(w, TRIM, u, BAND - 0.42, 0.31, 0.26, 0.3, 5); }
  // The great cornice, on brackets with teeth between them, and a parapet with garlands.
  course(TRIM, [[0.02, 38.55], [0.16, 38.62], [0.16, 38.78], [0.3, 38.86], [0.3, 39.08], [0.4, 39.2], [0.42, 39.7], [1.0, 39.74], [1.0, 40.1], [1.06, 40.12], [1.12, 40.42], [1.28, 40.6], [1.28, 40.74], [0.78, 40.86]]);
  const s = round((u1 - u0) / 1.1); for (let i = 0; i < s; i++) { const u = u0 + ((i + 0.5) / s) * (u1 - u0); slab(w, TRIM, u - 0.22, u + 0.22, 39.36, 39.7, 0.92); for (const e of [0.36, 0.52, 0.68]) chip(w, SHADE, u + e - 0.05, u + e + 0.05, 39.4, 39.66, 0.52); }
  course(TRIM, [[0.78, 40.8], [0.8, 41.62], [0.7, 41.7], [0.3, 41.72]]); if (rich) { const g = round((u1 - u0) / 1.32), st = (u1 - u0) / g; for (let i = 0; i < g; i++) { const u = u0 + i * st; for (let j = 0; j < 6; j++) { const e = (v, q, o) => w.p(u + st * v, 41.5 - 0.42 * (1 - (2 * v - 1) ** 2) + q, o), [a, b] = [j / 6, (j + 1) / 6]; k.quad(SHADE, e(a, -0.08, 0.9), e(b, -0.08, 0.9), e(b, 0.05, 0.9), e(a, 0.05, 0.9)); k.quad(SHADE, e(a, 0.05, 0.9), e(b, 0.05, 0.9), e(b, 0.05, 0.79), e(a, 0.05, 0.79)); } const o = { p: (a, b, c) => w.p(a, b, c + 0.78) }; oval(o, TRIM, u + 0.02, 41.62, 0.17, 0.26, 0.12, 8); } }
}
/** The pair of huge scrolls under the cornice at a corner, over a shield in a wreath. `u` is their middle. */
const consoles = (w, u) => { for (const s of [-0.62, 0.62]) { slab(w, TRIM, u + s - 0.36, u + s + 0.36, BAND + 0.3, 39.7, 0.34); roll(w, TRIM, u + s, 0.72, 39.2, 0.42, 0.62); roll(w, TRIM, u + s, 0.66, 38.05, 0.3, 0.45); roll(w, TRIM, u + s, 0.62, 36.85, 0.24, 0.36); } oval(w, SHADE, u, BAND - 0.15, 0.7, 0.92, 0.34, 14); oval({ p: (a, b, c) => w.p(a, b, c + 0.26) }, TRIM, u, BAND + 0.02, 0.42, 0.62, 0.24, 14); for (const s of [-1, 1]) oval(w, TRIM, u + s * 0.62, BAND - 0.72, 0.3, 0.26, 0.3, 8); oval(w, TRIM, u, BAND - 1.25, 0.22, 0.36, 0.24, 8); };
/** The two lowest floors: bands of stone with deep grooves, and tall arched windows at the given spots. Doors at `doors`. */
function base(w, u0, u1, wins, { grooves = true } = {}) {
  const wide = 1.85, open = wins.map((u) => [u - wide / 2 - 0.4, u + wide / 2 + 0.4]).sort((a, b) => a[0] - b[0]);
  for (const u of wins) {
    // A tall window under a flat arch, with a circle in its head and an iron rail, and a wide shop window near the ground under fanned stones.
    lightly(w.n, () => w.window(u, 3.9, 7.5, wide, { arch: "round", rise: 0.62, deep: 0.55, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, rows: 0, bar: 0.09, parts: 10 })); const v = { p: (a, b, o) => w.p(a, b, o - 0.55) }; chip(v, FRAME, u - 0.06, u + 0.06, 3.9, 7.2, 0.12); chip(v, FRAME, u - wide / 2, u + wide / 2, 6.55, 6.67, 0.12, true); lightly(w.n, () => { for (let i = 0; i < 8; i++) { const t = (e) => v.p(u + 0.36 * cos((e / 8) * 2 * PI), 7.45 + 0.36 * sin((e / 8) * 2 * PI), 0.08); k.bar(FRAME, t(i), t(i + 1), 0.07, 0.08); } });
    const A = archOf("round", 10).map(([x, y]) => [x, y * 0.62]), ring = (g) => A.map(([x, y]) => [u + x * (wide + g), 7.5 + y * (wide + g)]), [r0, r1] = [ring(0.04), ring(0.72)], P = w.p, F0 = [[r0[0][0], 3.9], ...r0, [r0.at(-1)[0], 3.9]], F1 = [[r1[0][0], 3.9], ...r1, [r1.at(-1)[0], 3.9]]; for (let i = 0; i + 1 < F0.length; i++) { k.quad(TRIM, P(...F0[i], 0.22), P(...F0[i + 1], 0.22), P(...F1[i + 1], 0.22), P(...F1[i], 0.22)); k.quad(TRIM, P(...F1[i], 0.22), P(...F1[i + 1], 0.22), P(...F1[i + 1], 0), P(...F1[i], 0)); k.quad(TRIM, P(...F0[i + 1], 0.22), P(...F0[i], 0.22), P(...F0[i], 0), P(...F0[i + 1], 0)); }
    slab(w, TRIM, u - 0.22, u + 0.22, 8, 9.15, 0.36); oval({ p: (a, b, c) => w.p(a, b, c + 0.32) }, TRIM, u, 8.7, 0.22, 0.36, 0.14, 8);
    slab(w, TRIM, u - 1.35, u + 1.35, 3.6, 3.86, 0.4); for (const s of [-1, 1]) { roll(w, TRIM, u + s * 1.1, 0.34, 3.35, 0.24, 0.2); slab(w, TRIM, u + s * 1.1 - 0.17, u + s * 1.1 + 0.17, 3.86, 4.62, 0.3); } const R = { p: (a, b, c) => w.p(a, b, c + 0.26) }; for (const z of [3.95, 4.5]) chip(R, IRON, u - 0.92, u + 0.92, z, z + 0.05, 0.05, true); for (let i = 0; i < 9; i++) chip(R, IRON, u - 0.88 + i * 0.22 - 0.018, u - 0.88 + i * 0.22 + 0.018, 3.86, 4.52, 0.036);
    lightly(w.n, () => w.window(u, -0.35, 2.35, 2.3, { deep: 0.4, glass: GLASS, frame: "metal #3a3a38", jamb: TRIM, bars: 3, rows: 0, bar: 0.08 })); chip({ p: (a, b, o) => w.p(a, b, o - 0.4) }, "metal #3a3a38", u - 1.15, u + 1.15, 1.6, 1.72, 0.12, true); for (let q = -3; q <= 3; q++) { const [a, b, e, f] = [(q - 0.45) * 0.36, (q + 0.45) * 0.36, (q - 0.45) * 0.5, (q + 0.45) * 0.5]; k.quad(TRIM, P(u + a, 2.4, 0.24), P(u + b, 2.4, 0.24), P(u + f, 3.2, 0.3), P(u + e, 3.2, 0.3)); k.quad(TRIM, P(u + a, 2.4, 0), P(u + a, 2.4, 0.24), P(u + e, 3.2, 0.3), P(u + e, 3.2, 0)); k.quad(TRIM, P(u + b, 2.4, 0.24), P(u + b, 2.4, 0), P(u + f, 3.2, 0), P(u + f, 3.2, 0.3)); }
  }
  if (!grooves) return; const n = 15, a = 0.05, b = FOOT - 1.8; for (let i = 0; i < n; i++) { const z0 = a + ((b - a) * i) / n + 0.05, z1 = a + ((b - a) * (i + 1)) / n - 0.05; let x = u0; const cut = z0 > 9.2 ? [] : open; for (const [p, q] of [...cut, [u1, u1]]) { if (p - x > 0.1) slab(w, BASE, x, p, z0, z1, 0.14); x = q; } }
  { let x = u0; for (const [a, b] of [...wins.map((u) => [u - 1.15, u + 1.15]).sort((p, q) => p[0] - q[0]), [u1, u1]]) { if (a - x > 0.05) band(w, TRIM, x, a, [[0.32, -0.7], [0.32, -0.05], [0.16, 0.12], [0, 0.18]], x === u0 ? 1 : 0, a === u1 ? 1 : 0); x = b; } band(w, "stone #a9a69e", u0, u1, [[0.34, LOW], [0.34, -0.72], [0, -0.7]], 1, 1); }
}
/** The glass floor behind the parapet: groups of panes between white posts, set back from the wall. */
function penthouse(w, u0, u1, plain = false) {
  const p = (u, z, o) => w.p(u, z, o - 1.05), v = { p }, L = u1 - u0; if (plain) { slab(v, WALL, u0, u1, 41, 43.7, 0.02); return; }
  k.quad(PENT, p(u0, 41.6, 0), p(u1, 41.6, 0), p(u1, 43.6, 0), p(u0, 43.6, 0)); slab(v, TRIM, u0, u1, 41, 41.68, 0.12); slab(v, TRIM, u0, u1, 43.42, 43.75, 0.12); const n = max(1, round(L / 4.7)), st = L / n; for (let i = 0; i <= n; i++) { const u = u0 + i * st; slab(v, TRIM, max(u0, u - 0.34), min(u1, u + 0.34), 41.6, 43.5, 0.22); if (i === n) break; for (const e of [0.62, st - 0.62]) slab(v, FRAME, u + e - 0.05, u + e + 0.05, 41.6, 43.5, 0.09); for (const e of [0.4, st - 0.52]) slab(v, FRAME, u + e - 0.1, u + e + 0.22, 43, 43.06, 0.07); const m = 3; for (let j = 1; j < m; j++) { const x = u + 0.62 + ((st - 1.24) * j) / m; slab(v, FRAME, x - 0.03, x + 0.03, 41.6, 43.5, 0.07); } }
}

// ---- The walls. `side` lists where the window columns stand. ----

const Y0 = -41.85, Y1 = 38.85, W0 = -29.85, W1 = -11.15, E0 = 13.15, E1 = 31.85, M0 = -19.75, M1 = 3.85;
/** One outer wall from `a` to `b`. */
function side(a, b, { strips = [], balcony = [], slots = [], rich = true, pier = 3.1, wins, glassy = true, from = LOW, e0 = 0, e1 = 0 } = {}) {
  const w = k.wall(WALL, a, b, from, CROWN), L = w.long; for (const u of strips) strip(w, u, { rich }); for (const u of balcony) balconies(w, u); for (const u of slots) for (const z of Z) w.window(u, z - 0.55, z + 0.5, 0.42, { arch: "flat", deep: 0.25, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, bar: 0 }); if (wins) base(w, 0, L, wins);
  w.done(); ledges(w, 0, L, { rich, e0, e1 }); if (rich && pier) { for (const [u0, u1] of [[0.02, pier], [L - pier, L - 0.02]]) quoins(w, u0, u1); consoles(w, 1.55); consoles(w, L - 1.55); } penthouse(w, glassy ? 1.05 : e0 * 1.05, L - (glassy ? 1.05 : e1 * 1.05), !glassy); return w;
}
const long = Y1 - Y0, S = [5.2, 8.8], ROW = [...S, ...Array.from({ length: 12 }, (_, i) => 8.8 + ((long - 17.6) * (i + 1)) / 13), long - 8.8, long - 5.2], END = W1 - W0, SLOTS = ROW.slice(1, -2).map((u, i) => (u + ROW[i + 2]) / 2).filter((_, i) => i % 2 === 0);
side([W0, Y1], [W0, Y0], { strips: ROW, slots: SLOTS, wins: ROW, e0: 1, e1: 1 }); side([E1, Y0], [E1, Y1], { strips: ROW, slots: SLOTS, wins: ROW, e0: 1, e1: 1 });
for (const x of [W0, E0]) { side([x, Y0], [x + END, Y0], { strips: [4.45, END - 4.45], balcony: [END / 2], wins: [4.45, END / 2, END - 4.45], e0: 1, e1: 1 }); side([x + END, Y1], [x, Y1], { strips: [5.6, END - 5.6], wins: [5.6, END - 5.6], e0: 1, e1: 1 }); }
// The sides of the two courts are plainer.
const court = (a, b, n, first, e0, e1) => { const L = hypot(b[0] - a[0], b[1] - a[1]); side(a, b, { strips: Array.from({ length: n }, (_, i) => first + ((L - 2 * first) * i) / (n - 1)), rich: false, glassy: false, from: 9, e0, e1 }); };
court([W1, Y0], [W1, M0], 5, 3, 1, -1); court([E0, M0], [E0, Y0], 5, 3, -1, 1); court([W1, M1], [W1, Y1], 8, 3, -1, 1); court([E0, Y1], [E0, M1], 8, 3, 1, -1); court([E0, M1], [W1, M1], 3, 4.4, -1, -1);
// Quoins and brackets turn the corner a little way into each court.
for (const [a, b] of [[[W1, Y0], [W1, Y0 + 3.2]], [[E0, Y0 + 3.2], [E0, Y0]], [[W1, Y1 - 3.2], [W1, Y1]], [[E0, Y1], [E0, Y1 - 3.2]]]) { const w = k.wall(WALL, a, b, 20, 20.01); quoins(w, 0.02, 3.1); consoles(w, 1.55); }
for (const [a, b] of [[[W1, Y0], [W1, Y0 + 0.7]], [[E0, Y0 + 0.7], [E0, Y0]]]) { const w = k.wall(WALL, a, b, LOW, FOOT); w.done(); }
// The middle block's front, over the main door, steps forward in the middle.
{ const w = side([W1, M0], [E0, M0], { strips: [3, 7.2, 17.1, 21.3], rich: true, pier: 0, glassy: false, from: 9, e0: -1, e1: -1 }); void w; const f = k.wall(WALL, [-3, M0 - 1.7], [5, M0 - 1.7], 9, CROWN); for (const u of [1.7, 6.3]) strip(f, u); for (const z of [...Z, ATTIC]) sash(f, 4, z, { wide: 1.7 }); f.done(); ledges(f, 0, f.long, { e0: 1, e1: 1 }); for (const [a, b] of [[[-3, M0], [-3, M0 - 1.7]], [[5, M0 - 1.7], [5, M0]]]) { const e = k.wall(WALL, a, b, 9, CROWN); e.done(); ledges(e, 0, e.long, { rich: false, e0: a[1] === M0 ? 0 : 1, e1: b[1] === M0 ? 0 : 1 }); } k.box(WALL, 1, M0 - 0.7, 8, 2, 40.8, 41.9); }

// ---- The roofs: low hips of dark metal, with a wide eave over the glass ----

const seam2 = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * 0.03, ((b[0] - a[0]) / l) * 0.03], p = (q, s, h) => [q[0] + n[0] * s, q[1] + n[1] * s, q[2] + h]; k.quad(ROOF, p(a, -1, 0.06), p(b, -1, 0.06), p(b, 1, 0.06), p(a, 1, 0.06)); k.quad(ROOF, p(a, -1, -0.04), p(b, -1, -0.04), p(b, -1, 0.06), p(a, -1, 0.06)); k.quad(ROOF, p(b, 1, -0.04), p(a, 1, -0.04), p(a, 1, 0.06), p(b, 1, 0.06)); };
/** A hipped roof over a rectangle, with seams down its slopes. The ridge runs along the longer side. */
function hip([x0, y0, x1, y1], z0, z1, { rim = true, seam = 0.8 } = {}) {
  const h = min(x1 - x0, y1 - y0) / 2, tall = y1 - y0 > x1 - x0, a = tall ? [(x0 + x1) / 2, y0 + h, z1] : [x0 + h, (y0 + y1) / 2, z1], b = tall ? [(x0 + x1) / 2, y1 - h, z1] : [x1 - h, (y0 + y1) / 2, z1], p = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]];
  if (tall) { k.tri(ROOF, p[0], p[1], a); k.quad(ROOF, p[1], p[2], b, a); k.tri(ROOF, p[2], p[3], b); k.quad(ROOF, p[3], p[0], a, b); } else { k.quad(ROOF, p[0], p[1], b, a); k.tri(ROOF, p[1], p[2], b); k.quad(ROOF, p[2], p[3], a, b); k.tri(ROOF, p[3], p[0], a); }
  for (const [c, d] of [[p[0], a], [p[1], tall ? a : b], [p[2], b], [p[3], tall ? b : a], [a, b]]) k.bar(ROOF, c, d, 0.22, 0.16);
  if (rim) { k.skin(EAVE, [[rect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0), z0 - 0.24], [rect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0 + 0.12, y1 - y0 + 0.12), z0 - 0.16], [rect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0 + 0.12, y1 - y0 + 0.12), z0 + 0.02]], { cap: false }); const R = rect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0); k.quad(TRIM, ...[...R].reverse().map((q) => [...q, z0 - 0.23])); }
  const slope = (z1 - z0) / h, P = (x, y) => [x, y, z0 + slope * min(x - x0, x1 - x, y - y0, y1 - y) + 0.03]; for (let y = y0 + seam; y < y1; y += seam) for (const [e, s] of [[x0, 1], [x1, -1]]) { const d = min(h, y - y0, y1 - y); if (d > 0.4) seam2(P(e + s * 0.01, y), P(e + s * d * 0.99, y)); } for (let x = x0 + seam; x < x1; x += seam) for (const [e, s] of [[y0, 1], [y1, -1]]) { const d = min(h, x - x0, x1 - x); if (d > 0.4) seam2(P(x, e + s * 0.01), P(x, e + s * d * 0.99)); }
}
hip([-30.1, -42.1, -10.9, 39.1], 43.95, 47.9); hip([12.9, -42.1, 32.1, 39.1], 43.95, 47.9); hip([-20.5, -20.3, 22.5, 4.4], 43.9, 48.7);
// Flat strips behind the parapets, and small vents and chimneys that the scan shows on the middle roof.
for (const [x, y, w, d] of [[-20.5, -1.5, 20.6, 82.4], [22.5, -1.5, 20.6, 82.4]]) k.flat("dull #9a958b", rect(x, y, w, d), 41.55); k.flat("dull #9a958b", rect(1, -7.9, 26, 24.4), 41.55);
// Skylights lie on both slopes of the west wing's roof.
for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -33.6 + i * 2.2, z = (d) => 47.9 - (d * 3.95) / 9.6 + 0.16, p = (d, v, h = 0) => [-20.5 + s * d, v, z(d) + h], q = [p(0.7, y), p(0.7, y + 1.9), p(3.4, y + 1.9), p(3.4, y)]; k.quad("glass #5f7a86", ...(s < 0 ? q : q.reverse())); for (const [a, b] of [[p(0.7, y), p(0.7, y + 1.9)], [p(3.4, y), p(3.4, y + 1.9)], [p(0.7, y), p(3.4, y)], [p(0.7, y + 1.9), p(3.4, y + 1.9)]]) k.bar("metal #7b7f80", a, b, 0.14, 0.3); }
 for (const [x, y] of [[16.5, -5], [-14, -5]]) { k.box(WALL, x, y, 1.6, 1.6, 45, 48.8); k.box(TRIM, x, y, 1.9, 1.9, 48.8, 49.1); }

// ---- The two courts: low halls with skylights ----

/** Plain letters drawn with straight strokes on a wall, in the middle of `place`. */
function words(text, high, place, m) {
  const F = { J: [[[0.5, 1], [0.5, 0.2], [0.34, 0], [0.16, 0], [0, 0.2]]], O: [[[0.18, 0], [0.44, 0], [0.62, 0.2], [0.62, 0.8], [0.44, 1], [0.18, 1], [0, 0.8], [0, 0.2], [0.18, 0]]], S: [[[0.58, 0.82], [0.42, 1], [0.16, 1], [0.02, 0.82], [0.02, 0.62], [0.16, 0.52], [0.42, 0.48], [0.58, 0.36], [0.58, 0.16], [0.42, 0], [0.16, 0], [0, 0.18]]], E: [[[0.56, 1], [0, 1], [0, 0], [0.56, 0]], [[0, 0.52], [0.46, 0.52]]], P: [[[0, 0], [0, 1], [0.44, 1], [0.6, 0.86], [0.6, 0.6], [0.44, 0.45], [0, 0.45]]], H: [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.5], [0.6, 0.5]]], M: [[[0, 0], [0, 1], [0.37, 0.25], [0.74, 1], [0.74, 0]]], I: [[[0.05, 0], [0.05, 1]]], T: [[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]], R: [[[0, 0], [0, 1], [0.44, 1], [0.6, 0.86], [0.6, 0.62], [0.44, 0.48], [0, 0.48]], [[0.28, 0.48], [0.62, 0]]], A: [[[0, 0], [0.31, 1], [0.62, 0]], [[0.12, 0.33], [0.5, 0.33]]], L: [[[0, 1], [0, 0], [0.54, 0]]], B: [[[0, 0], [0, 1], [0.42, 1], [0.55, 0.86], [0.55, 0.66], [0.42, 0.53], [0, 0.53]], [[0.42, 0.53], [0.6, 0.4], [0.6, 0.14], [0.44, 0], [0, 0]]], U: [[[0, 1], [0, 0.2], [0.16, 0], [0.44, 0], [0.6, 0.2], [0.6, 1]]], D: [[[0, 0], [0, 1], [0.38, 1], [0.6, 0.78], [0.6, 0.22], [0.38, 0], [0, 0]]], N: [[[0, 0], [0, 1], [0.6, 0], [0.6, 1]]], G: [[[0.6, 0.78], [0.44, 1], [0.18, 1], [0, 0.8], [0, 0.2], [0.18, 0], [0.44, 0], [0.6, 0.2], [0.6, 0.46], [0.36, 0.46]]], " ": [] };
  const wide = (c) => (c === " " ? 0.5 : c === "I" ? 0.1 : c === "M" ? 0.74 : 0.6), total = [...text].reduce((t, c) => t + wide(c) + 0.34, -0.34); let x = -total / 2; for (const c of text) { for (const line of F[c]) for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * 0.075, ((b[0] - a[0]) / l) * 0.075], q = (e, s) => place((x + e[0] + n[0] * s) * high, (e[1] + n[1] * s) * high); k.quad(m, q(a, -1), q(b, -1), q(b, 1), q(a, 1)); } x += wide(c) + 0.34; }
}


{ // The south court holds the lobby under a pyramid of glass, and the main door on South Temple: five bays between tall fluted columns.
  const w = k.wall(WALL, [W1, Y0 + 0.6], [E0, Y0 + 0.6], LOW, 11.6), L = w.long, c = L / 2, B = 4.55, LIT = "glass #a5894d", GOLD = "gold #a98a4c", v = (o) => ({ p: (a, b, q) => w.p(a, b, q + o) });
  for (let i = -2; i <= 2; i++) {
    const u = c + i * B; w.window(u, 4.85, 7.75, 2.5, { deep: 0.55, glass: LIT, frame: FRAME, jamb: TRIM, bars: 3, rows: 3, bar: 0.07 }); for (const [x0, x1, z0, z1] of [[-1.62, -1.25, 4.8, 8.12], [1.25, 1.62, 4.8, 8.12], [-1.62, 1.62, 7.75, 8.12]]) slab(w, TRIM, u + x0, u + x1, z0, z1, 0.16); for (let q = 0; q < 13; q++) for (const s of [-1, 1]) chip(v(0.16), SHADE, u + s * 1.44 - 0.07, u + s * 1.44 + 0.07, 4.95 + q * 0.24, 5.08 + q * 0.24, 0.05); slab(w, TRIM, u - 0.24, u + 0.24, 7.6, 8.35, 0.36);
    // A balcony of stone with short turned posts, on two brackets.
    slab(w, TRIM, u - 1.75, u + 1.75, 3.5, 3.78, 0.8); slab(w, TRIM, u - 1.75, u + 1.75, 4.62, 4.8, 0.72); for (const s of [-1, 1]) { slab(w, TRIM, u + s * 1.52 - 0.22, u + s * 1.52 + 0.22, 3.78, 4.62, 0.7); roll(w, TRIM, u + s * 1.3, 0.4, 3.24, 0.26, 0.34); } slab(w, SHADE, u - 1.3, u + 1.3, 3.78, 4.62, 0.3); for (let q = 0; q < 9; q++) k.lathe(TRIM, ...w.p(u - 1.12 + q * 0.28, 0, 0.55).slice(0, 2), [[0.06, 3.78], [0.1, 4.05], [0.045, 4.35], [0.09, 4.62]], 6, { cap: false });
    // The street floor: a revolving door in the middle bays, and shop windows beside them.
    w.window(u, -0.95, 2.95, 2.9, { deep: 0.6, glass: LIT, frame: GOLD, jamb: TRIM, bars: i % 2 ? 2 : 3, rows: 0, bar: 0.09 }); chip(v(-0.6), GOLD, u - 1.45, u + 1.45, 1.75, 1.9, 0.14, true); if (abs(i) < 2) for (const s of [-1, 1]) k.bar(GOLD, w.p(u + s * 0.12, 0.1, -0.42), w.p(u + s * 0.12, 0.5, -0.42), 0.05); slab(w, TRIM, u - 1.62, u - 1.45, -0.95, 3.1, 0.12); slab(w, TRIM, u + 1.45, u + 1.62, -0.95, 3.1, 0.12); slab(w, TRIM, u - 1.62, u + 1.62, 2.95, 3.2, 0.2);
  }
  w.done();
  for (let i = 0; i < 6; i++) { const u = i === 0 ? 0.62 : i === 5 ? L - 0.62 : c + (i - 2.5) * B, [x, y] = w.p(u, 0, 0.42), F = (r, n = 40) => Array.from({ length: n }, (_, j) => { const a = (j / n) * 2 * PI, q = j % 2 ? r : r * 0.93; return [x + q * cos(a), y + q * sin(a)]; }); k.box("stone #b3b0a8", x, y, 1.45, 1.3, LOW, 0.15); k.box(TRIM, x, y, 1.3, 1.2, 0.15, 0.4); k.lathe(TRIM, x, y, [[0.62, 0.4], [0.62, 0.55], [0.52, 0.62], [0.58, 0.72], [0.5, 0.82]], 20); k.skin(TRIM, [[F(0.48), 0.8], [F(0.47), 3.5], [F(0.42), 7.75]], { cap: false }); k.lathe(TRIM, x, y, [[0.44, 7.7], [0.5, 7.78], [0.44, 7.86], [0.48, 8.1], [0.62, 8.5], [0.62, 8.56]], 20); for (const s of [-1, 1]) for (const f of [0.36]) { oval({ p: (a, b, q) => w.p(a, b, q + 0.78) }, TRIM, u + s * f, 8.4, 0.19, 0.19, 0.14, 10); } k.box(TRIM, x, y, 1.2, 1.1, 8.56, 8.75); }
  // Over the columns: a plain beam with the building's name, a carved band, small teeth and a wide ledge.
  slab(w, TRIM, 0, L, 8.75, 9.5, 0.75); slab(w, TRIM, 0, L, 9.5, 9.62, 0.85); slab(w, TRIM, 0, L, 9.62, 10.4, 0.72); for (let i = 0; i < 38; i++) oval(v(0.72), SHADE, ((i + 0.5) * L) / 38, 10, 0.29, 0.32, 0.18, 6); for (let i = 0; i < 58; i++) chip(v(0.72), TRIM, ((i + 0.5) * L) / 58 - 0.1, ((i + 0.5) * L) / 58 + 0.1, 10.42, 10.66, 0.26); w.course(TRIM, 0, L, [[0.76, 10.4], [0.86, 10.68], [1.3, 10.9], [1.4, 11.06], [1.4, 11.2], [0, 11.4]]);
  words("JOSEPH SMITH MEMORIAL BUILDING", 0.4, (x, z) => w.p(c + x, 8.92 + z, 0.79), "metal #2c2c2b");
  for (let i = 0; i <= 6; i++) { const u = (i / 6) * L; w.block(TRIM, max(0, u - 0.4), min(L, u + 0.4), 11.35, 12.75, 0.8, { back: 0.05 }); if (i === 6) break; for (let q = 0; q < 10; q++) k.lathe(TRIM, ...w.p(u + 0.62 + (q * (L / 6 - 1.24)) / 9, 0, 0.42).slice(0, 2), [[0.1, 11.4], [0.14, 11.7], [0.06, 12.15], [0.12, 12.4]], 6, { cap: false }); } w.block(TRIM, 0, L, 12.4, 12.62, 0.68, { back: 0.16 }); w.block(TRIM, 0, L, 11.3, 11.48, 0.68, { back: 0.16 });
  for (const s of [-1, 1]) { const a = w.p(c + s * 4.6, 11.6, 0.7), b = w.p(c + s * 4.6, 15, 4.6); k.bar("metal #c9c9c4", a, b, 0.11); k.box("gold #c9a24a", b[0], b[1], 0.22, 0.22, 14.95, 15.2); }
  // Three bronze canopies in a row over the sidewalk, on square posts, with a crest of small points and rows of bulbs.
  for (let i = 0; i < 3; i++) { const x0 = w.p(c - 7.6, 0, 0)[0] + i * 5.2, y0 = Y0 + 0.2, y1 = y0 - 5.4, x = x0 + 2.45, y = (y0 + y1) / 2, M = "metal #3b352c"; k.box(M, x, y, 4.9, 5.4, 2.55, 3.1); k.molding(M, rect(x, y, 4.9, 5.4), [[0, 2.5], [0.1, 2.6], [0.05, 2.95], [0.18, 3.08], [0.18, 3.2], [0, 3.25]]); k.skin("glass #6d7d7a", [[rect(x, y, 4.7, 5.2), 3.2], [rect(x, y, 2.4, 2.6), 3.6]]); k.box("lamp #ffdfa8", x, y, 4.2, 4.6, 2.46, 2.52); for (const [a, b] of rect(x, y, 4.4, 4.9)) if (b < y) { k.box(M, a, b, 0.42, 0.42, LOW, 2.55); k.box(M, a, b, 0.6, 0.6, LOW, -0.6); } const f = k.wall(M, [x - 2.55, y - 2.8], [x + 2.55, y - 2.8], 3.2, 3.21); for (let q = 0; q < 22; q++) { chip(f, M, 0.1 + q * 0.23, 0.2 + q * 0.23, 3.2, 3.42, 0.03); slab(f, "lamp #ffe7bd", 0.12 + q * 0.225, 0.24 + q * 0.225, 2.38, 2.5, 0.06); } for (const s of [-1, 1]) for (let q = 0; q < 22; q++) k.box("lamp #ffe7bd", x + s * 2.4, y - 2.5 + q * 0.23, 0.1, 0.12, 2.38, 2.5); }
  k.quad("dull #a5a096", [W1, Y0 + 0.6, 11.1], [E0, Y0 + 0.6, 11.1], [E0, M0, 11.1], [W1, M0, 11.1]);
  k.skin("metal #9aa3a5", [[rect(1, -28, 17, 13.5), 11.1], [rect(1, -28, 17, 13.5), 11.7]], { cap: false }); k.skin("glass #7fa0a3", [[rect(1, -28, 16.8, 13.3), 11.7], [rect(1, -28, 3, 0.4), 14.1]]); for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) { const t = i / 8 - 0.5; k.bar("metal #c4c9c9", [1 + 16.8 * t, -28 + s * 6.65, 11.74], [1 + 3 * t, -28 + s * 0.2, 14.12], 0.09); } for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) { const t = i / 6 - 0.5; k.bar("metal #c4c9c9", [1 + s * 8.4, -28 + 13.3 * t, 11.74], [1 + s * 1.5, -28 + 0.4 * t, 14.12], 0.09); } }
{ // The north court's lower hall has a barrel of a roof, and a front with arched windows and a railing.
  const w = k.wall(WALL, [E0, Y1 + 1.5], [W1, Y1 + 1.5], LOW, 11.6), L = w.long, spots = [3, 7.6, 12.15, 16.7, 21.3]; base(w, 0, L, spots); w.done(); w.course(TRIM, 0, L, [[0.05, FOOT - 0.6], [0.4, FOOT - 0.3], [0.6, FOOT - 0.05], [0.6, FOOT + 0.1], [0, FOOT + 0.25]]);
  for (let i = 0; i < 40; i++) w.block(TRIM, 0.6 + i * ((L - 1.2) / 39) - 0.08, 0.6 + i * ((L - 1.2) / 39) + 0.08, 11.6, 12.3, 0.16, { back: 0 }); w.block(TRIM, 0, L, 12.3, 12.5, 0.26, { back: -0.15 }); for (let i = 0; i <= 5; i++) { const u = (i / 5) * L; w.block(TRIM, max(0, u - 0.4), min(L, u + 0.4), 11.55, 12.65, 0.3, { back: -0.2 }); }
  for (const x of [W1, E0]) { const e = x < 0 ? k.wall(WALL, [x, Y1 + 1.5], [x, Y1], LOW, 11.6) : k.wall(WALL, [x, Y1], [x, Y1 + 1.5], LOW, 11.6); e.done(); }
  const pts = [[W1 + 0.2, 11.3]]; void pts; k.quad("dull #a5a096", [W1, M1, 11.05], [E0, M1, 11.05], [E0, Y1 + 1.4, 11.05], [W1, Y1 + 1.4, 11.05]); const Y = [[7.5, 11.1], [9, 11.35], [13, 11.8], [18, 12.45], [23, 12.8], [25, 12.85], [30, 12.45], [35, 11.7], [37, 11.3], [37.2, 11.1]]; for (let i = 0; i + 1 < Y.length; i++) { const [[a, z], [b, q]] = [Y[i], Y[i + 1]]; k.quad("metal #b9bdbc", [-9, a, z], [11, a, z], [11, b, q], [-9, b, q]); } for (const x of [-9, 11]) { const e = Y.map(([a, z]) => [x, a, z]); for (let i = 1; i + 1 < e.length; i++) k.tri("metal #b9bdbc", ...(x > 0 ? [e[0], e[i], e[i + 1]] : [e[0], e[i + 1], e[i]])); } for (const s of [-7, 9.4]) k.box("metal #989e9f", s, 6.6, 3.2, 3, 11, 13.2); }

// ---- The tower ----

{ const X = 1, Y = -7.5, H = 7.3, z0 = 45, z1 = 55.2, r4 = (h) => rect(X, Y, h * 2, h * 2), RING = r4(H - 1.3);
  for (let i = 0; i < 4; i++) {
    const w = k.wall(TRIM, RING[i], RING[(i + 1) % 4], z0, z1), L = w.long, c = L / 2;
    // The middle of each side: two windows, one over the other, under an arched hood with a shield, between pilasters.
    sash(w, c - 0.62, 49.2, { wide: 0.95, tall: 2 }); sash(w, c + 0.62, 49.2, { wide: 0.95, tall: 2 }); w.window(c, 51.4, 52.6, 2.3, { arch: "round", rise: 0.6, deep: 0.4, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 3, rows: 1, bar: 0.08, hood: 0.26, hoodWide: 0.36, hoodOf: TRIM }); w.done(); slab(w, TRIM, c - 1.5, c + 1.5, 50.7, 51, 0.3); slab(w, TRIM, c - 1.4, c + 1.4, 47.8, 48.05, 0.3); oval({ p: (a, b, o) => w.p(a, b, o + 0.2) }, TRIM, c, 54, 0.6, 0.72, 0.34, 14); for (const s of [-1, 1]) { slab(w, TRIM, c + s * 1.95 - 0.28, c + s * 1.95 + 0.28, z0, 53.4, 0.3); roll(w, TRIM, c + s * 1.95, 0.6, 53.7, 0.3, 0.34); oval({ p: (a, b, o) => w.p(a, b, o + 0.15) }, SHADE, c + s * 0.95, 53.75, 0.4, 0.3, 0.2, 8); }
    w.course(TRIM, 0, L, [[0, 54.5], [0.3, 54.65], [0.62, 54.9], [0.66, 55.15], [0, 55.3]]); w.block(TRIM, 0.5, L - 0.5, 55.2, 55.8, 0.25, { back: -0.3 }); k.quad(TRIM, w.p(L - 0.5, 55.2, -0.3), w.p(0.5, 55.2, -0.3), w.p(0.5, 55.8, -0.3), w.p(L - 0.5, 55.8, -0.3)); for (let j = 0; j < 5; j++) oval({ p: (a, b, o) => w.p(a, b, o + 0.25) }, TRIM, c - 2.6 + j * 1.3, 55.8, 0.36, 0.42, 0.2, 8);
    // Doors onto the roof keep their place under the ledge.
    w.course(SHADE, 0, L, [[0, 46.7], [0.2, 46.8], [0.2, 47], [0, 47.1]]);
  }
  k.flat("dull #b3aea3", r4(H), 55.4);
  // A cluster of half-round shafts on every corner, each with a capital, a ledge and a crown of shells.
  for (const [i, [x, y]] of rect(X, Y, H * 2 - 3, H * 2 - 3).entries()) {
    void i; const g = (q) => { const c = q * 0.55; return [[x - c, y - q], [x + c, y - q], [x + q, y - c], [x + q, y + c], [x + c, y + q], [x - c, y + q], [x - q, y + c], [x - q, y - c]]; };
    k.skin(TRIM, [[g(2.1), z0], [g(2.1), 46.9], [g(1.86), 47.15], [g(1.86), 54.2], [g(2.05), 54.4], [g(2.3), 54.7], [g(2.35), 55], [g(2.35), 55.2], [g(1.95), 55.35], [g(1.95), 56.1], [g(2.1), 56.2], [g(2.1), 56.35], [g(1.6), 56.6]]);
    for (let j = 0; j < 8; j++) { const a = (j / 8) * 2 * PI + PI / 8 + PI / 8, e = j % 2 ? 1.86 : 1.9; const [u, v] = [x + e * cos(a), y + e * sin(a)]; k.lathe(TRIM, u, v, [[0.42, 47], [0.42, 47.3], [0.33, 47.45], [0.31, 53], [0.34, 53.1], [0.5, 53.75], [0.5, 53.95], [0.3, 54.1]], 10); k.lathe(TRIM, u, v, [[0.18, 56], [0.34, 56.3], [0.26, 56.6], [0.08, 56.85]], 8); }
  }
  // The drum and the beehive: ring upon ring, each a little rounder than the one below.
  const hive = [[4.55, 55.4], [4.55, 56], [4.35, 56.1], [4.35, 57.3], [4.5, 57.4], [4.5, 57.65]]; const N = 9; for (let i = 0; i < N; i++) { const q = (v) => 4.35 * cos((v / N) * 1.18) ** 0.72, h = (v) => 57.65 + (v / N) * 4.7; for (const t of [0, 0.25, 0.5, 0.75]) hive.push([q(i + t) + 0.13 * sin((t + 0.12) * PI), h(i + t)]); }
  hive.push([2.1, 62.35], [2.2, 62.5], [2.2, 62.7], [1.5, 62.85], [1.35, 63.6], [1.5, 63.7], [1.5, 63.85], [0.9, 64.1], [0.35, 64.6], [0.2, 65]); k.lathe("flood #f6f4ee", X, Y, hive, 36);
  k.lathe("metal #d5d8d8", X, Y, [[0.09, 64.8], [0.08, 69], [0.05, 73.2], [0.16, 73.25], [0.16, 73.4], [0.01, 73.5]], 8);
  // An eagle with raised wings looks out over each side.
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2, f = (o, s, z) => [X + cos(a) * o - sin(a) * s, Y + sin(a) * o + cos(a) * s, z], M = "flood #f6f4ee", body = (o, s, z, r, h) => { const n = 8, g = (q, zz) => Array.from({ length: n }, (_, j) => { const e = (j / n) * 2 * PI; return f(o + q * cos(e), s + q * 1.05 * sin(e), zz).slice(0, 2); }); k.skin(M, [[g(r * 0.35, z), z], [g(r, z), z + h * 0.35], [g(r * 0.85, z), z + h * 0.7], [g(r * 0.3, z), z + h]]); };
    k.box(M, ...f(4.9, 0, 0).slice(0, 2), i % 2 ? 1.7 : 1.3, i % 2 ? 1.3 : 1.7, 55.3, 56.6); body(5, 0, 56.5, 0.62, 2.5); body(5.2, 0, 58.75, 0.32, 0.75); k.bar(M, f(5.4, 0, 59.2), f(5.78, 0, 59.02), 0.15);
    for (const s of [-1, 1]) { const inner = [[0.35, 57.2], [0.4, 58.7]]; void inner; for (let j = 0; j < 7; j++) { const t = j / 6, s0 = 0.42 + t * 1.15, top = 59 + 1.5 * sin(t * 1.9), low = 56.9 + t * 1.5, o = 5 - t * 0.45; k.prism(M, [f(o - 0.12, s * s0, 0), f(o + 0.16, s * s0, 0), f(o + 0.12, s * (s0 + 0.27), 0), f(o - 0.12, s * (s0 + 0.27), 0)].map((q) => q.slice(0, 2)).sort(() => 0).slice()[s > 0 ? "slice" : "reverse"](), low, top, { base: true }); } }
  }
}
void archOf; void gon; void G;
k.save(out);
