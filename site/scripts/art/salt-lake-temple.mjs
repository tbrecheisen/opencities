// The Salt Lake Temple: granite walls with seven buttresses on each side, tall arched and oval windows, battlements, and six towers that step up to spires.
// Its plan and the height of every ledge, battlement and spire come from the public 2013 laser scan. Windows, carvings and the shape of the towers follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/salt-lake-temple.mjs OUT.glb
import { gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, max, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/salt-lake-temple.mjs OUT.glb");
const k = kit(), WALL = "flood #d3d2cc", TRIM = "flood #dfded8", DARK = "flood #bdbcb6", ROOF = "slate #83888a", GLASS = "glass #3f4d57", FRAME = "paint #ece9e0", OAK = "paint #6d4a2c", GOLD = "gold #e8b63e", IRON = "metal #4d6a5f", LOW = -4;

// The shared tool draws bars inside out, which gives them the wrong light.
{ const bar = k.bar; k.bar = (m, a, b, w, h = w) => bar(m, a, b, -w, h); }

// ---- Small carvings ----

/** A star with five points, standing out from a wall. `w` is the wall it is on. */
const star = (w, u, z, r, out, points = 5, m = TRIM) => { const c = (i, q) => { const a = PI / 2 + (i / (points * 2)) * 2 * PI; return w.p(u + q * cos(a), z + q * sin(a), i < 0 ? 0 : out); }; for (let i = 0; i < points * 2; i++) { const [a, b] = [i, i + 1].map((j) => { const e = PI / 2 + (j / (points * 2)) * 2 * PI, q = j % 2 ? r * 0.42 : r; return [u + q * cos(e), z + q * sin(e)]; }); k.tri(m, w.p(u, z, out + 0.06), w.p(...a, out), w.p(...b, out)); k.quad(m, w.p(...a, 0), w.p(...b, 0), w.p(...b, out), w.p(...a, out)); } void c; };
/** A disc on a wall, for the earth, moon and sun stones. */
const disc = (w, u, z, r, out, m = TRIM, n = 18) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => [u + r * cos((j / n) * 2 * PI), z + r * sin((j / n) * 2 * PI)]), [e, f] = [a, b].map(([x, y]) => [u + (x - u) * 0.7, z + (y - z) * 0.7]); k.quad(m, w.p(...a, 0), w.p(...b, 0), w.p(...b, out * 0.6), w.p(...a, out * 0.6)); k.quad(m, w.p(...a, out * 0.6), w.p(...b, out * 0.6), w.p(...f, out), w.p(...e, out)); k.tri(m, w.p(u, z, out * 1.08), w.p(...e, out), w.p(...f, out)); } };
/** The band of circles in squares under each tower's battlements. */
const circles = (w, u0, u1, z, high) => { const many = max(1, Math.round((u1 - u0) / (high * 1.5))), step = (u1 - u0) / many; w.block(TRIM, u0, u1, z - high * 0.62, z - high * 0.5, 0.1); w.block(TRIM, u0, u1, z + high * 0.5, z + high * 0.62, 0.1); for (let i = 0; i < many; i++) { const u = u0 + step * (i + 0.5); disc(w, u, z, high * 0.36, 0.09, TRIM, 12); if (i) w.block(TRIM, u - step / 2 - 0.05, u - step / 2 + 0.05, z - high * 0.5, z + high * 0.5, 0.09); } };
/** Little blocks under a ledge. */
const dentils = (w, u0, u1, z, high = 0.32) => { const many = Math.round((u1 - u0) / 0.46); for (let i = 0; i < many; i++) { const u = u0 + ((i + 0.5) / many) * (u1 - u0); w.block(TRIM, u - 0.12, u + 0.12, z - high, z, 0.16); } w.block(TRIM, u0, u1, z, z + 0.18, 0.24); };
const LEDGE = (z, o = 0.24) => [[0, z - 0.28], [o * 0.6, z - 0.1], [o, z], [o, z + 0.14], [o * 0.35, z + 0.34], [0, z + 0.38]];

// ---- The long hall between the towers ----

