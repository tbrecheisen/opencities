// The Bountiful Utah Temple: white granite blocks that step up to a tower and spire, tall arched windows, a cornice with small teeth, medallions, and the entrance with its curved arcade.
// Its plan and the height of every wall, ledge, block and the spire come from the public laser scans. Windows, carvings and the entrance follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/bountiful-temple.mjs OUT.glb
import { kit, rect } from "./temple-kit.mjs";
import { BOUNTIFUL, floorOf } from "./wasatch-grounds.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, sin, min, max, round, hypot } = Math, TAU = 2 * PI;
if (!out) throw new Error("Say where to save it: node site/scripts/art/bountiful-temple.mjs OUT.glb");
const k = kit(), WALL = "flood #eae8e2", TRIM = "flood #f5f3ee", SHADE = "flood #dcd9d1", ROOF = "stone #cfccc4", GLASS = "glass #6d8b9d", CLEAR = "glass #4d6470", FRAME = "paint #f4f3ef", LEAD = "paint #e6e8e8", DARK = "dull #4b5054", LOW = -7;
// The map's land is lower north of the temple, where people arrive, than under its middle. The floor stands at the level of the entrance.
const FLOOR = floorOf(...BOUNTIFUL) - 0.05;

// Bars and the ends of bands get their faces the right way around, so they catch the light.
const bar = k.bar, wall = k.wall; k.bar = (m, a, b, w, h = w) => bar(m, a, b, -w, h);
k.wall = (...v) => { const w = wall(...v); w.course = (m, u0, u1, line) => { for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, d]] = [line[i], line[i + 1]]; k.quad(m, w.p(u0, b, a), w.p(u1, b, a), w.p(u1, d, c), w.p(u0, d, c)); } for (const u of [u0, u1]) for (let i = 1; i + 1 < line.length; i++) { const t = [0, i, i + 1].map((j) => w.p(u, line[j][1], line[j][0])); k.tri(m, ...(u === u0 ? t : t.reverse())); } }; return w; };

// ---- Small parts ----

