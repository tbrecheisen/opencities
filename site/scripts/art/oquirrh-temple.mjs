// The Oquirrh Mountain Utah Temple: pale granite piers with sloping caps that climb in steps to a square spire, tall narrow windows of blue-green glass, a low ground floor with a long planter, and columned porches around the eastern court.
// The plan and the height of every step come from the public 2013 laser scan. Windows, caps, joints, porches and the carved words follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/oquirrh-temple.mjs OUT.glb
import { kit, rect } from "./temple-kit.mjs";
import { outward, text } from "./south-jordan-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, max, min, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/oquirrh-temple.mjs OUT.glb");
const k = outward(kit()), WALL = "flood #e0d7c8", TRIM = "flood #e9e2d5", BACK = "flood #d0c7b7", GLASS = "glass #5b8a8d", SHADE = "metal #4a4a45", FRAME = "metal #353f3f", ROOF = "paint #d9d8d3", SEAM = "paint #c6c5c0", GOLD = "gold #e8b63e", LOW = -5;
// Everything is measured from the middle of the tower: east, then north. At the end it is moved to the middle of the building and turned 1.3 degrees, as the scan has it.
const box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], CAP = 0.78;

/** The sloping cap on every pier: a thin lip, a curve that leans in, and a flat top. Returns the height where the wall ends. */
function cap(ring, top, { m = TRIM, by = 0.24, high = CAP, open = 0 } = {}) { const z = top - high, line = [[0, z], [0.05, z + 0.03], [0.05, z + 0.11], [0, z + 0.14], [-by * 0.35, z + 0.26], [-by * 0.75, top - 0.2], [-by, top - 0.06], [-by, top]]; if (open) line.push([-by - 0.35, top], [-by - 0.35, top - open]); k.skin(m, line.map(([o, h]) => [k.inset(ring, -o), h]), { cap: !open }); return z; }
/** A flat coping. */
function coping(ring, top) { k.molding(TRIM, ring, [[0, top - 0.42], [0.05, top - 0.38], [0.05, top - 0.3], [0, top - 0.28], [0, top - 0.02], [0.07, top], [0.07, top + 0.09], [-0.45, top + 0.09], [-0.45, top - 1.25]]); }
/** A solid with a wall on each side. `on` gives what is on the walls that need more than stone: s, e, n and w. */
function mass([u0, u1, v0, v1], low, top, { on = {}, end = "cap", by, high } = {}) {
  const ring = box(u0, u1, v0, v1), z = end === "cap" ? cap(ring, top, { by, high }) : top; if (end === "coping") coping(ring, top);
  for (const [i, n] of ["s", "e", "n", "w"].entries()) { const w = k.wall(WALL, ring[i], ring[(i + 1) % 4], low, z); on[n]?.(w); w.done(); }
  return ring;
}
/** Where a spot east or north of the tower lies along a wall. */
const along = (w, [x, y]) => { const o = w.p(0, 0); return (x - o[0]) * w.d[0] + (y - o[1]) * w.d[1]; };
/**
 * A tall narrow window in a shallow frame of stone. `glass` is where its panes start and end, `head` the top of the frame around it, and `bands` the pieces between the panes: [from, to, what].
 */
