// The Draper Utah Temple: gray-white granite blocks that step up like stairs, each with a band of fine ribs, tall slits of art glass between stone fins, and a tower with a golden pole and angel.
// Its plan and the height of every step come from the public 2013 laser scan. Windows, fins, ribs and the entrance follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/draper-temple.mjs OUT.glb
import { kit, rect } from "./temple-kit.mjs";
import { DRAPER, floorOf } from "./wasatch-grounds.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, sin, max, round } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/draper-temple.mjs OUT.glb");
const k = kit(), WALL = "flood #dcdcd8", TRIM = "flood #e6e6e2", PALE = "flood #d2d2ce", SOFFIT = "stone #c9c9c4", ROOF = "stone #c3c1bb", GLASS = "glass #a5c3c6", BLUE = "glass #7fa3aa", BRONZE = "metal #85754b", GREEN = "paint #4f7873", LEAD = "metal #6d7a78", GOLD = "gold #e8b63e", LOW = -9;
// The hill rises from north to south: the paving at the south and east doors lies this much over the land under the middle.
const FLOOR = floorOf(...DRAPER) + 0.15;

// Bars get their faces the right way around, so they catch the light.
const bar = k.bar; k.bar = (m, a, b, w, h = w) => bar(m, a, b, -w, h);

// ---- Small parts ----

const strip = (w, m, u0, u1, z0, z1, o) => k.quad(m, w.p(u0, z0, o), w.p(u1, z0, o), w.p(u1, z1, o), w.p(u0, z1, o));
/** A flat frame, `t` wide, just inside a rectangle. */
const frame = (w, m, u0, u1, z0, z1, o, t) => { strip(w, m, u0, u1, z0, z0 + t, o); strip(w, m, u0, u1, z1 - t, z1, o); strip(w, m, u0, u0 + t, z0 + t, z1 - t, o); strip(w, m, u1 - t, u1, z0 + t, z1 - t, o); };
/** One tall pane of art glass, in rows: three lines down the middle, and under each row two squares inside squares. */
function pane(w, u, z0, z1, wide, o, { row = 1.75 } = {}) {
  const h = wide / 2, many = max(1, round((z1 - z0) / row)), high = (z1 - z0) / many; strip(w, GLASS, u - h, u + h, z0, z1, o);
  for (let i = 0; i < many; i++) {
    const a = z0 + i * high, b = a + high, band = a + min2(0.44, high * 0.28), third = wide / 6, l = o + 0.02;
    frame(w, BRONZE, u - h, u + h, a, b, l + 0.03, 0.05); strip(w, BRONZE, u - h, u + h, band - 0.02, band + 0.025, l + 0.02);
    for (const q of [-1, 0, 1]) strip(w, q ? BRONZE : LEAD, u + q * third - 0.016, u + q * third + 0.016, a, b, l + 0.01);
    for (const [q, m] of [[0.2, 1], [0.5, 0.55], [0.8, 1]]) { const z = band + (b - band) * q; strip(w, GREEN, u - third * (1 + m * 0.9), u + third * (1 + m * 0.9), z - 0.028, z + 0.028, l + 0.015); }
    strip(w, GREEN, u - third, u - 0.02, a + 0.05, band - 0.03, l + 0.005); strip(w, GREEN, u + 0.02, u + third, a + 0.05, band - 0.03, l + 0.005);
    for (const s of [-1, 1]) { const c = u + s * (h + third) / 2, e = (h - third) / 2 - 0.05, m = (a + 0.05 + band - 0.02) / 2, f = (band - a - 0.07) / 2; for (const t of [0.94, 0.55]) frame(w, LEAD, c - e * t, c + e * t, m - f * t, m + f * t, l + 0.01, 0.014); strip(w, BLUE, c - e * 0.24, c + e * 0.24, m - f * 0.24, m + f * 0.24, l + 0.01); }
  }
}
const min2 = (a, b) => (a < b ? a : b);
/** A stone fin that stands on edge between two windows. Its upper end is narrower, and a bead runs down its front. */
const fin = (w, u, z0, z1, front, back, half = 0.2) => { w.block(TRIM, u - half, u + half, z0, z1 - 0.62, front, { back }); w.block(TRIM, u - half * 0.74, u + half * 0.74, z1 - 0.62, z1, front - 0.05, { back }); w.block(PALE, u - 0.05, u + 0.05, z0, z1 - 0.75, front + 0.045, { back: front - 0.02 }); for (const s of [-1, 1]) w.block(PALE, u + s * half * 0.55 - 0.025, u + s * half * 0.55 + 0.025, z0, z1 - 0.95, front + 0.025, { back: front - 0.02 }); };
/** The curved stone over a window that leads the eye back to the glass. */
const cove = (w, u0, u1, z0, z1, front, back) => { for (let i = 0; i < 5; i++) { const f = (t) => [front + (back - front) * sin((t * PI) / 2), z1 - (z1 - z0) * (1 - cos((t * PI) / 2))], [a, b] = [f(i / 5), f((i + 1) / 5)]; k.quad(SOFFIT, w.p(u0, a[1], a[0]), w.p(u0, b[1], b[0]), w.p(u1, b[1], b[0]), w.p(u1, a[1], a[0])); } };
/**
 * Windows side by side in one deep opening. `many` is how many, `step` how far apart. The opening goes from z0 to z1, the glass ends `over` under its top.
 * `tall` lets the fins go on over the opening.
 */