/** A thin flat strip on a wall, for the leading in the glass. */
const strip = (w, m, u0, u1, z0, z1, o) => k.quad(m, w.p(u0, z0, o), w.p(u1, z0, o), w.p(u1, z1, o), w.p(u0, z1, o));
/** A bar that stands out from the glass, from u0 to u1 and z0 to z1. */
const rail = (w, u0, u1, z0, z1, o, th = 0.07) => { strip(w, FRAME, u0, u1, z0, z1, o + th); k.quad(FRAME, w.p(u0, z0, o), w.p(u0, z0, o + th), w.p(u0, z1, o + th), w.p(u0, z1, o)); k.quad(FRAME, w.p(u1, z0, o + th), w.p(u1, z0, o), w.p(u1, z1, o), w.p(u1, z1, o + th)); k.quad(FRAME, w.p(u0, z1, o + th), w.p(u1, z1, o + th), w.p(u1, z1, o), w.p(u0, z1, o)); };
/** A key pattern in one pane, as the leaded glass has it. */
const key = (w, u0, u1, z0, z1, o, t = 0.045, flip = false) => {
  const U = (v) => u0 + (u1 - u0) * (flip ? 1 - v : v), Z = (v) => z0 + (z1 - z0) * v, h = (a, b, z) => strip(w, LEAD, min(U(a), U(b)) - t / 2, max(U(a), U(b)) + t / 2, Z(z) - t / 2, Z(z) + t / 2, o), v = (x, a, b) => strip(w, LEAD, U(x) - t / 2, U(x) + t / 2, Z(a), Z(b), o);
  h(0, 0.72, 0.2); v(0.72, 0.2, 0.52); h(0.3, 0.72, 0.52); v(0.3, 0.52, 0.82); h(0.3, 1, 0.82);
};
/** A disc on a wall, or a ring when `from` is given. */
const disc = (w, u, z, r, o, { from = 0, m = TRIM, n = 24, back = 0 } = {}) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => (j / n) * TAU), p = (q, t, d) => w.p(u + q * cos(t), z + q * sin(t), d); if (from) k.quad(m, p(from, a, o), p(r, a, o), p(r, b, o), p(from, b, o)); else k.tri(m, w.p(u, z, o), p(r, a, o), p(r, b, o)); k.quad(m, p(r, a, back), p(r, b, back), p(r, b, o), p(r, a, o)); if (from) k.quad(m, p(from, b, back), p(from, a, back), p(from, a, o), p(from, b, o)); } };
/** A shell of rays in a round frame, as on the blocks around the tower. */
const shell = (w, u, z, r, o = 0.05) => { disc(w, u, z, r, o + 0.05, { from: r * 0.86, n: 20 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = a + (0.5 * TAU) / 14, c = a - (0.5 * TAU) / 14, q = (t, s, d) => w.p(u + s * cos(t), z + s * sin(t), d); k.tri(TRIM, q(a, r * 0.12, o * 0.6), q(c, r * 0.84, 0.01), q(a, r * 0.84, o)); k.tri(TRIM, q(a, r * 0.12, o * 0.6), q(a, r * 0.84, o), q(b, r * 0.84, 0.01)); } disc(w, u, z, r * 0.2, o + 0.05, { n: 10 }); };
/** A fin over an arch, wider at its top, that passes the wall's upper edge. */
const fin = (w, u, z0, z1, a = 0.3, b = 0.56, o0 = 0.28, o1 = 0.5) => { const g = (wide, z, o) => [[w.p(u - wide / 2, z, o), w.p(u + wide / 2, z, o), w.p(u + wide / 2, z, -0.3), w.p(u - wide / 2, z, -0.3)].map(([x, y]) => [x, y]), z]; k.skin(TRIM, [g(a, z0, o0), g(b, z1 - 0.18, o1), g(b * 0.55, z1, o1 * 0.8)]); };
/** The upper edge of a block: a coping that sticks out, the back of the parapet, and the roof behind it. */
const crown = (ring, roof, top, { thick = 0.5, coping = true, m = WALL } = {}) => {
  if (coping) k.molding(TRIM, ring, [[0, top - 0.5], [0.07, top - 0.46], [0.07, top - 0.34], [0.2, top - 0.2], [0.2, top]]);
  k.skin(TRIM, [[k.inset(ring, coping ? -0.2 : 0), top], [k.inset(ring, thick), top]], { cap: false }); k.skin(m, [[k.inset(ring, thick), top], [k.inset(ring, thick), roof]], { cap: false }); k.flat(ROOF, k.inset(ring, thick - 0.02), roof);
};
/** The band that runs around the wings. */
const BAND = (z, o = 0) => [[o, z - 0.34], [o + 0.12, z - 0.24], [o + 0.12, z - 0.1], [o + 0.3, z + 0.08], [o + 0.3, z + 0.24], [o + 0.1, z + 0.32], [o, z + 0.36]];

// ---- The four corner blocks ----

const X = 22.6, Y = 31.2, TX = 6.5, WY = 13.1, LEDGE = 11.2, PARAPET = 13.6;
/** A narrow window from under its medallion down to the ground: two panes wide, with key patterns. */
function narrow(w, u, foot = 0.25) {
  const wide = 1.12, top = 8.25, d = 0.32, half = wide / 2;
  w.window(u, foot, top, wide, { deep: d, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.075, sill: 0.1 });
  // The casing.
  for (const s of [-1, 1]) { w.block(TRIM, u + s * (half + 0.12) - 0.12, u + s * (half + 0.12) + 0.12, foot - 0.1, top + 0.05, 0.12); w.block(TRIM, u + s * (half + 0.29) - 0.05, u + s * (half + 0.29) + 0.05, foot - 0.1, top + 0.05, 0.06); } w.block(TRIM, u - half - 0.36, u + half + 0.36, top + 0.05, top + 0.22, 0.18);
  const o = -d + 0.03, rows = [[7.6, top, "key"], [6.75, 7.6, "pane"], [5.35, 6.75, "pane"], [3.55, 5.35, "keys"], [1.75, 3.55, "keys"], [foot, 1.75, "pane"]].filter(([a]) => a >= foot - 0.01);
  rail(w, u - 0.035, u + 0.035, foot, top, o);
  for (const [a, b, kind] of rows) {
    rail(w, u - half, u + half, a - 0.04, a + 0.04, o);
    for (const s of [-1, 1]) { const u0 = u + (s < 0 ? -half + 0.05 : 0.05), u1 = u + (s < 0 ? -0.05 : half - 0.05); if (kind === "key") key(w, u0 + 0.04, u1 - 0.04, a, b, o + 0.02, 0.05, s > 0); else if (kind === "keys") for (let i = 0; i < 4; i++) key(w, u0, u1, a + ((b - a) * i) / 4, a + ((b - a) * (i + 1)) / 4, o + 0.02, 0.05, (i % 2 === 0) === s > 0); else { const m = (u0 + u1) / 2; strip(w, LEAD, m - 0.02, m + 0.02, a, b, o + 0.02); strip(w, LEAD, m - 0.13, m + 0.13, (a + b) / 2 - 0.02, (a + b) / 2 + 0.02, o + 0.025); } }
  }
  // The box over it, with a round shield.
  w.block(TRIM, u - 0.82, u + 0.82, 8.47, 10.02, 0.26); const at = { p: (a, z, q) => w.p(a, z, q + 0.26) }; for (const [a, b, c, e] of [[-0.82, 0.82, 8.47, 8.6], [-0.82, 0.82, 9.89, 10.02], [-0.82, -0.69, 8.6, 9.89], [0.69, 0.82, 8.6, 9.89]]) w.block(TRIM, u + a, u + b, c, e, 0.33, { back: 0.2 }); disc(at, u, 9.24, 0.58, 0.09); disc(at, u, 9.24, 0.6, 0.12, { from: 0.52 });
}
/** The carved band under the cornice, between two medallions. */
function frieze(w, a, b) { if (b - a < 0.4) return; const many = max(1, round((b - a) / 0.5)), step = (b - a) / many; w.block(TRIM, a, b, 9.98, 10.06, 0.1); w.block(TRIM, a, b, 9.36, 9.42, 0.08); for (let i = 0; i < many; i++) { const u = a + step * (i + 0.5); w.block(SHADE, u - step * 0.34, u + step * 0.34, 9.5, 9.58, 0.06); w.block(SHADE, u - step * 0.34, u - step * 0.2, 9.58, 9.92, 0.06); w.block(SHADE, u + step * 0.2, u + step * 0.34, 9.58, 9.92, 0.06); } }
/** The teeth under the cornice. */
function teeth(w, a, b, z = 10.18) { const many = round((b - a) / 0.34); for (let i = 0; i < many; i++) { const u = a + ((i + 0.5) / many) * (b - a); w.block(TRIM, u - 0.1, u + 0.1, z, z + 0.24, 0.3); } }

for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
  const [x0, x1] = [sx < 0 ? -X : TX - 0.6, sx < 0 ? -TX + 0.6 : X], [y0, y1] = [sy < 0 ? -Y : WY - 0.6, sy < 0 ? -WY + 0.6 : Y], ring = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const sides = [[ring[0], ring[1], sy < 0], [ring[1], ring[2], sx > 0], [ring[2], ring[3], sy > 0], [ring[3], ring[0], sx < 0]];
  for (const [a, b, shown] of sides) {
    if (!shown) continue;
    const w = k.wall(WALL, a, b, LOW, PARAPET - 0.3), end = abs(a[1] - b[1]) < 0.1, L = w.long;
    // Which end of this wall is the block's outer corner, and where its two windows are, measured from there.
    const flip = end ? (sx < 0) !== sy > 0 : (sy < 0) === sx > 0, U = (v) => (flip ? v : L - v), spots = end ? [2.6, 14.1] : [2.6, 15.4];
    // To the east the terraces stand higher, so the lower panes end there.
    for (const v of spots) narrow(w, U(v), sx > 0 && !end ? (sy < 0 ? 1.75 : 3.55) : 0.25);
    w.done();
    const s = [0.12, spots[0] - 0.86, spots[0] + 0.86, spots[1] - 0.86, spots[1] + 0.86, L - 0.7]; for (let i = 0; i < 6; i += 2) { const [p, q] = [U(s[i]), U(s[i + 1])].sort((m, n) => m - n); frieze(w, p, q); }
    teeth(w, 0.1, L - 0.6);
    w.block(TRIM, 0, L, LOW, 0.12, 0.1);
  }
  k.molding(TRIM, ring, [[0, 10.1], [0.12, 10.14], [0.12, 10.44], [0.34, 10.5], [0.42, 10.62], [0.72, 10.9], [0.86, 10.98], [0.86, 11.12], [0.8, LEDGE], [0, LEDGE + 0.06]]);
  crown(ring, 12.8, PARAPET);
}
// The stone that says when it was built, on the east side by the southeast corner.
{ const w = k.wall(WALL, [X + 0.02, -Y], [X + 0.02, -Y + 2], 0, 0.1); w.block(SHADE, 0.35, 1.75, 2.1, 2.75, 0.03); for (const [i, n] of [[0, 7], [1, 4]]) for (let c = 0; c < n; c++) w.block("paint #a9a296", 1.05 + (c - n / 2) * 0.14 + 0.02, 1.05 + (c - n / 2) * 0.14 + 0.11, 2.5 - i * 0.22, 2.62 - i * 0.22, 0.05, { back: 0.02 }); }