function slot(w, c, foot, head, { wide = 0.52, frame = 1.06, deep = 0.34, glass = [foot, head - 1.5], bands = [], bars = [] } = {}) {
  const h = wide / 2, d = -deep; w.window(c, foot, head, frame, { deep, glass: BACK, frame: TRIM, jamb: TRIM, bars: 1, bar: 0.05 });
  if (frame - wide > 0.4) for (const s of [-1, 1]) w.block(TRIM, ...[c + s * (h + 0.07), c + s * (h + 0.19)].sort((a, b) => a - b), foot, head - 0.05, d + 0.12, { back: d });
  w.block(GLASS, c - h, c + h, glass[0], glass[1], d + 0.03, { back: d }); for (const [a, b, m] of bands) w.block(m ?? SHADE, c - h, c + h, a, b, d + 0.06, { back: d });
  for (const s of [-1, 1]) w.block(FRAME, ...[c + s * h, c + s * (h - 0.06)].sort((a, b) => a - b), glass[0], glass[1], d + 0.09, { back: d }); for (const z of [glass[0] + 0.03, glass[1] - 0.03, ...bands.flatMap(([a, b]) => [a, b]), ...bars]) w.block(FRAME, c - h, c + h, z - 0.035, z + 0.035, d + 0.09, { back: d });
}
/** The recessed bay between two great piers: a broad window with a narrow one on each side, and ribs of stone between them. */
function bay(w, foot, head, { wide = 1.9, bands, bars = [], slim = 0.5 } = {}) {
  const c = w.long / 2, half = w.long / 2, x = half - slim / 2 - 0.12;
  slot(w, c, foot, head, { wide, frame: wide + 0.16, deep: 0.42, glass: [foot, head - 0.14], bands, bars }); for (const s of [-1, 1]) { slot(w, c + s * x, foot, head, { wide: slim, frame: slim + 0.12, deep: 0.42, glass: [foot, head - 0.14], bands, bars });
    // Ribs in three depths.
    const a = wide / 2 + 0.12, b = x - slim / 2 - 0.1, q = (i, j) => [c + s * i, c + s * j].sort((e, f) => e - f); w.block(TRIM, ...q(a, b), foot, head + 0.3, 0.1); w.block(WALL, ...q(a + 0.14, b - 0.14), foot, head + 0.3, 0.24); w.block(TRIM, ...q((a + b) / 2 - 0.1, (a + b) / 2 + 0.1), foot, head + 0.3, 0.34); }
  w.block(TRIM, 0, w.long, head + 0.28, head + 0.46, 0.14);
}
const roof = (u0, u1, v0, v1, z, every = 2.4) => { k.quad(ROOF, [u0, v0, z], [u1, v0, z], [u1, v1, z], [u0, v1, z]); for (let x = u0 + every; x < u1 - 0.3; x += every) k.box(SEAM, x, (v0 + v1) / 2, 0.09, v1 - v0, z - 0.02, z + 0.04); };
const both = (f) => { for (const s of [-1, 1]) f(s, ([a, b, c, d]) => (s < 0 ? [a, b, c, d] : [a, b, -d, -c]), s < 0 ? "s" : "n"); };

// ---- The tower: two broad steps, two slender shafts of corner piers, and the spire ----