const X0 = -18.8, X1 = 18.2, Y = 14.05, TOP = 28.4;
for (const side of [-1, 1]) {
  const w = side < 0 ? k.wall(WALL, [X0, -Y], [X1, -Y], LOW, TOP) : k.wall(WALL, [X1, Y], [X0, Y], LOW, TOP), BAYS = 8, wide = w.long / BAYS;
  for (let i = 0; i < BAYS; i++) {
    const u = (i + 0.5) * wide, g = { arch: "round", glass: GLASS, frame: FRAME, hoodOf: TRIM, jamb: TRIM };
    // From the ground: a low window, a tall one under an arch, an oval, and the same two again above the ledge.
    w.window(u, 0.7, 1.7, 1.35, { ...g, deep: 0.5, bars: 2, rise: 0.5 });
    w.window(u, 4.1, 8.5, 1.55, { ...g, deep: 0.85, steps: 2, bars: 2, rows: 4, hood: 0.18, hoodWide: 0.26, sill: 0.22 });
    w.rose(u, 11.9, 0.78, { glass: GLASS, frame: TRIM, deep: 0.55, spokes: 4, hood: 0.16 });
    w.window(u, 15.4, 20.2, 1.55, { ...g, deep: 0.85, steps: 2, bars: 2, rows: 4, hood: 0.18, hoodWide: 0.26, sill: 0.22 });
    w.rose(u, 23.5, 0.78, { glass: GLASS, frame: TRIM, deep: 0.55, spokes: 4, hood: 0.16 });
    // Keystones.
    for (const z of [9.45, 21.15]) w.block(TRIM, u - 0.17, u + 0.17, z - 0.1, z + 0.55, 0.28);
    const [a, b] = [i * wide + (i ? 0.62 : 0), (i + 1) * wide - (i < BAYS - 1 ? 0.62 : 0)];
    for (const z of [3.1, 13.9, 26.2]) w.course(TRIM, a, b, LEDGE(z, z > 20 ? 0.3 : 0.2));
    circles(w, a, b, 25.35, 0.62);
    for (const s of [-0.75, 0, 0.75]) star(w, u + s * 1.5, 27.35, 0.3, 0.1);
  }
  w.done();
  // Buttresses, each with the earth, the moon, the sun and a star, and a small battlement of its own on top.
  for (let i = 1; i < BAYS; i++) {
    const u = i * wide, h = 0.62;
    w.block(TRIM, u - h - 0.12, u + h + 0.12, LOW, 2.6, 0.95); w.course(TRIM, u - h - 0.12, u + h + 0.12, [[0.95, 2.6], [0.72, 3.1], [0, 3.1]]);
    w.block(WALL, u - h, u + h, 2.6, 28.9, 0.7);
    for (const z of [13.9, 26.2]) w.block(TRIM, u - h - 0.1, u + h + 0.1, z - 0.18, z + 0.18, 0.84);
    const at = { ...w, p: (a, z, o = 0) => w.p(a, z, o + 0.7) };
    disc(at, u, 3.9, 0.52, 0.22); disc(at, u, 16, 0.5, 0.16); disc(at, u, 22.6, 0.42, 0.24); for (let r = 0; r < 16; r++) { const a = (r / 16) * 2 * PI, q = (v) => at.p(u + v * cos(a), 22.6 + v * sin(a), 0.08); k.bar(TRIM, q(0.42), q(0.62), 0.1, 0.12); }
    star(at, u, 25, 0.32, 0.1);
    w.block(TRIM, u - h - 0.16, u + h + 0.16, 28.9, 29.35, 0.9, { back: -0.7 }); w.block(WALL, u - h - 0.08, u + h + 0.08, 29.35, 30.3, 0.82, { back: -0.62 });
    for (const s of [-1, 0, 1]) w.block(TRIM, u + s * 0.52 - 0.18, u + s * 0.52 + 0.18, 30.3, 31, 0.86, { back: 0.4 }); for (const s of [-1, 1]) w.block(TRIM, u + s * 0.52 - 0.18, u + s * 0.52 + 0.18, 30.3, 31, -0.2, { back: -0.66 });
  }
  // The parapet between them.
  for (let i = 0; i < BAYS; i++) { const a = i * wide + (i ? 0.7 : 0), b = (i + 1) * wide - (i < BAYS - 1 ? 0.7 : 0), many = 3, step = (b - a) / many; w.block(WALL, a, b, TOP - 0.02, 28.9, 0.12, { back: -0.55 }); for (let j = 0; j < many; j++) { const c = a + (j + 0.5) * step; w.block(WALL, c - 0.42, c + 0.42, 28.9, 29.75, 0.12, { back: -0.5 }); w.block(TRIM, c - 0.48, c + 0.48, 29.75, 29.9, 0.2, { back: -0.58 }); } }
}
// The metal roof rises gently to a flat ridge, as the scan has it.
{ const R = [[-13.5, 27.3], [-9, 28.1], [-4.5, 29.4], [-1.6, 31.3], [1.6, 31.3], [4.5, 29.4], [9, 28.1], [13.5, 27.3]], x0 = -24, x1 = 24; for (let i = 0; i + 1 < R.length; i++) { const [[a, z], [b, y]] = [R[i], R[i + 1]]; k.quad(ROOF, [x0, a, z], [x1, a, z], [x1, b, y], [x0, b, y]); } for (let x = -18; x <= 18; x += 1.2) for (let i = 0; i + 1 < R.length; i++) k.bar("slate #767b7d", [x, R[i][0], R[i][1] + 0.05], [x, R[i + 1][0], R[i + 1][1] + 0.05], 0.07, 0.1); }