// ---- The tall arms to the north and south, each with a great window ----

/** The great window: a wheel of eight spokes under a round arch, over rows of six panes. */
function great(w, u, foot) {
  const wide = 2.9, r = wide / 2, spring = 14, d = 0.5, o = -d + 0.02;
  w.window(u, foot, spring, wide, { arch: "round", deep: d, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.11, parts: 24 });
  // Moldings around it, down to its foot.
  for (const [a, b, q] of [[r, r + 0.24, 0.2], [r + 0.24, r + 0.4, 0.1]]) { for (const s of [-1, 1]) w.block(TRIM, u + (s < 0 ? -b : a), u + (s < 0 ? -a : b), foot, spring, q); for (let i = 0; i < 20; i++) { const [e, f] = [i, i + 1].map((v) => (v / 20) * PI), p = (t, h, z) => w.p(u + h * cos(t), spring + h * sin(t), z); k.quad(TRIM, p(e, a, q), p(e, b, q), p(f, b, q), p(f, a, q)); k.quad(TRIM, p(e, b, 0), p(f, b, 0), p(f, b, q), p(e, b, q)); k.quad(TRIM, p(f, a, -0.05), p(e, a, -0.05), p(e, a, q), p(f, a, q)); } }
  // The wheel.
  const c = (q, t) => w.p(u + q * cos(t), spring + q * sin(t), o + 0.05), circle = (q, th, n = 32) => { for (let i = 0; i < n; i++) k.bar(FRAME, c(q, (i / n) * TAU), c(q, ((i + 1) / n) * TAU), th, 0.08); };
  circle(r - 0.08, 0.12); circle(0.48, 0.09, 20); circle(0.2, 0.06, 12); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; k.bar(FRAME, c(0.2, a), c(r - 0.05, a), 0.085, 0.08); for (const s of [-0.18, 0.18]) k.bar(LEAD, c(0.6, a + TAU / 16 + s), c(r - 0.2, a + TAU / 16 + s * 0.8), 0.035, 0.03); }
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; k.bar(LEAD, c(r - 0.42, a - 0.13), c(r - 0.42, a + 0.13), 0.035, 0.03); }
  // Rows of panes, with a carved band between the upper and the lower ones.
  const top = spring - r + 0.02, lines = [11.6, 10.1, 8.6, 7.1, 5.4, 5.15, 3.85, 3.6].filter((z) => z > foot + 0.3 && z < top);
  for (const z of lines) rail(w, u - r, u + r, z - 0.045, z + 0.045, o);
  for (let i = 1; i < 6; i++) { const x = u - r + (wide * i) / 6, v = (x - u) / r, high = spring - sqrtIn(r - 0.06, v * r); rail(w, x - 0.032, x + 0.032, foot, high, o, 0.05); }
  for (let i = 0; i < 6; i++) { const a = u - r + (wide * i) / 6, b = a + wide / 6; if (foot < 3.8) { key(w, a + 0.06, b - 0.06, 3.9, 4.5, o + 0.03, 0.06, i % 2 === 0); key(w, a + 0.06, b - 0.06, 4.5, 5.1, o + 0.03, 0.06, i % 2 === 1); } for (const z of [11.6, 10.1, 8.6, 7.1]) { const m = (a + b) / 2; strip(w, LEAD, m - 0.02, m + 0.02, z - 1.4, z - 0.1, o + 0.02); strip(w, LEAD, m - 0.12, m + 0.12, z - 0.42, z - 0.38, o + 0.025); strip(w, LEAD, m - 0.12, m + 0.12, z - 1.12, z - 1.08, o + 0.025); } }
}
const sqrtIn = (r, v) => Math.sqrt(max(0, r * r - v * v));
for (const s of [-1, 1]) {
  const y = s * 33.2, TOP = 18.4, BACK = 0.4, w = s < 0 ? k.wall(WALL, [-TX, y + BACK], [TX, y + BACK], LOW, 15.75) : k.wall(WALL, [TX, y - BACK], [-TX, y - BACK], LOW, 15.75), foot = s < 0 ? 0.25 : 6.4, u = TX;
  great(w, u, foot); w.done();
  const f = { p: (a, z, o = 0) => w.p(a, z, o + BACK), ...{} };
  // The two piers, the wall over them, and their heavy caps.
  for (const [a, b] of [[0, 2.65], [2 * TX - 2.65, 2 * TX]]) { w.block(WALL, a, b, LOW, 15.75, BACK); w.block(TRIM, a - (a ? 0 : 0.1), b + (a ? 0.1 : 0), LOW, 0.7, BACK + 0.12); w.block(TRIM, a + 0.35, b - 0.35, 0.16, 0.56, BACK + 0.16); }
  w.block(WALL, 0, 2 * TX, 15.75, TOP - 0.02, BACK, { back: -0.6 }); void f;
  for (const c of [-1, 1]) { const x = c * (TX - 1.325), ring = rect(x, y - s * 1.2, 2.65, 2.4); k.molding(TRIM, ring, [[0, 13.9], [0.08, 13.96], [0.08, 14.2], [0.2, 14.3], [0.2, 14.62], [0.55, 14.95], [0.62, 15.02], [0.62, 15.2], [0, 15.26]]); }
  // Its sides go back to the wings, with three round vents.
  for (const c of [-1, 1]) {
    const x = c * TX, [a, b] = [y, s * (WY - 0.4)], v = c * s > 0 ? k.wall(WALL, ...(c > 0 ? [[x, b], [x, a]] : [[x, b], [x, a]]), 9, TOP) : k.wall(WALL, [x, a], [x, b], 9, TOP); v.done();
    for (const q of [-1.25, 0, 1.25]) { const m = v.long * 0.52 + q; for (let i = 0; i < 14; i++) { const [e, g] = [i, i + 1].map((t) => (t / 14) * TAU), p = (h, t, o) => v.p(m + h * 0.36 * cos(t), 15 + h * 0.62 * sin(t), o); k.tri(DARK, v.p(m, 15, 0.02), p(1, e, 0.02), p(1, g, 0.02)); k.quad(TRIM, p(1, e, 0.08), p(1.28, e, 0.08), p(1.28, g, 0.08), p(1, g, 0.08)); k.quad(TRIM, p(1.28, e, 0), p(1.28, g, 0), p(1.28, g, 0.08), p(1.28, e, 0.08)); } }
    // The lower part shows in front of the corner blocks.
    const g = c * s > 0 ? k.wall(WALL, [x, s * (Y - 0.2)], [x, y], LOW, 9) : k.wall(WALL, [x, y], [x, s * (Y - 0.2)], LOW, 9); g.done();
  }
  const [y0, y1] = s < 0 ? [y, -WY + 0.4] : [WY - 0.4, y]; crown([[-TX, y0], [TX, y0], [TX, y1], [-TX, y1]], 17.2, TOP);
}