const F = 7.4, W1 = 7.5, G = 2.65;
{
  const PANES = [[1.95, 4.1, SHADE], [7.55, 8.45, "glass #48706f"], [12.0, 12.9, "glass #48706f"]];
  // The front: two great piers with a slit in each, and the tall window between them.
  { const w = k.wall(WALL, [F - 1.05, -G], [F - 1.05, G], LOW, 21.5); bay(w, 0.05, 16.4, { bands: PANES }); w.done(); k.quad(TRIM, [F - 1.05, -G, 21.5], [F - 1.05, G, 21.5], [3, G, 21.5], [3, -G, 21.5]);
    // The words over the door of heaven, cut in a raised panel.
    w.block(TRIM, G - 1.18, G + 1.18, 17.05, 21.35, 0.2); for (const [i, t] of ["HOLINESS", "TO THE", "LORD"].entries()) text(k, "paint #5c5145", t, 0.33, (u, z) => w.p(G + u, 20.65 - i * 0.52 + z, 0.215), { gap: 0.05 }); for (const [i, t] of ["THE", "HOUSE", "OF THE", "LORD"].entries()) text(k, "paint #5c5145", t, 0.33, (u, z) => w.p(G + u, 18.97 - i * 0.52 + z, 0.215), { gap: 0.05 }); }
  // Each of the two steps is a block that is open in the middle of its front.
  const step = (x0, x1, y, gap, back, low, top) => { const r = [[x0, -y], [x1, -y], [x1, -gap], [back, -gap], [back, gap], [x1, gap], [x1, y], [x0, y]], z = cap(r, top, { open: 0.62 }); r.forEach((p, i) => { if (x1 === F && (i === 1 || i === 3 || i === 5)) return; k.wall(WALL, p, r[(i + 1) % 8], low, z).done(); }); k.quad(ROOF, [x0 + 0.2, -y + 0.2, top - 0.5], [back - 0.2, -y + 0.2, top - 0.5], [back - 0.2, y - 0.2, top - 0.5], [x0 + 0.2, y - 0.2, top - 0.5]); for (const s of [-1, 1]) { const [a, b] = [s * gap + s * 0.1, s * y - s * 0.2].sort((m, n) => m - n); k.quad(ROOF, [back - 0.3, a, top - 0.5], [x1 - 0.2, a, top - 0.5], [x1 - 0.2, b, top - 0.5], [back - 0.3, b, top - 0.5]); } };
  for (const s of [-1, 1]) { const w = s < 0 ? k.wall(WALL, [F, -W1], [F, -G], LOW, 22.2 - CAP) : k.wall(WALL, [F, G], [F, W1], LOW, 22.2 - CAP); slot(w, w.long / 2, 0.05, 17.4, { glass: [0.05, 15.8], bands: PANES }); w.done(); }
  step(-7.3, F, W1, G, 3.6, LOW, 22.2); step(-6.2, 5.6, 5.6, 1.15, 2.6, 21, 24.3);
  for (const s of [-1, 1]) mass(s < 0 ? [-5.4, 2.7, -W1 - 0.5, -W1 + 0.6] : [-5.4, 2.7, W1 - 0.6, W1 + 0.5], LOW, 20.2, { high: 0.5, by: 0.16 });
  /** A shaft: four corner piers, and a wall set back between them with a slit. */
  const shaft = (half, pier, low, top, wallTop, glass, foot) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) mass([min(a * (half - pier), a * half), max(a * (half - pier), a * half), min(b * (half - pier), b * half), max(b * (half - pier), b * half)], low, top, { by: 0.2, high: 0.68 });
    const h = half - 0.38, r = box(-h, h, -h, h); for (let i = 0; i < 4; i++) { const p = r[i], q = r[(i + 1) % 4], w = k.wall(WALL, p, q, low, wallTop), c = w.long / 2; slot(w, c, foot, glass[1] + 0.35, { wide: 0.52, frame: 0.74, deep: 0.22, glass, bars: [glass[0] + (glass[1] - glass[0]) * 0.36, glass[0] + (glass[1] - glass[0]) * 0.72] }); w.done(); }
    k.flat(TRIM, r, wallTop);
  };
  shaft(3.3, 2.62, 21, 33.2, 31.2, [21.6, 29.9], 21.55); shaft(2.25, 1.62, 31, 37.7, 37.05, [31.35, 35.4], 31.3);
  const sq = (h) => box(-h, h, -h, h);
  k.skin(TRIM, [[sq(1.52), 36.9], [sq(1.52), 37.5], [sq(1.45), 37.62], [sq(1.45), 38.35], [sq(1.5), 38.4], [sq(1.5), 38.56], [sq(1.42), 38.62], [sq(1.3), 39], [sq(1.24), 39.5], [sq(1.22), 39.62]]); k.skin(WALL, [[sq(1.22), 39.6], [sq(0.2), 52.45]]); k.skin(TRIM, [[sq(0.2), 52.4], [sq(0.26), 52.46], [sq(0.26), 52.56], [sq(0.12), 52.62]]);
  k.angel(0, 0, 52.5, 4.15, 0, { gold: GOLD });
}

// ---- The long body ----