function slits(w, u, many, z0, z1, { step = 1.62, half = 0.2, deep = 0.95, front = 0, tall = 0, over = 0.75, foot = 0.35, row, wide } = {}) {
  const W = many * step - 2 * half + (many > 1 ? 0.04 : 0), pane0 = wide ?? step - 2 * half - 0.22; w.window(u, z0, z1, W, { deep, glass: WALL, frame: WALL, jamb: WALL, bars: 1, bar: 0.02 });
  for (let i = 0; i < many; i++) { const c = u + (i - (many - 1) / 2) * step, a = c - step / 2 + (i ? half : half - 0.02), b = c + step / 2 - (i < many - 1 ? half : half - 0.02); pane(w, c, z0 + foot, z1 - over, pane0, -deep + 0.06, { row }); cove(w, a, b, z1 - over, z1, 0, -deep + 0.03); w.block(TRIM, a, b, z0, z0 + foot * 0.55, -deep + 0.3, { back: -deep }); w.block(PALE, a + 0.06, b - 0.06, z0 + foot * 0.55, z0 + foot, -deep + 0.2, { back: -deep }); for (const s of [-1, 1]) w.block(BRONZE, c + s * pane0 / 2 - 0.035, c + s * pane0 / 2 + 0.035, z0 + foot, z1 - over, -deep + 0.13, { back: -deep }); }
  for (let i = 1; i < many; i++) fin(w, u + (i - many / 2) * step, z0, z1 + tall, front + (tall ? 0.42 : 0), -deep, half);
}
/** The stepped upper edge of a block: a plain course, a band of fine ribs, and a coping. */
function crown(ring, top, roof, { h = 1.7, lip = true } = {}) {
  const z = top - h, r = (q, y) => [k.inset(ring, q), y], c = z + h * 0.3;
  k.skin(TRIM, [r(0, z - 0.16), r(0, z), r(0.14, z + 0.04)], { cap: false }); k.skin(WALL, [r(0.14, z + 0.04), r(0.14, c), r(0.26, c + 0.05), r(0.26, top - 0.2)], { cap: false });
  k.skin(TRIM, [r(0.26, top - 0.2), r(0.17, top - 0.17), r(0.17, top), r(0.72, top)], { cap: false }); k.skin(WALL, [r(0.72, top), r(0.72, roof)], { cap: false }); k.flat(ROOF, k.inset(ring, 0.7), roof); void lip;
  const s = k.inset(ring, 0.26), a = c + 0.1, b = top - 0.24; s.forEach((p, i) => { const q = s[(i + 1) % s.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.5) return; const w = k.wall(WALL, p, q, 0, 0.1), many = max(1, round(L / 0.21)); for (let j = 0; j < many; j++) { const u = ((j + 0.5) / many) * L, e = 0.058, o = 0.06, y = b - (j % 5 === 1 ? 0.07 : j % 5 === 3 ? 0.03 : 0); k.quad(TRIM, w.p(u - e, a, o), w.p(u + e, a, o), w.p(u + e * 0.8, y, o), w.p(u - e * 0.8, y, o)); k.quad(TRIM, w.p(u - e, a, 0), w.p(u - e, a, o), w.p(u - e * 0.8, y, o), w.p(u - e * 0.8, y, 0)); k.quad(TRIM, w.p(u + e, a, o), w.p(u + e, a, 0), w.p(u + e * 0.8, y, 0), w.p(u + e * 0.8, y, o)); k.quad(TRIM, w.p(u - e * 0.8, y, o), w.p(u + e * 0.8, y, o), w.p(u + e * 0.8, y, 0), w.p(u - e * 0.8, y, 0)); } });
}
/** A block with a stepped crown. `faces` holds what each side has: 0 south, 1 east, 2 north, 3 west. A side set to null isn't drawn. */
function block([x0, y0, x1, y1], low, top, roof, faces = {}, o = {}) {
  const ring = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z = top - (o.h ?? 1.7);
  for (let i = 0; i < 4; i++) { const f = faces[i], a = ring[i], b = ring[(i + 1) % 4]; if (f === null) continue; const w = k.wall(WALL, a, b, low, z); if (f?.middle) middle(a, b, low, z, f); else { f?.(w, w.long / 2); w.done(); } }
  crown(ring, top, roof, o);
}
/** A side whose middle lies a little deeper than the parts beside it. */
function middle(a, b, low, z, { middle: wide, deep = 0.55, sides, center }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]], at = (u, o = 0) => [a[0] + d[0] * u + n[0] * o, a[1] + d[1] * u + n[1] * o], u0 = (L - wide) / 2, u1 = (L + wide) / 2;
  for (const [p, q] of [[0, u0], [u1, L]]) { const w = k.wall(WALL, at(p), at(q), low, z); sides?.(w, p ? L / 2 - u1 : L / 2, p ? 1 : -1); w.done(); }
  const c = k.wall(WALL, at(u0, -deep), at(u1, -deep), low, z); center?.(c, wide / 2); c.done(); c.block(WALL, 0, wide, z - 0.02, z, deep - 0.02, { back: 0 });
  k.quad(WALL, c.p(0, low, deep), c.p(0, low, 0), c.p(0, z, 0), c.p(0, z, deep)); k.quad(WALL, c.p(wide, low, 0), c.p(wide, low, deep), c.p(wide, z, deep), c.p(wide, z, 0)); // Both turn toward the opening.
  for (const u of [0, wide]) c.block(PALE, u - 0.16, u + 0.16, z - 0.5, z - 0.02, deep + 0.03, { back: deep - 0.05 });
}