// ---- The recessed ends between the towers, with the great oak doors ----

for (const e of [-1, 1]) for (const s of [-1, 1]) {
  const x = e * 24, [y0, y1] = [s * 4.6, s * 9.4], pts = e * s > 0 ? [[x, y0], [x, y1]] : [[x, y1], [x, y0]], [a, b] = e > 0 ? pts : [...pts], w = k.wall(WALL, ...(e > 0 === (b[1] > a[1]) ? [a, b] : [b, a]), LOW, TOP), u = w.long / 2, g = { arch: "round", glass: GLASS, frame: FRAME, jamb: TRIM, hoodOf: TRIM };
  // Doors with carved panels, under an arch that steps in three times.
  w.window(u, 0.9, 4.6, 2.5, { ...g, glass: OAK, frame: OAK, deep: 1.1, steps: 3, bars: 2, rows: 4, hood: 0.24, hoodWide: 0.34, bar: 0.13 });
  for (const q of [-0.35, 0.35]) k.lathe(GOLD, ...w.p(u + q * 0.5, 0, -0.98).slice(0, 2), [[0.02, 2.55], [0.09, 2.62], [0.09, 2.72], [0.02, 2.78]], 8);
  w.window(u, 10.2, 14.4, 1.6, { ...g, deep: 0.7, steps: 2, rows: 4, hood: 0.18, hoodWide: 0.24, sill: 0.2 }); w.window(u, 18.6, 22.6, 1.6, { ...g, deep: 0.7, steps: 2, rows: 4, hood: 0.18, hoodWide: 0.24, sill: 0.2 });
  for (const z of [8.6, 16.6, 26.2]) w.course(TRIM, 0, w.long, LEDGE(z)); circles(w, 0.2, w.long - 0.2, 25.3, 0.62); w.done();
  w.crenels(WALL, TOP, 1.5, { wide: 0.9, gap: 0.7, cap: TRIM });
  k.steps(TRIM, x, (y0 + y1) / 2, 4, 6, e > 0 ? 0 : 180, { rise: 0.16, run: 0.36, low: -0.06 });
}

// ---- The towers ----

/**
 * One tower. `half` is half the width of its shaft, `z` the height of its main battlement, and `face` the way its front looks: 1 is east.
 * Three stages step in: the shaft, and two smaller ones with pinnacles on their corners. An octagonal spire stands on the last.
 */