// ---- The wings to the east and west, three bays on each side ----

/** One bay: an arched window between moldings, a band at the height of its arch, strips on both sides, and a fin up to the top. */
function bay(w, top, { wide = 0.95, spring = 14.6, foot = 0.2, grooves = true, blind = false, door = false }) {
  const L = w.long, u = L / 2, r = wide / 2, o = 0.24, c = r + 0.62;
  if (!blind) {
    w.window(u, foot, spring, wide, { arch: "round", deep: 0.62, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.085, parts: 16 });
    const d = -0.6, step = 1.55; for (let z = spring - 0.1; z > foot + 0.4; z -= step) { rail(w, u - r, u + r, z - 0.045, z + 0.045, d); const m = z - step / 2, q = min(r * 0.55, 0.42); if (m < foot + 0.6) continue; for (let i = 0; i < 12; i++) { const [e, f] = [i, i + 1].map((v) => (v / 12) * TAU); k.bar(LEAD, w.p(u + q * cos(e), m + q * 1.1 * sin(e), d + 0.04), w.p(u + q * cos(f), m + q * 1.1 * sin(f), d + 0.04), 0.035, 0.03); } strip(w, LEAD, u - 0.02, u + 0.02, m + q * 1.1, z, d + 0.03); strip(w, LEAD, u - 0.02, u + 0.02, z - step, m - q * 1.1, d + 0.03); for (const s of [-1, 1]) strip(w, LEAD, u + s * (r - 0.12) - 0.016, u + s * (r - 0.12) + 0.016, z - step, z, d + 0.03); }
    for (let i = 0; i < 3; i++) key(w, u - r + 0.08, u + r - 0.08, foot + 0.1 + i * 0.4, foot + 0.5 + i * 0.4, d + 0.03, 0.05, i % 2 === 0);
  } else {
    // The arch to the east is filled with stone, in rings. Under it are a plaque with the words over every temple's door, and the wall that water runs down.
    if (door) { w.block(SHADE, u - 1.05, u + 1.05, 9.2, 11.6, 0.1); for (const [z, s] of [[11.05, "111111111"], [10.55, "11 111 1111"], [10.05, "111 11111"], [9.55, "11 111 1111"]]) [...s].forEach((c, i) => { if (c === "1") w.block("gold #c9a552", u + (i - s.length / 2) * 0.165 + 0.02, u + (i - s.length / 2) * 0.165 + 0.13, z, z + 0.24, 0.14, { back: 0.08 }); }); w.block(TRIM, u - 1.2, u + 1.2, 11.6, 11.78, 0.2); w.block(TRIM, u - 1.2, u + 1.2, 9.02, 9.2, 0.2); w.block(SHADE, u - 1.15, u + 1.15, 5, 8.2, 0.16); w.block(TRIM, u - 1.3, u + 1.3, 8.2, 8.5, 0.5); for (let i = 0; i < 7; i++) w.block(i % 2 ? "glass #8fb9c9" : "glass #a9cbd6", u - 0.98 + i * 0.28, u - 0.98 + i * 0.28 + 0.27, 5, 8.2, 0.22 + 0.03 * (i % 3), { back: 0.1 }); }
    if (door === "wood") { w.window(u, foot, foot + 2.7, 2.2, { deep: 0.8, glass: CLEAR, frame: "metal #6d6a60", jamb: TRIM, bars: 2, bar: 0.09 }); rail(w, u - 1.1, u + 1.1, foot + 2.15, foot + 2.23, -0.78); w.block(TRIM, u - 1.5, u + 1.5, foot + 2.75, foot + 3.1, 0.42); w.block(TRIM, u - 1.35, u + 1.35, foot + 3.1, foot + 3.3, 0.3); }
    for (const q of [r * 0.86, r * 0.55, r * 0.26]) disc(w, u, spring, q, 0.05, { from: q - 0.12, n: 28 });
  }
  // Two moldings around the window, one inside the other.
  for (const [a, b, q] of [[r, r + 0.3, o + 0.16], [r + 0.3, c, o + 0.02]]) { for (const s of [-1, 1]) w.block(TRIM, u + (s < 0 ? -b : a), u + (s < 0 ? -a : b), LOW, spring, q); for (let i = 0; i < 18; i++) { const [e, f] = [i, i + 1].map((v) => (v / 18) * PI), p = (t, h, z) => w.p(u + h * cos(t), spring + h * sin(t), z); k.quad(TRIM, p(e, a, q), p(e, b, q), p(f, b, q), p(f, a, q)); k.quad(TRIM, p(e, b, 0), p(f, b, 0), p(f, b, q), p(e, b, q)); k.quad(TRIM, p(f, a, 0), p(e, a, 0), p(e, a, q), p(f, a, q)); } }
  w.done();
  // Panels and strips stand out a little, with a groove between them that runs to the top.
  const z = spring + r * 0.35 + 0.3, parts = grooves ? [[0, 1.45], [1.62, u - c + 0.02], [u + c - 0.02, L - 1.62], [L - 1.45, L]] : [[0, u - c + 0.02], [u + c - 0.02, L]];
  for (const [i, [a, b]] of parts.entries()) { w.block(WALL, a, b, LOW, z, o); w.block(TRIM, a, b, LOW, 0.4, o + 0.1); w.course(TRIM, a - (i ? 0 : 0.0), b, BAND(z, o)); w.block(WALL, a, b, z + 0.3, top - 0.48, o); w.course(TRIM, a, b, [[o, top - 0.5], [o + 0.07, top - 0.46], [o + 0.07, top - 0.34], [o + 0.2, top - 0.2], [o + 0.2, top], [-0.2, top]]); }
  // The wall over the arch.
  { const n = 18, q = c, m = parts[grooves ? 1 : 0][1], e = parts[grooves ? 2 : 1][0]; for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((v) => PI - (v / n) * PI), p = (t) => [u + q * cos(t), spring + q * sin(t)], [pa, pb] = [p(a), p(b)]; k.quad(WALL, w.p(pa[0], max(pa[1], spring), o), w.p(pb[0], pb[1], o), w.p(pb[0], top - 0.48, o), w.p(pa[0], top - 0.48, o)); } w.course(TRIM, m, e, [[o, top - 0.5], [o + 0.07, top - 0.46], [o + 0.07, top - 0.34], [o + 0.2, top - 0.2], [o + 0.2, top], [-0.2, top]]); }
  fin(w, u, spring + c - 0.12, top + 0.45, 0.3, 0.62, o + 0.2, o + 0.46);
}
for (const s of [-1, 1]) {
  // The two lower wings.
  const x = 24.7, [y0, y1] = s < 0 ? [-WY, -5.3] : [5.3, WY], top = 18.4;
  for (const c of [-1, 1]) { const w = c < 0 ? k.wall(WALL, [-x, y1], [-x, y0], LOW, top) : k.wall(WALL, [x, y0], [x, y1], LOW, top); bay(w, top, { foot: c > 0 ? 5 : 0.2 }); }
  const ring = [[-x, y0], [x, y0], [x, y1], [-x, y1]];
  for (const [a, b] of [[ring[0], ring[1]], [ring[2], ring[3]]]) { const w = k.wall(WALL, a, b, LOW, top - 0.2); w.done(); const z = 14.6 + 0.475 * 0.35 + 0.3; w.course(TRIM, 0, w.long, BAND(z)); w.block(WALL, -0.24, 0.02, LOW, top - 0.02, 0); w.block(WALL, w.long - 0.02, w.long + 0.24, LOW, top - 0.02, 0); w.course(TRIM, -0.24, w.long + 0.24, [[0, top - 0.5], [0.07, top - 0.46], [0.07, top - 0.34], [0.2, top - 0.2], [0.2, top], [-0.2, top]]); w.course(TRIM, -0.24, 0.02, BAND(z)); w.course(TRIM, w.long - 0.02, w.long + 0.24, BAND(z)); }
  crown(ring, 17.2, top, { coping: false });
  // The narrow gap beside the middle bay.
  const [g0, g1] = s < 0 ? [-5.3, -3.6] : [3.6, 5.3], gap = [[-23.7, g0], [23.7, g0], [23.7, g1], [-23.7, g1]]; k.prism(WALL, gap, LOW, top - 0.3); k.molding(TRIM, gap, BAND(15.1)); crown(gap, 17.2, top, { thick: 0.3 });
}
{
  // The middle one, which is higher.
  const x = 24.1, y = 3.7, top = 20.7;
  for (const c of [-1, 1]) { const w = c < 0 ? k.wall(WALL, [-x, y], [-x, -y], LOW, top) : k.wall(WALL, [x, -y], [x, y], LOW, top); bay(w, top, c < 0 ? { wide: 1.5, spring: 14.9, grooves: false } : { wide: 2.4, spring: 14.7, grooves: false, blind: true, door: true, foot: 5.25 }); }
  const ring = [[-x, -y], [x, -y], [x, y], [-x, y]];
  for (const [a, b] of [[ring[0], ring[1]], [ring[2], ring[3]]]) { const w = k.wall(WALL, a, b, LOW, top - 0.2); w.done(); for (const [m, n] of [[-0.24, 0.02], [w.long - 0.02, w.long + 0.24]]) { w.block(WALL, m, n, LOW, top - 0.02, 0); w.course(TRIM, m, n, BAND(15.45)); } w.course(TRIM, -0.24, w.long + 0.24, [[0, top - 0.5], [0.07, top - 0.46], [0.07, top - 0.34], [0.2, top - 0.2], [0.2, top], [-0.2, top]]); w.course(TRIM, 0, w.long, BAND(18.15));
    // Vents, doors to the roof, and ladders.
    for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const u = w.long / 2 + e * (8.2 + i * 1.45); w.block(TRIM, u - 0.62, u + 0.62, 18.75, 19.85, 0.05); for (let j = 0; j < 7; j++) w.block(j % 2 ? "metal #9aa3a8" : "metal #b9c0c3", u - 0.54, u + 0.54, 18.83 + j * 0.135, 18.95 + j * 0.135, 0.08); }
    for (const e of [-1, 1]) { const u = w.long / 2 + e * 18.4; w.block("paint #dfe0dd", u - 0.45, u + 0.45, 17.6, 19.5, 0.05); const v = u - e * 2; for (const q of [-0.22, 0.22]) { k.bar("metal #b7bcbd", w.p(v + q, 17.25, 0.18), w.p(v + q, 21.4, 0.18), 0.05); k.bar("metal #b7bcbd", w.p(v + q, 21.4, 0.18), w.p(v + q, 21.3, -0.6), 0.05); } for (let z = 17.5; z < 20.8; z += 0.32) k.bar("metal #b7bcbd", w.p(v - 0.22, z, 0.18), w.p(v + 0.22, z, 0.18), 0.035); } }
  crown(ring, 19.6, top, { coping: false });
  // The strip that crosses it from north to south, under the tower.
  const cross = [[-3.6, -13.2], [3.6, -13.2], [3.6, 13.2], [-3.6, 13.2]]; k.prism(WALL, cross, 16, top - 0.3); crown(cross, 19.6, top); k.molding(TRIM, cross, BAND(18.1));
}
// Things on the lower roofs: hatches, small fans and pipes.
for (const [x, y, z] of [[-13, -21, 12.8], [12, -24, 12.8], [13, 22, 12.8], [-12, 24, 12.8]]) { k.box("metal #c3c7c7", x, y, 1.5, 1.2, z, z + 0.5); k.box("metal #d5d8d7", x, y, 1.6, 1.3, z + 0.5, z + 0.6); k.lathe("metal #c9cdce", x + 3, y + 1, [[0.22, z], [0.22, z + 0.5], [0.42, z + 0.6], [0.42, z + 0.75], [0.1, z + 0.95]], 12); k.lathe("metal #8f9597", x - 2, y - 2, [[0.07, z], [0.07, z + 0.8]], 8); }