// ---- The steps, from the lowest to the highest ----

const DOOR = "metal #a78a4a", LIT = "lamp #ffcf86";
// The low block to the west has five windows in its middle.
block([-27, -13.7, -22, 13.7], LOW, 6.8, 5.6, { 0: (w) => void w, 1: null, 3: { middle: 7.66, deep: 0.5, center: (w, u) => slits(w, u, 5, -3.4, 3.6, { step: 1.6, tall: 0.95 }) } }, { h: 1.6 });
// The wide block from west to east. Its middle steps back, and small windows look out over the entrance.
for (const e of [-1, 1]) {
  const x = e * 22.5, inner = e * 21, at = (y0, y1) => (e > 0 ? [[x, y0], [x, y1]] : [[x, y1], [x, y0]]), z = 11.2;
  for (const s of [-1, 1]) { const [y0, y1] = s < 0 ? [-16.4, -5.4] : [5.4, 16.4], w = k.wall(WALL, ...at(y0, y1), LOW, z); if (e > 0) w.window(w.long / 2 + s * -2.6, 9.05, 10.45, 1.5, { deep: 0.6, glass: BLUE, frame: BRONZE, jamb: SOFFIT, bars: 3, bar: 0.05 }); w.done();
    const ret = k.wall(WALL, ...((s > 0) === (e > 0) ? [[inner, s * 5.4], [x, s * 5.4]] : [[x, s * 5.4], [inner, s * 5.4]]), LOW, z); ret.done();
    const side = k.wall(WALL, ...(s < 0 ? (e > 0 ? [[13, -16.4], [x, -16.4]] : [[x, -16.4], [-13, -16.4]]) : e > 0 ? [[x, 16.4], [13, 16.4]] : [[-13, 16.4], [x, 16.4]]), LOW, z); side.done(); }
  const c = k.wall(WALL, ...(e > 0 ? [[inner, -5.4], [inner, 5.4]] : [[inner, 5.4], [inner, -5.4]]), LOW, z); slits(c, 5.4, e > 0 ? 3 : 4, e > 0 ? 8.7 : 6.9, 10.3, { step: 1.75, deep: 0.8, tall: 0.75, over: e > 0 ? 0.35 : 0.75, foot: 0.12 }); c.done();
}
crown([[-22.5, -16.4], [22.5, -16.4], [22.5, -5.4], [21, -5.4], [21, 5.4], [22.5, 5.4], [22.5, 16.4], [-22.5, 16.4], [-22.5, 5.4], [-21, 5.4], [-21, -5.4], [-22.5, -5.4]], 12.9, 12.3);
k.flat(ROOF, rect(0, 0, 40, 32), 12.32);
// The two tall blocks that face south and north: seven slits in the middle, and three on each side.
for (const s of [-1, 1]) {
  const front = { middle: 11.02, deep: 0.55, sides: (w, u, side) => slits(w, u + side * 10.1, 3, 0.75, 11.5, { step: 1.36, half: 0.17, deep: 1.05, over: 0.8, foot: 0.45 }), center: (w, u) => slits(w, u, 7, 0.75, 11.4, { step: 1.62, half: 0.18, deep: 0.75, tall: 1.5, over: 0.8, foot: 0.45 }) };
  const [y0, y1] = s < 0 ? [-20.5, -5.1] : [5.1, 20.5]; block([-14.9, y0, 14.9, y1], LOW, 15.6, 14.3, { [s < 0 ? 0 : 2]: front });
  // A plinth with ribs under the windows.
  const w = s < 0 ? k.wall(WALL, [-14.9, -20.5], [14.9, -20.5], 0, 0.1) : k.wall(WALL, [14.9, 20.5], [-14.9, 20.5], 0, 0.1); w.block(TRIM, 0, 29.8, LOW, 0.3, 0.14); for (const [a, b] of [[0, 9], [20.8, 29.8]]) w.block(TRIM, a, b, 0.3, 0.62, 0.06); for (let u = 0.2; u < 29.7; u += 0.42) w.block(PALE, u, u + 0.16, -0.62, 0.02, 0.2, { back: 0.12 });
  // The next step up, with three small windows.
  const [a, b] = s < 0 ? [-11.3, -3.6] : [3.6, 11.3]; block([-11.3, a, 11.3, b], 12, 19.6, 17.8, { [s < 0 ? 0 : 2]: { middle: 4.52, deep: 0.4, center: (v, u) => slits(v, u, 3, 15.5, 17.3, { step: 1.6, half: 0.17, deep: 0.7, tall: 0.62, over: 0.6, foot: 0.05, wide: 0.95 }) } }, { h: 1.35 });
}
// The top step has three tall windows to the east and west, and three small ones to the north and south.
{ const tall = { middle: 4.54, deep: 0.45, center: (w, u) => slits(w, u, 3, 12.6, 22.1, { step: 1.62, half: 0.19, deep: 1, tall: 0.65, over: 0.95 }) }, low = { middle: 4.52, deep: 0.4, center: (w, u) => slits(w, u, 3, 19.4, 22.1, { step: 1.6, half: 0.17, deep: 0.8, tall: 0.7, over: 0.95, foot: 0.05, wide: 0.95 }) }; block([-6.9, -6.7, 6.9, 6.7], 12, 24.8, 23.7, { 0: low, 1: tall, 2: low, 3: tall }); }
// Lightning rods on the corners of every step.
for (const [x, y, z] of [[14.5, 20.1, 15.6], [22, 16, 12.9], [11, 11, 19.6], [6.5, 6.3, 24.8]]) for (const a of [-1, 1]) for (const b of [-1, 1]) k.bar("metal #d5d7d6", [a * x, b * y, z], [a * x, b * y, z + 0.45], 0.03);
// Machines on the roofs, kept low behind the edges.
for (const [x, y, z] of [[-18.5, -10, 12.32], [18, 10, 12.32], [8, 14, 14.3], [-9, -15, 14.3]]) { k.box("metal #c4c7c6", x, y, 1.5, 1.2, z, z + 0.5); k.lathe("metal #a9afb0", x + 1.8, y, [[0.12, z], [0.12, z + 0.5], [0.24, z + 0.55], [0.24, z + 0.65], [0.02, z + 0.75]], 10); }