function tower(x, y, half, z, tip, { center = false, face = 1, angel = false } = {}) {
  const r = center ? 0.92 : 0.8, in0 = half - r * 0.62, ring = rect(x, y, in0 * 2, in0 * 2);
  for (const i of [0, 1, 2, 3]) {
    // Corners run counterclockwise from the southwest: the sides face south, east, north and west.
    const w = k.wall(WALL, ring[i], ring[(i + 1) % 4], LOW, z), u = w.long / 2, g = { arch: "round", glass: GLASS, frame: FRAME, jamb: TRIM, hoodOf: TRIM }, front = i === (face > 0 ? 1 : 3), inner = i === (face > 0 ? 3 : 1), pil = center ? 1.95 : 1.55, thick = center ? 0.62 : 0.52;
    const LEDGES = center ? [2.9, 9.6, 17.4, 25.4, z - 2.6] : [2.9, 9.3, 17, 25.2, z - 2.6];
    if (center && front) {
      // Two great windows, one above the other, with a carved eye and clasped hands, and the golden words in a niche on top.
      w.window(u, 4.2, 10.4, 2.5, { ...g, deep: 1, steps: 3, tracery: true, bar: 0.12, rows: 5, hood: 0.26, hoodWide: 0.34, sill: 0.28, parts: 14 });
      w.window(u, 14.9, 21.4, 2.5, { ...g, deep: 1, steps: 3, tracery: true, bar: 0.12, rows: 5, hood: 0.26, hoodWide: 0.34, sill: 0.28, parts: 14 });
      disc(w, u, 13.3, 0.55, 0.2); for (let q = 0; q < 20; q++) { const a = (q / 20) * 2 * PI, p = (v) => w.p(u + v * cos(a), 13.3 + v * sin(a), 0.08); k.bar(TRIM, p(0.58), p(0.95), 0.07, 0.1); }
      w.window(u, z - 13.6, z - 6.4, 2.15, { ...g, glass: "lamp #b98f45", frame: TRIM, deep: 0.35, bars: 1, hood: 0.16, hoodWide: 0.22, parts: 14 });
      // Lines of raised letters, too small to read from the street.
      for (let q = 0; q < 13; q++) { const h = z - 13.1 + q * 0.6, half2 = 0.62 + 0.2 * sin(q * 2.4) - (q > 11 ? 0.2 : 0); for (let c = -half2; c < half2; c += 0.2) w.block("lamp #ffe09a", u + c, u + c + 0.13, h, h + 0.32 + 0.06 * sin(c * 9 + q), -0.27, { back: -0.34 }); }
    } else if (!inner) {
      const wide = center ? 1.7 : 1.45;
      w.window(u, 0.7, 1.7, 1.3, { ...g, deep: 0.45, rise: 0.5 });
      for (const [a, b] of center ? [[4.2, 7.8], [11.4, 15], [19.2, 23], [27.6, 32.2]] : [[4.1, 7.4], [11, 14.6], [18.8, 22.6], [27, z - 8.4]]) { w.window(u, a, b, wide, { ...g, deep: 0.8, steps: 2, rows: 3, hood: 0.2, hoodWide: 0.26, sill: 0.2 }); w.block(TRIM, u - 0.2, u + 0.2, b + wide * 0.5 + 0.12, b + wide * 0.5 + 0.7, 0.32); w.block(TRIM, u - 0.34, u + 0.34, b + wide * 0.5 + 0.62, b + wide * 0.5 + 0.78, 0.38); }
    }
    w.done();
    // Flat pilasters beside the middle, up to their own little battlements with carved clouds.
    for (const s of [-1, 1]) { const c = u + s * pil; w.block(WALL, c - thick, c + thick, LOW, z + 0.4, 0.34); w.block(TRIM, c - thick - 0.1, c + thick + 0.1, LOW, 2.6, 0.5); for (const h of LEDGES) w.course(TRIM, c - thick - 0.06, c + thick + 0.06, LEDGE(h, 0.2).map(([o, q]) => [o + 0.34, q])); w.block(TRIM, c - thick - 0.14, c + thick + 0.14, z + 0.4, z + 0.75, 0.52, { back: -0.75 }); w.block(WALL, c - thick - 0.06, c + thick + 0.06, z + 0.75, z + 1.45, 0.44, { back: -0.66 }); for (const q of [-1, 0, 1]) w.block(TRIM, c + q * thick * 0.82 - 0.15, c + q * thick * 0.82 + 0.15, z + 1.45, z + 1.95, 0.48, { back: 0.12 }); for (const q of [-0.22, 0.02, 0.24]) k.bar(TRIM, w.p(c - thick * 0.6, z - 0.75 + q, 0.44), w.p(c + thick * 0.6, z - 0.7 + q * 1.2, 0.44), 0.16, 0.14); }
    for (const h of LEDGES) w.course(TRIM, r * 0.4, w.long - r * 0.4, LEDGE(h, 0.2));
    const a = u - pil + thick, b = u + pil - thick; circles(w, a, b, z - 3.4, 0.62); circles(w, r * 0.75, u - pil - thick, z - 3.4, 0.62); circles(w, u + pil + thick, w.long - r * 0.75, z - 3.4, 0.62);
    // The battlement, with stars in it.
    w.block(TRIM, a, b, z - 0.62, z - 0.46, 0.2); for (let q = 0; q < (center ? 4 : 3); q++) star(w, a + ((q + 0.5) / (center ? 4 : 3)) * (b - a), z - 1.15, 0.3, 0.1);
    const many = center ? 4 : 3, step = (b - a) / many; for (let q = 0; q < many; q++) { const c = a + (q + 0.5) * step; w.block(WALL, c - step * 0.3, c + step * 0.3, z, z + 0.75, 0.16, { back: -0.32 }); w.block(TRIM, c - step * 0.36, c + step * 0.36, z + 0.75, z + 0.9, 0.24, { back: -0.4 }); }
  }
  k.flat(ROOF, ring, z - 0.3);
  // Eight-sided turrets on the corners, from the ground to a small spire.
  for (const [a, b] of rect(x, y, (half - r) * 2, (half - r) * 2)) {
    const g = (q) => gon(a, b, q, 8), H = z + 0.3;
    k.skin(WALL, [[g(r * 1.14), LOW], [g(r * 1.14), 2.6], [g(r), 3.1], [g(r), H]]);
    for (const h of [9.4, 17.2, 25.3, z - 2.6]) k.molding(TRIM, g(r), LEDGE(h, 0.16));
    k.skin(TRIM, [[g(r), H], [g(r * 1.3), H + 0.34], [g(r * 1.3), H + 0.95]]); for (let i = 0; i < 8; i++) { const t = ((i + 0.5) / 8) * 2 * PI + PI / 8; k.box(TRIM, a + r * 1.12 * cos(t), b + r * 1.12 * sin(t), 0.3, 0.3, H + 0.95, H + 1.35, (t * 180) / PI); }
    k.skin(WALL, [[g(r * 0.98), H + 0.9], [g(r * 0.12), H + 3.7]]); k.lathe(TRIM, a, b, [[0.1, H + 3.55], [0.26, H + 3.8], [0.22, H + 4], [0.08, H + 4.12], [0.16, H + 4.28], [0.02, H + 4.65]], 8);
  }
  // Two stages above it. Each has a row of small blocks, a battlement, and pinnacles on square shafts.
  let foot = z - 0.3; const stages = center ? [[half * 0.72, z + 4.6], [half * 0.53, z + 9.1]] : [[half * 0.69, z + 4.1], [half * 0.5, z + 7.9]];
  for (const [n, [h, top]] of stages.entries()) {
    const q = h * 0.88, base = rect(x, y, q * 2, q * 2), p = center ? 0.5 : 0.42;
    k.prism(WALL, base, foot, top);
    for (const i of [0, 1, 2, 3]) { const w = k.wall(WALL, base[i], base[(i + 1) % 4], top, top + 0.02); w.done(); dentils(w, p, w.long - p, top - 1.25); w.course(TRIM, p, w.long - p, LEDGE(top - 0.3, 0.2)); const many = center ? 6 - n : 5 - n, step = (w.long - 2 * p) / many; for (let j = 0; j < many; j++) { const c = p + (j + 0.5) * step; w.block(WALL, c - step * 0.3, c + step * 0.3, top, top + 0.55, 0.14, { back: -0.26 }); w.block(TRIM, c - step * 0.37, c + step * 0.37, top + 0.55, top + 0.68, 0.2, { back: -0.32 }); } }
    for (const [a, b] of rect(x, y, (h - p * 0.7) * 2, (h - p * 0.7) * 2)) { k.box(WALL, a, b, p * 2, p * 2, foot - 0.1, top + 0.7); k.molding(TRIM, rect(a, b, p * 2, p * 2), LEDGE(top - 0.3, 0.12)); k.molding(TRIM, rect(a, b, p * 2, p * 2), [[0, top + 0.55], [0.14, top + 0.75], [0.14, top + 0.95], [0, top + 1]]); for (const [c, d] of rect(a, b, p * 1.7, p * 1.7)) k.box(TRIM, c, d, 0.26, 0.26, top + 0.95, top + 1.3); k.skin(WALL, [[rect(a, b, p * 1.6, p * 1.6), top + 0.95], [rect(a, b, p * 0.22, p * 0.22), top + 2.9]]); k.lathe(TRIM, a, b, [[0.07, top + 2.8], [0.19, top + 3], [0.16, top + 3.16], [0.06, top + 3.26], [0.12, top + 3.4], [0.02, top + 3.7]], 8); }
    foot = top - 0.05;
  }
  // The spire. Its corners are cut off, so it has four wide sides and four narrow ones.
  const w = stages[1][0] * 0.86, base = foot + 0.05, neck = angel ? tip - 5.5 : tip - 4.6, cut = (h) => { const e = h, c = h * 0.46; return [[x - c, y - e], [x + c, y - e], [x + e, y - c], [x + e, y + c], [x + c, y + e], [x - c, y + e], [x - e, y + c], [x - e, y - c]]; };
  k.skin(TRIM, [[cut(w * 1.1), base], [cut(w * 1.1), base + 0.35], [cut(w), base + 0.45]]); k.skin(WALL, [[cut(w), base + 0.4], [cut(0.24), neck]]);
  k.lathe(TRIM, x, y, [[0.25, neck - 0.1], [0.5, neck + 0.02], [0.5, neck + 0.2], [0.26, neck + 0.3]], 16); const R = angel ? 0.62 : 0.52; k.lathe(TRIM, x, y, Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + (i / 10) * PI; return [R * cos(a), neck + 0.25 + R + R * sin(a)]; }), 20);
  const up = neck + 0.25 + 2 * R;
  if (angel) k.angel(x, y, up - 0.83, 4.42, 0, { gold: GOLD, ball: false });
  else { k.lathe(IRON, x, y, [[0.12, up - 0.08], [0.12, up + 0.5], [0.26, up + 0.62], [0.12, up + 0.76], [0.09, up + 1.5], [0.2, up + 1.62], [0.07, up + 1.76], [0.05, tip - 0.5], [0.12, tip - 0.36], [0.01, tip]], 10); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, c = [cos(a), sin(a)]; k.bar(IRON, [x + c[0] * 0.1, y + c[1] * 0.1, up + 1], [x + c[0] * 0.36, y + c[1] * 0.36, up + 1.24], 0.05); k.bar(IRON, [x + c[0] * 0.36, y + c[1] * 0.36, up + 1.24], [x + c[0] * 0.24, y + c[1] * 0.24, up + 1.44], 0.05); } }
}
tower(23.7, 0, 5.35, 41, 67.4, { center: true, angel: true }); tower(-23.2, 0, 5.35, 39.4, 63.6, { center: true, face: -1 });
for (const s of [-1, 1]) { tower(23.6, s * 13.1, 4.6, 38, 57.2); tower(-23.1, s * 13.1, 4.6, 36.6, 55.2, { face: -1 }); }
void abs;
k.save(out);