const B = 7.9, S = 12.9, T0 = -38.3, T1 = -0.35, END = -43.3;
// The high middle, and its western front: two great piers and a tall bay, like the eastern one.
const LONGPANES = [[8.8, 11.9, SHADE]];
for (const s of [-1, 1]) mass(s < 0 ? [END, -36, -B, -2.6] : [END, -36, 2.6, B], LOW, 20, { on: { w: (w) => slot(w, w.long / 2, 4.9, 17.2, { glass: [4.9, 16.2], bands: LONGPANES, bars: [9.6, 10.4, 11.2] }) }, end: "coping" });
{ const w = k.wall(WALL, [END + 1.1, 2.6], [END + 1.1, -2.6], LOW, 19); bay(w, 4.95, 15.9, { wide: 1.8, bands: LONGPANES, bars: [9.6, 10.4, 11.2, 15.0] }); w.done(); coping(box(END + 1.1, END + 3, -2.6, 2.6), 19); }
both((s, f, side) => { const r = f([-36.2, -7, -B, -B + 1.2]); mass(r, 16, 20, { end: "coping" }); });
roof(END + 0.4, -7.2, -B + 0.4, B - 0.4, 18.85, 3);
both((s, f, side) => {
  // The wall of ten tall windows, between two plain ends.
  const at = (w, u) => along(w, [u, s * S]), A = -31.6, STEP = 2.36, N = 10, Z = 16.35, wall = side === "s" ? k.wall(WALL, [T0, -S], [T1, -S], LOW, 17.3) : k.wall(WALL, [T1, S], [T0, S], LOW, 17.3);
  for (let i = 0; i < N; i++) { const c = at(wall, A + (i + 0.5) * STEP); wall.window(c, 4.9, Z, 1.56, { deep: 0.62, glass: BACK, frame: TRIM, jamb: TRIM, bars: 1, bar: 0.05 }); const g = (m, a, b, o, h = 0.5) => wall.block(m, c - h, c + h, a, b, o, { back: -0.62 }); g(GLASS, 5, Z - 0.35, -0.56); g(SHADE, 8.9, 11.7, -0.52); for (const z of [5.03, 6.4, 8.9, 9.6, 10.3, 11, 11.7, 14.6, Z - 0.38]) g(FRAME, z - 0.035, z + 0.035, -0.48); for (const h of [-0.5, 0.44]) wall.block(FRAME, c + h, c + h + 0.06, 5, Z - 0.35, -0.48, { back: -0.62 }); for (const e of [-1, 1]) wall.block(TRIM, ...[c + e * 0.52, c + e * 0.64].sort((a, b) => a - b), 4.9, Z, -0.36, { back: -0.62 }); }
  // Each pier between them is a pair of ribs with a groove, and stands on a block.
  for (let i = 0; i <= N; i++) { const c = at(wall, A + i * STEP); for (const e of [-1, 1]) wall.block(WALL, ...[c + e * 0.05, c + e * 0.36].sort((a, b) => a - b), 5.5, Z + 0.02, 0.1); wall.block(TRIM, c - 0.4, c + 0.4, 4.9, 5.5, 0.16); wall.block(TRIM, c - 0.39, c + 0.39, Z - 0.02, Z + 0.24, 0.15); }
  wall.block(TRIM, at(wall, side === "s" ? A - 0.4 : A + N * STEP + 0.4), at(wall, side === "s" ? A + N * STEP + 0.4 : A - 0.4), Z + 0.24, Z + 0.44, 0.13); wall.done();
  // The plain ends stand a little forward.
  for (const [a, b] of [[T0, -32.5], [-7.1, T1]]) { const w = side === "s" ? k.wall(WALL, [a, -S - 0.32], [b, -S - 0.32], LOW, 17.3) : k.wall(WALL, [b, S + 0.32], [a, S + 0.32], LOW, 17.3); w.done(); for (const [e, x] of [[0, a], [1, b]]) { const P = [[x, s * S, LOW], [x, s * (S + 0.32), LOW], [x, s * (S + 0.32), 17.3], [x, s * S, 17.3]]; k.quad(WALL, ...((e === 0) === (s < 0) ? P : P.reverse())); } }
  cap(side === "s" ? [[T0, -S - 0.32], [-32.5, -S - 0.32], [-32.5, -S], [-7.1, -S], [-7.1, -S - 0.32], [T1, -S - 0.32], [T1, -B + 0.2], [T0, -B + 0.2]] : [[T0, B - 0.2], [T1, B - 0.2], [T1, S + 0.32], [-7.1, S + 0.32], [-7.1, S], [-32.5, S], [-32.5, S + 0.32], [T0, S + 0.32]], 18.1, { by: 0.2, open: 1.1 });
  for (const [x, d] of [[T0, -1], [T1, 1]]) { const p = [[x, s * B], [x, s * (S + 0.32)]], w = k.wall(WALL, ...((d > 0) === (s > 0) ? p : p.reverse()), LOW, 17.34); w.done(); }
  // Corner piers at both ends, joined by low walls with a slit in each.
  for (const [a, b, e, d] of [[-0.1, 3.4, 2.8, 1], [-41.6, -38.1, -41, -1]]) {
    mass(f([a, b, -S + 0.45, -S + 4.05]), LOW, 18.05); const v = [-S + 3.9, -B + 0.6], q = f([min(e, a + 0.5), max(e, b - 0.5), ...v]), o = d > 0 ? "e" : "w";
    mass(q, LOW, 17.3, { high: 0.4, by: 0.1, on: { [o]: (w) => slot(w, along(w, [0, s * (B + 0.42)]), 4.9, 15.4, { wide: 0.46, frame: 0.6, deep: 0.3, glass: [4.9, 15], bands: [[8.8, 11.9, SHADE]] }) } });
    const c = d > 0 ? -0.23 : -38.2, w = side === "s" ? k.wall(TRIM, [c - 0.35, -S + 0.75], [c + 0.35, -S + 0.75], LOW, 17) : k.wall(TRIM, [c + 0.35, S - 0.75], [c - 0.35, S - 0.75], LOW, 17); w.block(GLASS, 0.1, 0.6, 5, 14.8, 0.05); w.block(SHADE, 0.1, 0.6, 8.8, 11.9, 0.08); for (const z of [5, 8.8, 11.9, 14.8]) w.block(FRAME, 0.1, 0.6, z - 0.04, z + 0.04, 0.1); w.done();
  }
  roof(...f([T0 + 0.3, T1 - 0.3, -S + 0.1, -B]), 17.2, 3);
});
// Three skylights along the ridge, and what serves the building behind them.
for (const x of [-15.5, -22.5, -29.5]) { k.prism("metal #a8aaa6", rect(x, 0, 4.2, 3, 0), 18.8, 19.12); k.skin("glass #9fb3b4", [[rect(x, 0, 3.9, 2.7), 19.12], [rect(x, 0, 1.2, 0.05), 19.8]]); for (const [a, b] of rect(x, 0, 3.9, 2.7)) k.bar("metal #8f918d", [a, b, 19.13], [x + (a > x ? 0.6 : -0.6), 0, 19.82], 0.07); k.bar("metal #8f918d", [x - 0.6, 0, 19.82], [x + 0.6, 0, 19.82], 0.07); }
for (const [x, y, w, d, h] of [[-35, 3.6, 1.6, 1.4, 1], [-37.6, -3.4, 1.2, 1.2, 0.8], [-38.4, 3.8, 0.9, 0.9, 1.3], [-9.6, 4.6, 1.4, 1.2, 0.7]]) { k.box("metal #bbbcb8", x, y, w, d, 18.85, 18.85 + h); k.box("metal #a5a6a2", x, y, w + 0.12, d + 0.12, 18.85 + h, 18.93 + h); }