// ---- The entrance to the east: a porch behind stone fins ----

{
  const x0 = 21, x1 = 32, y = 13.6, top = 8.7, z = top - 1.6, open = 6.35, half = 7.05, back = 27.4;
  const w = k.wall(WALL, [x1, -y], [x1, y], LOW, z), c = y, jamb = 0.55;
  // The front, with seven gaps between fins. The middle one is wide.
  const part = (u0, u1, a, b, m = WALL, o = 0) => k.quad(m, w.p(u0, a, o), w.p(u1, a, o), w.p(u1, b, o), w.p(u0, b, o));
  part(0, c - half, LOW, z); part(c + half, 2 * y, LOW, z); part(c - half, c + half, open + 0.75, z, WALL, -0.35); part(c - half, c + half, LOW, 0, WALL, 0); for (const s of [-1, 1]) { const u = c + s * half, q = s < 0 ? [[0, -0.9], [0, 0]] : [[0, 0], [0, -0.9]]; k.quad(WALL, w.p(u, 0, s < 0 ? 0 : -0.9), w.p(u, 0, s < 0 ? -0.9 : 0), w.p(u, z, s < 0 ? -0.9 : 0), w.p(u, z, s < 0 ? 0 : -0.9)); void q; }
  cove(w, c - half, c + half, open, open + 0.75, -0.35, -0.85); part(c - half, c + half, open - 0.12, open, TRIM, -0.85); w.block(WALL, c - half, c + half, z - 0.03, z, -0.02, { back: -0.4 });
  const fins = [2.35, 3.95, 5.5]; for (const s of [-1, 1]) for (const f of fins) fin(w, c + s * f, 0, open + 1.35, -0.02, -0.95, 0.22);
  // Its two ends are open as well.
  for (const s of [-1, 1]) {
    const v = s < 0 ? k.wall(WALL, [x0, -y], [x1, -y], LOW, z) : k.wall(WALL, [x1, y], [x0, y], LOW, z), U = (d) => (s < 0 ? v.long - d : d), g = (a, b, m, n) => { const [e, f] = [U(a), U(b)].sort((i, j) => i - j); k.quad(WALL, v.p(e, m), v.p(f, m), v.p(f, n), v.p(e, n)); };
    g(0, 0.9, LOW, z); g(3.9, v.long, LOW, z); g(0.9, 3.9, open, z); g(0.9, 3.9, LOW, 0); for (const d of [0.9, 3.9]) v.block(TRIM, U(d) - 0.16, U(d) + 0.16, 0, open + 0.35, 0.12, { back: -0.6 }); v.block(TRIM, U(2.4) - 1.6, U(2.4) + 1.6, open - 0.02, open + 0.35, 0.1, { back: -0.6 });
  }
  crown([[x0, -y], [x1, -y], [x1, y], [x0, y]], top, 7.7, { h: 1.6 });
  // Inside the porch: its floor, ceiling with lights, and the golden doors.
  k.flat("stone #cfcdc6", [[back, -y + 0.3], [x1 + 0.1, -y + 0.3], [x1 + 0.1, y - 0.3], [back, y - 0.3]], 0.03); k.flat("stone #d8d6cf", [[back, y - 0.3], [x1 - 0.86, y - 0.3], [x1 - 0.86, -y + 0.3], [back, -y + 0.3]], open - 0.1);
  // The inner sides of its walls.
  for (const s of [-1, 1]) { const v = s < 0 ? k.wall(WALL, [x1, y - 0.6], [back, y - 0.6], 0, open) : k.wall(WALL, [back, -y + 0.6], [x1, -y + 0.6], 0, open), g = (a, b, m, n) => { const [e, f] = (s < 0 ? [a, b] : [v.long - b, v.long - a]); k.quad(WALL, v.p(e, m), v.p(f, m), v.p(f, n), v.p(e, n)); }; g(0, 0.9, 0, open); g(3.9, v.long, 0, open); } for (const s of [-1, 1]) { const v = s < 0 ? k.wall(WALL, [x1 - 0.95, -y], [x1 - 0.95, -half], 0, open) : k.wall(WALL, [x1 - 0.95, half], [x1 - 0.95, y], 0, open); k.quad(WALL, v.p(v.long, 0), v.p(0, 0), v.p(0, open), v.p(v.long, open)); }
  const d = k.wall(WALL, [back, -y + 0.3], [back, y - 0.3], 0, open + 0.1), m = d.long / 2; for (const s of [-1, 1]) for (const q of [4.3, 6.2, 8.1, 10]) d.window(m + s * q, 0.7, 4.7, 1.1, { deep: 0.25, glass: BLUE, frame: BRONZE, jamb: TRIM, bars: 3, rows: 3, bar: 0.05 });
  d.window(m, 0, 5.1, 5.2, { deep: 0.5, glass: BLUE, frame: BRONZE, jamb: TRIM, bars: 1, bar: 0.1 }); d.done();
  for (let i = 0; i < 4; i++) { const u = m - 1.95 + i * 1.3; d.block(BRONZE, u - 0.62, u + 0.62, 0.02, 3.2, -0.38, { back: -0.48 }); strip(d, LIT, u - 0.42, u + 0.42, 0.5, 2.95, -0.37); frame(d, DOOR, u - 0.42, u + 0.42, 0.5, 2.95, -0.36, 0.05); for (const q of [-0.14, 0.14]) strip(d, DOOR, u + q - 0.02, u + q + 0.02, 0.5, 2.95, -0.36); for (const h of [1.1, 1.72, 2.34]) strip(d, DOOR, u - 0.42, u + 0.42, h - 0.02, h + 0.02, -0.355); d.block(GOLD, u + (i % 2 ? -0.5 : 0.5) - 0.03, u + (i % 2 ? -0.5 : 0.5) + 0.03, 1, 1.5, -0.26, { back: -0.38 }); }
  d.block(BRONZE, m - 2.6, m + 2.6, 3.2, 3.42, -0.3, { back: -0.48 }); for (let i = 0; i < 6; i++) { const u = m - 2.15 + i * 0.86; frame(d, LEAD, u - 0.4, u + 0.4, 3.5, 5, -0.44, 0.04); frame(d, LEAD, u - 0.22, u + 0.22, 3.85, 4.65, -0.44, 0.03); }
  for (const s of [-10.5, -7, -3.5, 0, 3.5, 7, 10.5]) k.lathe("lamp #fff0d2", (back + x1) / 2, s, [[0.24, open + 0.02], [0.24, open - 0.06], [0.02, open - 0.09]], 12);
  for (const s of [-1, 1]) { k.lathe("stone #bdbbb3", x1 - 1.7, s * 1.75, [[0.36, 0.03], [0.46, 0.55], [0.5, 0.62], [0.42, 0.62]], 14); k.lathe("paint #3f6a34", x1 - 1.7, s * 1.75, [[0.38, 0.6], [0.52, 1], [0.44, 1.4], [0.2, 1.75], [0.02, 1.85]], 9); }
}