// ---- The tower ----

/** A block with a stepped cap. `medal` puts a shell on each side of the cap. */
function block(x, y, half, low, shoulder, top, medal = false) {
  const q = medal ? half - 0.12 : half - 0.02, r = (h) => rect(x, y, h * 2, h * 2);
  k.prism(WALL, r(half), low, shoulder); k.molding(TRIM, r(half), [[0, shoulder - 0.34], [0.05, shoulder - 0.3], [0.05, shoulder - 0.18], [0.16, shoulder - 0.06], [0.16, shoulder + 0.05], [0, shoulder + 0.12]]);
  k.skin(TRIM, [[r(q), shoulder], [r(q), top - 0.52], [r(q - 0.09), top - 0.5], [r(q - 0.09), top - 0.36], [r(q - 0.24), top - 0.22], [r(q - 0.24), top - 0.12], [r(q - 0.4), top]]);
  if (medal) { const g = r(q); for (let i = 0; i < 4; i++) { const w = k.wall(WALL, g[i], g[(i + 1) % 4], 0, 1), u = w.long / 2, z = (shoulder + top) / 2 - 0.12, h = 0.84; for (const [a, b, c, e] of [[-h, h, -h, -h + 0.09], [-h, h, h - 0.09, h], [-h, -h + 0.09, -h, h], [h - 0.09, h, -h, h]]) w.block(TRIM, u + a, u + b, z + c, z + e, 0.06); shell(w, u, z, 0.7); } }
}
{ const ring = rect(0, 0, 12.2, 12.4); k.prism(WALL, ring, 17, 22.2); crown(ring, 21.8, 22.7, { thick: 0.35 }); k.molding(TRIM, rect(0, 0, 11.4, 11.6), [[0, 21.8], [0.1, 21.9], [0.1, 22], [0, 22.05]]); }
for (const a of [-1, 1]) for (const b of [-1, 1]) { block(a * 4.6, b * 4.65, 1.6, 17, 24.1, 25.3); block(a * 2.9, b * 3.05, 1.42, 21, 27.5, 30.3, true); }
{
  const H = 2.72, G = 2.6, r = 0.55, spring = 35.6;
  // The shaft rises out of a sloping foot.
  k.skin(TRIM, [[rect(0, 0, 6.6, 6.6), 21.6], [rect(0, 0, 6.6, 6.6), 22.4], [rect(0, 0, 5.5, 5.5), 23.3]]);
  const ring = rect(0, 0, (H - 0.3) * 2, (H - 0.3) * 2);
  for (let i = 0; i < 4; i++) {
    const w = k.wall(WALL, ring[i], ring[(i + 1) % 4], 22, 40.1), u = w.long / 2;
    w.window(u, 23.4, spring, r * 2, { arch: "round", deep: 0.42, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.08, parts: 16 }); w.done();
    for (let z = 24.9; z < spring; z += 1.52) { rail(w, u - r, u + r, z - 0.05, z + 0.05, -0.4); key(w, u - r + 0.1, u + r - 0.1, z + 0.12, z + 0.62, -0.37, 0.045, i % 2 === 0); strip(w, LEAD, u - 0.02, u + 0.02, z + 0.7, z + 1.45, -0.37); }
    // Moldings around the window. They meet the band and become an arch.
    for (const [a, b, q] of [[r, r + 0.24, 0.42], [r + 0.24, r + 0.46, 0.34]]) { for (const s of [-1, 1]) w.block(TRIM, u + (s < 0 ? -b : a), u + (s < 0 ? -a : b), 23, spring, q); for (let j = 0; j < 16; j++) { const [e, f] = [j, j + 1].map((v) => (v / 16) * PI), p = (t, h, z) => w.p(u + h * cos(t), spring + h * sin(t), z); k.quad(TRIM, p(e, a, q), p(e, b, q), p(f, b, q), p(f, a, q)); k.quad(TRIM, p(e, b, 0), p(f, b, 0), p(f, b, q), p(e, b, q)); k.quad(TRIM, p(f, a, 0), p(e, a, 0), p(e, a, q), p(f, a, q)); } }
    fin(w, u, spring + r + 0.36, 40.5, 0.34, 0.7, 0.4, 0.5);
    // A row of small leaves under the band.
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) disc({ p: (a, z, o) => w.p(a, z, o + 0.3) }, u + s * (1.35 + j * 0.3), 35.35, 0.11, 0.06, { n: 8 });
  }
  // Four corner piers, a band, and four higher blocks on top.
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const c = H - 0.82, p = rect(a * c, b * c, 1.64, 1.64); k.prism(WALL, p, 22, 35.7); k.molding(TRIM, p, [[0, 35.6], [0.05, 35.64], [0.05, 35.8], [0.2, 35.98], [0.2, 36.12], [0, 36.2]]);
    const e = G - 0.86, q = (h) => rect(a * e, b * e, h, h); k.skin(WALL, [[q(1.72), 36.1], [q(1.72), 39.5]]); k.skin(TRIM, [[q(1.72), 39.46], [q(1.86), 39.56], [q(1.86), 39.7], [q(1.62), 39.86], [q(1.62), 39.98], [q(1.3), 40.2]]);
  }
  k.flat(ROOF, rect(0, 0, 4.6, 4.6), 40.05);
  // The spire, and the angel, who looks south and a little east.
  k.skin(TRIM, [[rect(0, 0, 3.5, 3.5), 40], [rect(0, 0, 3.5, 3.5), 40.3], [rect(0, 0, 3.3, 3.3), 40.42]]); k.skin(WALL, [[rect(0, 0, 3.3, 3.3), 40.4], [rect(0, 0, 0.3, 0.3), 49.1]]); k.lathe(TRIM, 0, 0, [[0.16, 49], [0.24, 49.12], [0.24, 49.22], [0.12, 49.3], [0.1, 49.5]], 14);
  k.angel(0, 0, 49.4, 4.05, -62);
}