// ---- The ground floor ----

const P = 16.8, WEST = -46.3;
/** The inner side of a parapet, above the roof. */
const inner = (w, top) => { const q = -0.44; k.quad(WALL, w.p(w.long, top - 1.1, q), w.p(0, top - 1.1, q), w.p(0, top + 0.12, q), w.p(w.long, top + 0.12, q)); };
both((s, f, side) => {
  const edge = (a, b, v, top, windows, o = {}) => { const w = side === "s" ? k.wall(WALL, [a, -v], [b, -v], LOW, top) : k.wall(WALL, [b, v], [a, v], LOW, top); windows?.(w, (u) => along(w, [u, s * v])); w.done(); w.block(TRIM, 0, w.long, LOW, 0.55, 0.1); w.course(TRIM, 0, w.long, [[0, top - 0.75], [0.09, top - 0.7], [0.09, top - 0.58], [0, top - 0.52]]); w.block(TRIM, 0, w.long, top, top + 0.12, 0.08, { back: -0.45 }); inner(w, top); return w; };
  const slits = (list) => (w, at) => { for (const u of list) slot(w, at(u), 1.2, 4.0, { wide: 0.42, frame: 0.66, deep: 0.3, glass: [1.2, 3.8], bars: [1.9] }); };
  edge(WEST, -30.4, P, 5.75, slits([-43.4, -39, -34.6])); edge(-8.2, 7.6, P, 5.75, slits([-5.6, 0.2, 5]));
  // In the middle it is lower and set back: eight pairs of narrow windows with stone between them, over a long planter.
  edge(-30.4, -8.2, P - 0.55, 5.0, (w, at) => { for (let i = 0; i < 8; i++) for (const e of [-0.44, 0.44]) slot(w, at(-28.55 + i * 2.65 + e), 1.0, 4.05, { wide: 0.44, frame: 0.6, deep: 0.28, glass: [1.0, 3.95], bars: [1.7] }); for (let i = 0; i < 8; i++) w.block(TRIM, at(-28.55 + i * 2.65) - 0.09, at(-28.55 + i * 2.65) + 0.09, 1, 4.1, 0.08); });
  for (const [x, d] of [[-30.4, 1], [-8.2, -1]]) { const y = [s * (P - 0.6), s * P], q = [[x, y[0], LOW], [x, y[1], LOW], [x, y[1], 5.8], [x, y[0], 5.8]]; k.quad(WALL, ...((d > 0) === (s > 0) ? q : q.reverse())); mass(f([x - (d > 0 ? 0.5 : 0), x + (d > 0 ? 0 : 0.5), -P + 0.02, -S]), 4, 5.86, { end: "none" }); k.flat(TRIM, box(...f([x - (d > 0 ? 0.5 : 0), x + (d > 0 ? 0 : 0.5), -P + 0.02, -S])), 5.86); }
  { const [a, b, c, d] = f([-31.2, -9.3, -P - 1.5, -P + 0.5]), ring = box(a, b, c, d); k.skin(TRIM, [[ring, LOW], [ring, 0.72], [k.inset(ring, -0.06), 0.76], [k.inset(ring, -0.06), 0.88], [k.inset(ring, 0.24), 0.88], [k.inset(ring, 0.24), 0.6]], { cap: false }); k.flat("dull #4f3d30", k.inset(ring, 0.24), 0.66); for (let i = 0; i < 40; i++) { const x = a + 0.7 + i * 0.535, y = (c + d) / 2 + (i % 2 ? 0.3 : -0.35) - s * -0.15; k.skin(i % 3 ? "dull #4d6f3b" : "dull #6b8a4a", [[rect(x, y, 0.5, 0.5, i * 27), 0.6], [rect(x, y, 0.62, 0.62, i * 27 + 20), 0.9], [rect(x, y, 0.2, 0.2, i * 27), 1.14]]); } }
  roof(...f([WEST + 0.4, 7.4, -P + 0.4, -B]), 4.86, 3); for (let i = 0; i < 13; i++) { const x = -43.5 + i * 3.8, y = s * (S + 1.7); if (abs(x + 19) > 26) continue; k.box("metal #5b5a55", x, y, 0.36, 0.26, 4.9, 5.12); k.box("lamp #ffe9bd", x, y - s * 0.02, 0.26, 0.16, 5.12, 5.16); }
});
// The western front, with its door set back behind a porch on four columns.
{
  const wall = (v0, v1, top, u = WEST) => { const w = k.wall(WALL, [u, v0], [u, v1], LOW, top); return w; };
  for (const s of [-1, 1]) { const w = s > 0 ? wall(P, 3.4, 5.75) : wall(-3.4, -P, 5.75); for (const v of [14.6, 9.2]) slot(w, along(w, [WEST, s * v]), 1.2, 4.0, { wide: 0.42, frame: 0.66, deep: 0.3, glass: [1.2, 3.8], bars: [1.9] }); w.done(); w.block(TRIM, 0, w.long, LOW, 0.55, 0.1); w.course(TRIM, 0, w.long, [[0, 5], [0.09, 5.05], [0.09, 5.17], [0, 5.23]]); w.block(TRIM, 0, w.long, 5.75, 5.87, 0.08, { back: -0.45 }); inner(w, 5.75); }
  for (const s of [-1, 1]) mass(s < 0 ? [WEST - 0.35, END + 0.2, -8.3, -2.7] : [WEST - 0.35, END + 0.2, 2.7, 8.3], 4, 5.95, { end: "coping" });
  const w = k.wall(WALL, [WEST + 1.6, 3.4], [WEST + 1.6, -3.4], LOW, 5.1), c = 3.4; w.window(c, 0.05, 3.05, 2.1, { deep: 0.3, glass: "glass #6b5b3d", frame: "metal #5a4632", jamb: TRIM, bars: 2, rows: 1, bar: 0.1 }); w.window(c, 3.12, 3.62, 2.1, { deep: 0.3, glass: SHADE, frame: "metal #5a4632", jamb: TRIM, bars: 1 }); for (const s of [-1, 1]) { slot(w, c + s * 2.15, 0.95, 3.7, { wide: 0.42, frame: 0.7, deep: 0.3, glass: [0.95, 3.5] }); w.block(GOLD, c + s * 0.12 - 0.025, c + s * 0.12 + 0.025, 0.85, 1.55, -0.15, { back: -0.3 }); } w.done(); for (const s of [-1, 1]) { const q = [[WEST, s * 3.4, LOW], [WEST + 1.6, s * 3.4, LOW], [WEST + 1.6, s * 3.4, 5.1], [WEST, s * 3.4, 5.1]]; k.quad(WALL, ...(s < 0 ? q.reverse() : q)); }
}
/** A porch roof: an outline of stone with a deep edge, a pale ceiling with small lamps, and square columns on blocks. */
function porch(rings, columns, { z0 = 3.42, z1 = 4.12, outline } = {}) {
  for (const [a, b, c, d] of rings) { k.quad(ROOF, [a, c, z1 - 0.1], [b, c, z1 - 0.1], [b, d, z1 - 0.1], [a, d, z1 - 0.1]); k.quad("stone #e6e1d6", [a, d, z0], [b, d, z0], [b, c, z0], [a, c, z0]); for (let x = a + 1.1; x < b; x += 2.3) for (let y = c + 1.1; y < d; y += 2.3) k.prism("lamp #fff0d0", rect(x, y, 0.2, 0.2), z0 - 0.03, z0 + 0.01, { base: true }); }
  k.molding(TRIM, outline, [[-0.32, z0], [0, z0], [0, z0 + 0.3], [0.05, z0 + 0.34], [0.05, z0 + 0.42], [0.16, z0 + 0.52], [0.16, z1 - 0.02], [0.1, z1 + 0.04], [-0.35, z1 + 0.04], [-0.35, z1 - 0.12]]);
  for (const [x, y] of columns) { const r = (w) => rect(x, y, w, w); k.skin(TRIM, [[r(0.86), LOW], [r(0.86), 0.42], [r(0.8), 0.48], [r(0.64), 0.54]], { cap: false }); k.skin(WALL, [[r(0.64), 0.5], [r(0.62), z0 - 0.3]], { cap: false }); k.skin(TRIM, [[r(0.62), z0 - 0.32], [r(0.68), z0 - 0.28], [r(0.68), z0 - 0.18], [r(0.76), z0 - 0.1], [r(0.76), z0 + 0.02]]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.box(BACK, x + dx * 0.318, y + dy * 0.318, dx ? 0.02 : 0.2, dy ? 0.02 : 0.2, 0.7, z0 - 0.5); }
}
porch([[-50.1, WEST + 0.1, -8.6, 8.6], [WEST, WEST + 1.6, -3.4, 3.4]], [[-49.5, -8], [-49.5, -2.9], [-49.5, 2.9], [-49.5, 8]], { outline: box(-50.1, WEST + 0.1, -8.6, 8.6) });

// ---- The eastern wings: a waiting room on each side of the court, and a porch around it ----

both((s, f, side) => {
  const R = [6.2, 14.3, -16.5, -7.7], top = 5.75, room = f(R), inner = side === "s" ? "n" : "s", outer = side, pane = (w, u, a, b, wide, n = 2) => { w.window(u, a, b, wide, { deep: 0.28, glass: GLASS, frame: FRAME, jamb: TRIM, bars: n, rows: 1, bar: 0.07, sill: a > 0.4 ? 0.12 : 0 }); };
  mass(room, LOW, top, { end: "coping", on: { [inner]: (w) => { const at = (u) => along(w, [u, 0]); w.window(at(9.2), 0.05, 2.75, 1.9, { deep: 0.3, glass: "glass #6b5b3d", frame: "metal #6a5236", jamb: TRIM, bars: 2, rows: 1, bar: 0.1 }); pane(w, at(12.2), 0.5, 2.9, 2.4, 3); }, e: (w) => { pane(w, along(w, [0, s * 14.2]), 0.5, 2.9, 2.6, 3); pane(w, along(w, [0, s * 10]), 0.5, 2.9, 2.6, 3); }, [outer]: (w) => { for (const u of [9, 11.6]) slot(w, along(w, [u, 0]), 1, 3.3, { wide: 0.44, frame: 0.66, deep: 0.28, glass: [1, 3.1] }); } } });
  roof(room[0] + 0.4, room[1] - 0.4, room[2] + 0.4, room[3] - 0.4, 5.0, 2.7);
  const L = [[14.2, 18.7, -23.6, -4.1], [7.5, 14.2, -7.8, -4.1], [11.6, 14.2, -23.6, -16.4]].map(f), out2 = [[11.6, -23.6], [18.7, -23.6], [18.7, -4.1], [7.5, -4.1], [7.5, -7.8], [14.2, -7.8], [14.2, -16.4], [11.6, -16.4]].map(([a, b]) => [a, -s * b]), ring = s < 0 ? out2 : out2.reverse();
  porch(L, [[12.2, -23], [18.1, -23], [18.1, -18.4], [18.1, -13.8], [18.1, -9.2], [18.1, -4.7], [13.6, -4.7], [9.4, -4.7], [12.2, -17.6]].map(([a, b]) => [a, -s * b]), { outline: ring });
});

// ---- Into place ----

{ const a = (1.3 * PI) / 180, c = cos(a), d = sin(a); for (const list of k.s.sets.values()) for (let i = 0; i < list.length; i += 3) { const [x, y] = [list[i], -list[i + 2]]; list[i] = x * c - y * d + 14.8; list[i + 2] = -(x * d + y * c); list[i + 1] += 0.2; } }
k.save(out);