// ---- The low entrance to the north, at the foot of the hill ----

{ const top = -0.35, g = -5.1, x = 6.9, y0 = 20.4, y1 = 24.6; const w = k.wall(WALL, [x, y1], [-x, y1], LOW, top - 0.9); w.window(x, g + 0.05, g + 2.95, 4.6, { deep: 1.5, glass: BLUE, frame: BRONZE, jamb: WALL, bars: 4, rows: 1, bar: 0.09 }); for (const s of [-1, 1]) w.window(x + s * 4.4, g + 0.9, g + 2.95, 1.7, { deep: 0.7, glass: BLUE, frame: BRONZE, jamb: WALL, bars: 3, rows: 2, bar: 0.06 }); w.done(); for (const s of [-1, 1]) fin(w, x + s * 2.6, g, g + 3.9, 0.3, -0.2, 0.24);
  for (const s of [-1, 1]) { const v = s < 0 ? k.wall(WALL, [-x, y1], [-x, y0], LOW, top - 0.9) : k.wall(WALL, [x, y0], [x, y1], LOW, top - 0.9); v.done(); } crown([[-x, y0], [x, y0], [x, y1], [-x, y1]], top, top - 0.5, { h: 0.95 });
  // Doors and windows beside it, in the foot of the tall block.
  const v = k.wall(WALL, [14.95, 20.55], [-14.95, 20.55], g, 0); for (const u of [2.2, 5, 24.9, 27.7]) { for (const [a, b, c, d] of [[-0.75, 0.75, g + 2.9, g + 3.15], [-0.85, -0.65, g, g + 3], [0.65, 0.85, g, g + 3]]) v.block(TRIM, u + a, u + b, c, d, 0.14); strip(v, u < 3 || u > 27 ? DOOR : BLUE, u - 0.66, u + 0.66, u < 3 || u > 27 ? g : g + 0.8, g + 2.9, 0.03); frame(v, BRONZE, u - 0.66, u + 0.66, u < 3 || u > 27 ? g : g + 0.8, g + 2.9, 0.04, 0.07); } }