// ---- The entrance ----

/** A straight piece of wall with one round arch right through it, on two square piers. `thick` goes back from the front. */
function arch(m, a, b, { low = LOW, spring, top, wide, thick, n = 14, both = true }) {
  const w = k.wall(m, a, b, low, top), u = w.long / 2, r = wide / 2, c = (t) => [u + r * cos(t), spring + r * sin(t)];
  for (const [o, f] of both ? [[0, 1], [-thick, 0]] : [[0, 1]]) {
    const q = (...v) => (f ? k.quad(m, ...v) : k.quad(m, ...v.reverse())), p = (x, z) => w.p(x, z, o); q(p(0, low), p(u - r, low), p(u - r, spring), p(0, spring)); q(p(u + r, low), p(w.long, low), p(w.long, spring), p(u + r, spring)); q(p(0, spring), p(u - r, spring), p(u - r, top), p(0, top)); q(p(u + r, spring), p(w.long, spring), p(w.long, top), p(u + r, top));
    for (let i = 0; i < n; i++) { const [e, g] = [c(PI - (i / n) * PI), c(PI - ((i + 1) / n) * PI)]; q(p(...e), p(...g), p(g[0], top), p(e[0], top)); for (const [h, d] of [[0.2, 0.09]]) { const y = (t) => [u + (r + h) * cos(t), spring + (r + h) * sin(t)], [e2, g2] = [y(PI - (i / n) * PI), y(PI - ((i + 1) / n) * PI)], pp = (v, x) => w.p(...v, f ? d * x : -thick - d * x); q2(f, TRIM, pp(e, 1), pp(g, 1), pp(g2, 1), pp(e2, 1)); q2(f, TRIM, pp(e2, 1), pp(g2, 1), pp(g2, 0), pp(e2, 0)); } }
  }
  for (let i = 0; i < n; i++) { const [e, g] = [c(PI - (i / n) * PI), c(PI - ((i + 1) / n) * PI)]; k.quad(TRIM, w.p(...e, 0.09), w.p(...e, -thick - 0.09), w.p(...g, -thick - 0.09), w.p(...g, 0.09)); }
  k.quad(TRIM, w.p(u - r, low, 0), w.p(u - r, low, -thick), w.p(u - r, spring, -thick), w.p(u - r, spring, 0)); k.quad(TRIM, w.p(u + r, low, -thick), w.p(u + r, low, 0), w.p(u + r, spring, 0), w.p(u + r, spring, -thick));
  return w;
}
const q2 = (f, m, a, b, c, d) => (f ? k.quad(m, a, b, c, d) : k.quad(m, d, c, b, a));
const CAP = (z) => [[0, z - 0.14], [0.06, z - 0.1], [0.06, z], [0.14, z + 0.08], [0.14, z + 0.2], [0, z + 0.24]];
{
  // The hall between the temple and the doors, with tall panes, and its two side rooms.
  const TOP = 5.3, y0 = 33, y1 = 41.4;
  const glazed = (a, b, many, m = CLEAR) => { const w = k.wall(WALL, a, b, LOW, TOP - 0.3), step = w.long / many; for (let i = 0; i < many; i++) w.window(step * (i + 0.5), 0.35, 3.7, step - 0.62, { deep: 0.3, glass: m, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.08, sill: 0.08 }); w.done(); for (let i = 0; i <= many; i++) w.block(TRIM, max(0, step * i - 0.24), min(w.long, step * i + 0.24), LOW, 4.05, 0.12); w.course(TRIM, 0, w.long, CAP(4.05)); };
  const side = (s) => { const x0 = s * 5.9, x1 = s * 13.3, a = 34.4, b = 39.6, ring = s > 0 ? [[x0, a], [x1, a], [x1, b], [x0, b]] : [[x1, a], [x0, a], [x0, b], [x1, b]]; glazed(ring[2], ring[3], 4); if (s > 0) glazed(ring[1], ring[2], 3); else glazed(ring[3], ring[0], 3); glazed(ring[0], ring[1], 4); crown(ring, 4.7, TOP); };
  side(-1); side(1);
  const hall = [[-5.9, y0], [5.9, y0], [5.9, y1], [-5.9, y1]]; glazed(hall[2], hall[3], 5); glazed(hall[1], hall[2], 4); glazed(hall[3], hall[0], 4); crown(hall, 4.8, TOP + 0.1);
  // A skylight on its roof.
  k.box(TRIM, 0, 37.2, 4.4, 4.6, 4.7, 5.5); const L = (h, z) => [rect(0, 37.2, 4 * h, 4.2 * h), z]; k.skin("glass #9db9c6", [L(1, 5.5), L(0.06, 6.5)]); for (const [x, y] of rect(0, 37.2, 4, 4.2)) k.bar(FRAME, [x, y, 5.52], [0, 37.2, 6.54], 0.1); for (const t of [-0.33, 0.33]) for (const s of [-1, 1]) { k.bar(FRAME, [t * 4, 37.2 + s * 2.1, 5.52], [t * 0.4, 37.2, 6.45], 0.06); k.bar(FRAME, [s * 2, 37.2 + t * 4.2, 5.52], [0, 37.2 + t * 0.4, 6.45], 0.06); }
}
{
  // The porch: an arch of stone over glass doors, open to the drive.
  const y = 47, h = 3.4, top = 7.4, spring = 3.35, wide = 4.2, w = arch(WALL, [h, y], [-h, y], { spring, top: top - 0.3, wide, thick: 0.9 }), u = h, r = wide / 2;
  for (const s of [-1, 1]) { const x = s * h, e = s > 0 ? [[x, 41], [x, y]] : [[x, y], [x, 41]], v = arch(WALL, ...e, { spring: 3.1, top: top - 0.3, wide: 2.6, thick: 0.7 }); void v; }
  const ring = [[-h, 41], [h, 41], [h, y], [-h, y]]; crown(ring, 6.6, top); k.flat("paint #ecebe6", rect(0, 44, 6.6, 5.8).reverse(), 6.2);
  for (const s of [-1, 1]) { const p = rect(s * (h - 0.65), y - 0.45, 1.3, 0.9); k.molding(TRIM, p, CAP(spring - 0.24)); k.molding(TRIM, p, [[0.1, LOW], [0.1, 0.35], [0, 0.45]]); }
  fin(w, u, spring + r + 0.12, top + 0.55, 0.36, 0.72, 0.24, 0.46);
  // Glass in the arch, a beam, and doors that slide.
  const g = k.wall(FRAME, [h, y - 0.55], [-h, y - 0.55], 0, 1), c = (t, q = r) => [u + q * cos(t), spring + q * sin(t)]; for (let i = 0; i < 16; i++) k.tri(CLEAR, g.p(u, spring), g.p(...c((i / 16) * PI)), g.p(...c(((i + 1) / 16) * PI))); g.block(FRAME, u - r, u + r, spring - 0.12, spring + 0.1, 0.08); g.block(FRAME, u - r, u + r, 2.3, 2.42, 0.06);
  k.quad(CLEAR, g.p(u - r, 0), g.p(u + r, 0), g.p(u + r, spring), g.p(u - r, spring)); for (const x of [-r + 0.06, -1.05, 0, 1.05, r - 0.06]) g.block(FRAME, u + x - 0.045, u + x + 0.045, 0, x && abs(x) < 1.5 ? 2.3 : spring, 0.07); for (const x of [-0.18, 0.18]) k.bar("metal #a99f86", g.p(u + x, 0.9, 0.12), g.p(u + x, 1.4, 0.12), 0.04);
  k.box("dull #6a5148", 0, y + 0.7, 3.6, 1.2, 0.02, 0.06);
  for (const s of [-1, 1]) k.lathe("lamp #fff0d2", s * 1.6, 44, [[0.22, 6.16], [0.22, 6.02], [0.02, 5.98]], 12);
}
{
  // Two arcades curve away from it, each with six arches on both sides.
  const cy = 76.2, R0 = 31.3, R1 = 34.4, a0 = 0.108, step = 0.1085, MANY = 6, top = 5.5, at = (r, a, s) => [s * r * sin(a), cy - r * cos(a)];
  for (const s of [-1, 1]) {
    for (let i = 0; i < MANY; i++) {
      const a = a0 + 0.018 + i * step, b = a + step; let [p, q] = [at(R0, a, s), at(R0, b, s)], [t, v] = [at(R1, a, s), at(R1, b, s)]; if (s > 0) [p, q] = [q, p]; else [t, v] = [v, t];
      // The side toward the drive faces north, so its left end is the eastern one.
      arch(WALL, p, q, { spring: 3.1, top: top - 0.25, wide: 2.55, thick: 0.55, n: 12 }); arch(WALL, t, v, { spring: 3.1, top: top - 0.25, wide: 2.55, thick: 0.55, n: 12 });
    }
    for (let i = 0; i <= MANY; i++) for (const r of [R0 + 0.27, R1 - 0.27]) { const a = a0 + 0.018 + i * step, [x, y] = at(r, a, s), turn = (s * a * 180) / PI, p = rect(x, y, 0.86, 0.62, turn); k.molding(TRIM, p, CAP(2.9)); k.molding(TRIM, p, [[0.09, LOW], [0.09, 0.28], [0, 0.36]]); for (const e of [-1, 1]) { const m = rect(x, y, 0.42, 0.78, turn); void e; k.prism(TRIM, m, 0, 2.86); } if (i === MANY) k.prism(WALL, rect(x, y, 0.5, 0.56, turn), LOW, top - 0.3); }
    const end = a0 + 0.018 + MANY * step + 0.012, n = 14, g = (r) => Array.from({ length: n + 1 }, (_, i) => at(r, a0 - 0.02 + ((end - a0 + 0.02) * i) / n, s)), ring = s > 0 ? [...g(R1), ...g(R0).reverse()] : [...g(R0), ...g(R1).reverse()];
    k.molding(TRIM, ring, [[0, top - 0.3], [0.08, top - 0.26], [0.08, top - 0.14], [0.16, top - 0.04], [0.16, top + 0.04]]);
    for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => a0 - 0.02 + ((end - a0 + 0.02) * j) / n), f = (r, c, z) => [...at(r, c, s), z], u = (...v) => (s > 0 ? k.quad(...v) : k.quad(v[0], ...v.slice(1).reverse())); u(TRIM, f(R1 + 0.16, a, top + 0.04), f(R1 + 0.16, b, top + 0.04), f(R1 - 0.45, b, top + 0.04), f(R1 - 0.45, a, top + 0.04)); u(TRIM, f(R0 + 0.45, a, top + 0.04), f(R0 + 0.45, b, top + 0.04), f(R0 - 0.16, b, top + 0.04), f(R0 - 0.16, a, top + 0.04)); u(ROOF, f(R1 - 0.4, a, top - 0.4), f(R1 - 0.4, b, top - 0.4), f(R0 + 0.4, b, top - 0.4), f(R0 + 0.4, a, top - 0.4)); u("paint #ecebe6", f(R0, a, top - 0.75), f(R0, b, top - 0.75), f(R1, b, top - 0.75), f(R1, a, top - 0.75)); u(WALL, f(R1 - 0.45, a, top + 0.04), f(R1 - 0.45, b, top + 0.04), f(R1 - 0.42, b, top - 0.42), f(R1 - 0.42, a, top - 0.42)); u(WALL, f(R0 + 0.42, a, top - 0.42), f(R0 + 0.42, b, top - 0.42), f(R0 + 0.45, b, top + 0.04), f(R0 + 0.45, a, top + 0.04)); }
    // The far end has an arch too.
    { const e = end - 0.012, [p, q] = [at(R0, e, s), at(R1, e, s)]; arch(WALL, ...(s > 0 ? [q, p] : [p, q]), { spring: 3.1, top: top - 0.25, wide: 1.9, thick: 0.55, n: 12 }); }
    // The low walls that join it to the porch, and benches between the piers.
    { const [x, y] = at((R0 + R1) / 2, a0 - 0.01, s); k.prism(WALL, rect(x, y, 0.9, 2.6, (s * a0 * 180) / PI), 3.1, 4.9); }
    for (const i of [1, 3, 5]) { const a = a0 + 0.018 + (i - 0.5) * step, [x, y] = at(R1 - 0.6, a, s), turn = (s * a * 180) / PI; k.prism(TRIM, rect(x, y, 1.9, 0.5, turn), 0.36, 0.48, { base: true }); for (const e of [-0.65, 0.65]) k.prism(TRIM, rect(x + e * cos((turn * PI) / 180), y + e * sin((turn * PI) / 180), 0.25, 0.4, turn), 0, 0.36); k.lathe("lamp #fff0d2", ...at((R0 + R1) / 2, a, s), [[0.16, top - 0.78], [0.16, top - 0.88], [0.02, top - 0.92]], 10); }
  }
}
// The horn's faces point inward in the shared part, so turn them around.
{ const p = k.s.sets.get("gold #e8b63e"), n = 288 * 9; for (let i = p.length - n; i < p.length; i += 9) for (let j = 0; j < 3; j++) [p[i + 3 + j], p[i + 6 + j]] = [p[i + 6 + j], p[i + 3 + j]]; }
void hypot;
for (const p of k.s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += FLOOR;
k.save(out);