// ---- The tower ----

{
  const A = 3.12, B = 2.42, C = 1.95, half = 0.98, sq = (h, z) => [rect(0, 0, h * 2, h * 2), z];
  // A core with one tall slit on each side, and L-shaped piers around its corners, in two heights.
  const ring = rect(0, 0, 1.7 * 2, 1.7 * 2);
  for (let i = 0; i < 4; i++) {
    const w = k.wall(WALL, ring[i], ring[(i + 1) % 4], 23, 37.2), u = w.long / 2; w.window(u, 23.8, 36.1, 1.36, { deep: 0.35, glass: WALL, frame: WALL, jamb: WALL, bars: 1, bar: 0.02 }); w.done(); pane(w, u, 24.6, 34.9, 1.22, -0.28, { row: 2.05 }); cove(w, u - 0.68, u + 0.68, 35, 36.1, 0.3, -0.3); w.block(TRIM, u - 0.68, u + 0.68, 23.6, 24.6, 0.1, { back: -0.3 });
    for (const s of [-1, 1]) w.block(BRONZE, u + s * 0.62 - 0.04, u + s * 0.62 + 0.04, 24.6, 34.95, -0.18, { back: -0.32 });
    // The stone over the slit.
    w.block(WALL, u - 0.72, u + 0.72, 36.1, 37.3, 0.32, { back: 0 });
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const box = (x0, x1, z0, z1, m = WALL) => { const xs = [a * x0, a * x1].sort((p, q) => p - q), ys = [b * x0, b * x1].sort((p, q) => p - q); return k.prism(m, [[xs[0], ys[0]], [xs[1], ys[0]], [xs[1], ys[1]], [xs[0], ys[1]]], z0, z1); };
    // Lower pier, its foot, and the taller one inside it.
    box(half + 0.12, A, 23.4, 34.3); box(half + 0.08, A - 0.05, 34.3, 34.5, TRIM); box(half, A + 0.16, 23.4, 26); box(0.72, B, 23.4, 37.85); box(0.74, B - 0.06, 37.85, 38.05, TRIM); box(0.72, B + 0.35, 23.4, 29.6);
  }
  k.skin(TRIM, [sq(B - 0.12, 37.2), sq(B - 0.12, 38.1), sq(B - 0.3, 38.2)]); crown(rect(0, 0, C * 2 + 0.3, C * 2 + 0.3), 39.15, 39.05, { h: 1.05 });
  // The slender top, a square with hollow corners, in two stages.
  const star = (r, z) => { const o = []; for (let q = 0; q < 4; q++) { const t = (q * PI) / 2, f = (x, y) => [r * (x * cos(t) - y * sin(t)), r * (x * sin(t) + y * cos(t))]; o.push(f(1, -0.42), f(1, 0.42)); for (let i = 1; i < 5; i++) { const h = (i / 5) * (PI / 2); o.push(f(1 - 0.36 * sin(h) * 0.9, 1 - 0.36 * 0.9 * (cos(h)) - 0.22 + 0.22 * (i / 5))); } } return [o, z]; };
  k.skin(WALL, [star(1.24, 39), star(1.24, 42.2), star(1.14, 42.3), star(1.14, 42.85), star(1.02, 42.95), star(1.02, 43.1)]);
  for (let i = 0; i < 4; i++) { const t = (i * PI) / 2, n = [cos(t), sin(t)], e = [-n[1], n[0]]; for (const s of [-0.2, 0.2]) k.bar(TRIM, [n[0] * 1.24 + e[0] * s, n[1] * 1.24 + e[1] * s, 39.1], [n[0] * 1.24 + e[0] * s, n[1] * 1.24 + e[1] * s, 42.2], 0.07, 0.07); }
  // The golden foot, the fluted pole, and the angel, who looks east.
  k.skin(GOLD, [star(0.74, 43.08), star(0.74, 43.5), star(0.5, 43.55), star(0.34, 43.75)]); const flute = (r, z) => [Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * PI, q = r * (i % 3 === 0 ? 1.12 : 0.94); return [q * cos(a), q * sin(a)]; }), z]; k.skin(GOLD, [flute(0.32, 43.5), flute(0.23, 46.5)]); k.lathe(GOLD, 0, 0, [[0.18, 46.4], [0.28, 46.5], [0.28, 46.6], [0.16, 46.7]], 16);
  k.angel(0, 0, 46.6, 3.95, 0, { gold: GOLD });
}
// The horn's faces point inward in the shared part, so turn them around.
{ const p = k.s.sets.get(GOLD), n = 288 * 9; for (let i = p.length - n; i < p.length; i += 9) for (let j = 0; j < 3; j++) [p[i + 3 + j], p[i + 6 + j]] = [p[i + 6 + j], p[i + 3 + j]]; }
void abs;
for (const p of k.s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += FLOOR;
k.save(out);
