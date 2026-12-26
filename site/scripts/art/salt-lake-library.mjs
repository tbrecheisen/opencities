// The main library of Salt Lake City: a wedge of glass, a straight block of windows, and a curved wall of pale concrete that climbs like a ramp around a glass court, up to a garden on the roof.
// The plan is OpenStreetMap's and every height comes from the public 2013 laser scan. Openings, glazing, braces and the garden follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/salt-lake-library.mjs OUT.glb
import { gon, roll, smooth } from "./temple-kit.mjs";
import { slcKit } from "./slc-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, ceil, cos, floor, hypot, max, min, round, sin, sqrt } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/salt-lake-library.mjs OUT.glb");
const k = slcKit(), STONE = "stone #d5c7b1", WARM = "stone #cebfa8", REVEAL = "stone #bfae94", JOINT = "stone #a8987f", RAW = "concrete #b8b5ac", GLASS = "glass #4f7f8e", DEEP = "glass #2f4048", COURT = "glass #587d86", WHITE = "metal #e4e8e8", FRAME = "metal #3f4649", DARK = "metal #45484a", ZINC = "metal #a9afb2", BRACE = "paint #e8ebea", RAIL = "metal #8f979a", ROOF = "dull #b7b3a7", PAVE = "stone #cdc7ba", GREEN = "dull #63803f", LOW = -6;
const long = (l) => l.slice(1).reduce((t, p, i) => t + hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
/** A point at a share of a line's length. */
const along = (l) => { const at = [0]; for (let i = 1; i < l.length; i++) at.push(at[i - 1] + hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return (t) => { const v = max(0, min(1, t)) * at.at(-1); let i = 1; while (i < l.length - 1 && at[i] < v) i++; const f = (v - at[i - 1]) / (at[i] - at[i - 1] || 1); return [0, 1].map((q) => l[i - 1][q] + (l[i][q] - l[i - 1][q]) * f); }; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ---- The straight block on the west ----

const bx0 = -53.6, bx1 = -42.5, by0 = -13.3, by1 = 49.2, BT = 27.3, FL = 4.72;
{
  const w = k.wall(STONE, [bx0, by1], [bx0, by0], -4.2, BT), L = w.long, n = 17, p = (L - 1.7) / n, at = (i) => 0.85 + p * (i + 0.5), wide = 2.3;
  for (let i = 0; i < n; i++) {
    for (let r = 0; r < 5; r++) { const z = 0.55 + r * FL; w.window(at(i), z, z + 3.05, wide, { deep: 0.55, glass: DEEP, frame: FRAME, jamb: REVEAL, bars: 1, rows: 2, bar: 0.08, parts: 2 }); }
    w.window(at(i), 24.05, 26.1, wide, { deep: 0.7, glass: i < 3 || i > 12 ? "paint #cfdde6" : "metal #5d5b55", frame: DARK, jamb: REVEAL, bars: 1, bar: 0.05, parts: 2 }); k.slabOn(w, DARK, at(i) - wide / 2, at(i) + wide / 2, 23.75, 24.12, 0.02, -0.3); w.window(at(i), -3.1, -1.4, wide, { deep: 0.5, glass: DEEP, frame: FRAME, jamb: REVEAL, bars: 1, bar: 0.08, parts: 2 });
  }
  w.done(); k.paneOn(w, STONE, 0, L, LOW, -4.2); for (let r = 0; r < 6; r++) k.paneOn(w, JOINT, 0, L, 3.55 + r * FL + 0.45, 3.59 + r * FL + 0.45, 0.02);
  // Its two plain ends.
  const s = k.wall(STONE, [bx0, by0], [bx1, by0], LOW, BT), N = k.wall(STONE, [bx1, by1], [bx0, by1], LOW, BT); N.window(7.4, 20.1, 22.9, 1.7, { deep: 0.1, glass: DEEP, frame: FRAME, bars: 1, rows: 2, parts: 2 }); N.done(); k.slabOn(N, FRAME, 6.45, 8.35, 22.9, 23.15, 0.55); k.slabOn(N, FRAME, 6.45, 6.6, 19.9, 23, 0.5); k.slabOn(N, FRAME, 8.2, 8.35, 19.9, 23, 0.3); k.quad(DEEP, N.p(6.6, 20.1, 0.5), N.p(8.2, 20.1, 0.3), N.p(8.2, 22.9, 0.3), N.p(6.6, 22.9, 0.5)); s.window(7.8, 0, 2.3, 1.3, { deep: 0.15, glass: "paint #b9a98f", frame: REVEAL, bars: 1, parts: 2 }); s.done();
  for (const e of [s, N]) { for (let z = 2.6; z < BT; z += 2.36) k.paneOn(e, JOINT, 0, e.long, z, z + 0.035, 0.02); let j = 0; for (let z = 0.24; z < BT; z += 2.36) { for (const u of j++ % 2 ? [2.8, 5.6, 8.4] : [1.5, 4.2, 9.7]) if (!(e === N && z > 17 && z < 23.6 && u > 5.7 && u < 9)) k.paneOn(e, JOINT, u - 0.018, u + 0.018, z, min(BT, z + 2.36), 0.02); } }
  // The name by the north door: five leaning books, and the words.
  k.slabOn(N, DARK, 3.9, 5.7, 5.4, 7.6, 0.06); for (let i = 0; i < 4; i++) k.quad(STONE, N.p(4.12 + i * 0.4, 5.4, 0.08), N.p(4.3 + i * 0.4, 5.4, 0.08), N.p(4.26 + i * 0.4 + (i % 2) * 0.1, 7.1, 0.08), N.p(4.14 + i * 0.4 + (i % 2) * 0.1, 7.1, 0.08)); k.text(DARK, "THE CITY LIBRARY", 0.34, (x, y, o) => N.p(4.8 + x, 4.75 + y, o), { deep: 0.05, thick: 0.13 });
  // The east side over the garden, and the roof with its machines.
  const e = k.wall(STONE, [bx1, by0], [bx1, by1], 17, BT); for (let i = 0; i < n; i++) e.window(at(i), 21.6, 23.6, wide, { deep: 0.4, glass: DEEP, frame: FRAME, jamb: REVEAL, bars: 1, parts: 2 }); e.done(); k.paneOn(k.wall(STONE, [bx1, by1 - 3.4], [bx1, by1], LOW, 17), STONE, 0, 3.4, LOW, 17);
  const ring = [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]], q = k.inset(ring, 1.1); k.roof(STONE, ring, BT, { holes: [q] }); q.forEach((a, i) => { const b = q[(i + 1) % 4]; k.quad(REVEAL, [...b, 23.8], [...a, 23.8], [...a, BT], [...b, BT]); }); k.roof(ROOF, q, 23.8);
  for (const [x, y, wd, d, h] of [[-48, 21.4, 8.4, 16.4, 28.1], [-48, 8, 5, 7, 27.2], [-48.6, -5.2, 7, 7.4, 27.8], [-46, 39, 3, 5, 25]]) { k.box("metal #b6b6b0", x, y, wd, d, 23.8, h); for (let i = 1; i < 5; i++) k.box("metal #8d8f8c", x, y, wd + 0.06, d + 0.06, 24 + ((h - 24) * i) / 5, 24.12 + ((h - 24) * i) / 5); }
}

// ---- The glass wedge ----

const SOUTH = smooth([[-42.5, -13], [-38, -12.9], [-30.9, -11.1], [-24.1, -8.8], [-17.8, -6], [-12.5, -3.4], [-7.7, -0.8], [-2.6, 2.3], [3, 5.9], [8.2, 10.1], [13.2, 14.7], [18.2, 19.6], [22.5, 24.2], [24.8, 26.2]], 1), R = 20.2, onS = along(SOUTH), nS = round(long(SOUTH) / 1.55);
{
  const P = (i, z, o = 0) => { const a = onS(max(0, i - 0.2) / nS), b = onS(min(nS, i + 0.2) / nS), l = hypot(b[0] - a[0], b[1] - a[1]), c = onS(i / nS); return [c[0] + ((b[1] - a[1]) / l) * o, c[1] - ((b[0] - a[0]) / l) * o, z]; }, H = 18.9;
  // A skin of glass: thin upright bars, white rails, and the edges of the floors showing through.
  for (let i = 0; i < nS; i++) {
    const strip = (m, z0, z1, o0, o1 = o0) => k.quad(m, P(i, z0, o0), P(i + 1, z0, o0), P(i + 1, z1, o1), P(i, z1, o1)), rail = (m, z, h, o) => { strip(m, z, z + h, o); k.quad(m, P(i, z + h, o), P(i + 1, z + h, o), P(i + 1, z + h, 0), P(i, z + h, 0)); k.quad(m, P(i, z, 0), P(i + 1, z, 0), P(i + 1, z, o), P(i, z, o)); };
    strip(RAW, LOW, 0.35, 0.05); for (let r = 0; r < 8; r++) strip(r % 2 ? "glass #6293a0" : GLASS, 0.35 + (r * (H - 0.35)) / 8, 0.35 + ((r + 1) * (H - 0.35)) / 8, 0); for (let r = 0; r <= 8; r++) rail(WHITE, 0.3 + (r * (H - 0.4)) / 8, 0.1, 0.16);
    for (const z of [4.35, 9.05, 13.75]) strip("glass #a9c0c0", z, z + 0.5, 0.012);
    // The white edge of the roof leans out a little.
    k.quad(WHITE, P(i, H, 0.05), P(i + 1, H, 0.05), P(i + 1, H + 0.25, 0.5), P(i, H + 0.25, 0.5)); k.quad(WHITE, P(i, H + 0.25, 0.5), P(i + 1, H + 0.25, 0.5), P(i + 1, R + 0.25, 0.3), P(i, R + 0.25, 0.3)); k.quad(WHITE, P(i, R + 0.25, 0.3), P(i + 1, R + 0.25, 0.3), P(i + 1, R + 0.25, -0.5), P(i, R + 0.25, -0.5)); k.quad(WHITE, P(i + 1, R, -0.5), P(i, R, -0.5), P(i, R + 0.25, -0.5), P(i + 1, R + 0.25, -0.5));
  }
  for (let i = 0; i <= nS; i++) k.bar(FRAME, P(i, 0.3, 0.03), P(i, H, 0.03), 0.07, 0.1);
  for (let i = 1; i < nS; i++) { k.bar(RAIL, P(i, R + 0.2, -0.9), P(i, R + 1.25, -0.9), 0.05); for (const h of [0.7, 1.25]) k.bar(RAIL, P(i, R + h, -0.9), P(i + 1, R + h, -0.9), 0.05); }
}
const TIP = [24.8, 26.2], NE = [23.6, 25.2], NW = [-25.8, 52.6], N1 = [-30.9, 55.4], N2 = [-40.4, 60.4], N3 = [-40.1, 46], wedge = [...SOUTH, NW, N1, N2, N3, [bx1, 46]];
k.roof(PAVE, wedge, R);
// The north end of the wedge: floors of raw concrete with glass set back between them.
for (const [a, b] of [[N1, N2], [N2, N3]]) {
  const w = k.wall(RAW, a, b, 0, R), L = w.long; k.paneOn(w, RAW, 0, L, LOW, 0); for (let r = 0; r < 4; r++) { const z = r * 5.02; k.paneOn(w, DEEP, 0, L, z, z + 3.75, -0.75); k.quad(RAW, w.p(0, z, 0), w.p(L, z, 0), w.p(L, z, -0.75), w.p(0, z, -0.75)); for (const u of [0, L - 0.06]) k.slabOn(w, COURT, u, u + 0.06, z, z + 3.75, 0, -0.75, "tb"); k.slabOn(w, RAW, 0, L, z + 3.75, z + 5.02 + (r === 3 ? 0.35 : 0), 0.12, -0.75); const n = round(L / 1.6); for (let i = 0; i <= n; i++) k.slabOn(w, FRAME, max(0, (L * i) / n - 0.05), min(L, (L * i) / n + 0.05), z, z + 3.75, -0.65, -0.75, "tb"); k.bar(RAIL, w.p(0, z + 0.95, -0.55), w.p(L, z + 0.95, -0.55), 0.05); }
  const n = round(L / 1.7); for (let i = 0; i <= n; i++) k.bar(RAIL, w.p((L * i) / n, R + 0.3, -0.2), w.p((L * i) / n, R + 1.4, -0.2), 0.05); for (const h of [0.8, 1.4]) k.bar(RAIL, w.p(0, R + h, -0.2), w.p(L, R + h, -0.2), 0.05);
}
k.paneOn(k.wall(RAW, N3, [bx1, 46], 0, 1), RAW, 0, 2.4, LOW, R);
for (const [a, b] of [[TIP, NE], [NE, NW], [NW, N1]]) k.slabOn(k.wall(RAW, a, b, 0, R), RAW, 0, hypot(a[0] - b[0], a[1] - b[1]), 12, R + 0.3, 0.05, -0.4, "B");
{
  // The upper floor stands back from the glass, with its long side along the same slant, and more garden on top.
  const up = [[-41.8, 14.2], [-38, 14.4], [-24, 24], [-10, 32.4], [0.5, 34.4], [2.5, 36.6], [-25.8, 52.2], [-38, 45.5], [-41.8, 45.5]]; k.solid("glass #56747c", up, R, 23.6, { top: PAVE }); up.forEach((a, i) => { const b = up[(i + 1) % up.length]; if (i > 7) return; const w = k.wall(WHITE, a, b, R, 24); k.slabOn(w, WHITE, 0, w.long, 23.4, 24.05, 0.35, -0.3, "B"); const n = max(1, round(w.long / 1.6)); for (let j = 0; j <= n; j++) { k.slabOn(w, FRAME, max(0, (w.long * j) / n - 0.05), min(w.long, (w.long * j) / n + 0.05), R, 23.4, 0.08, 0, "tb"); k.bar(RAIL, w.p((w.long * j) / n, 24, 0.1), w.p((w.long * j) / n, 25.1, 0.1), 0.05); } k.bar(RAIL, w.p(0, 25.1, 0.1), w.p(w.long, 25.1, 0.1), 0.05); });
  // A tall block with stairs and lifts at the edge of the court.
  const lift = [[-13, 45.5], [-2.9, 39.9], [-0.7, 44], [-10.7, 49.6]]; k.solid("glass #6d8d92", lift, R - 3, 27.4, { top: WHITE }); lift.forEach((a, i) => { const w = k.wall(WHITE, a, lift[(i + 1) % 4], R, 28); k.slabOn(w, WHITE, 0, w.long, 27.1, 27.75, 0.4, -0.2, "B"); const n = round(w.long / 1.5); for (let j = 0; j <= n; j++) k.slabOn(w, FRAME, max(0, (w.long * j) / n - 0.05), min(w.long, (w.long * j) / n + 0.05), R - 2, 27.1, 0.08, 0, "tb"); for (const z of [22.4, 24.7]) k.slabOn(w, WHITE, 0, w.long, z, z + 0.12, 0.1, 0, "lr"); });
  // Beds of grasses in long slanting strips, low walls, and rows of small trees.
  const dir = [0.82, 0.57], nor = [-0.57, 0.82], spot = (o, u, v) => [o[0] + dir[0] * u + nor[0] * v, o[1] + dir[1] * u + nor[1] * v], tuft = (x, y, z, i) => k.skin(["paint #6f8a45", "paint #8b9a52", "paint #57773b", "paint #a59a5c", "paint #8f6a86"][i % 5], [[gon(x, y, 0.34, 5, i * 31), z], [gon(x, y, 0.5, 5, i * 31), z + 0.4], [gon(x, y, 0.08, 5, i * 31), z + 0.75]]);
  let c = 0; const bed = (o, u0, u1, v0, v1, z, high) => { const r = [spot(o, u0, v0), spot(o, u1, v0), spot(o, u1, v1), spot(o, u0, v1)]; k.solid(RAW, r, z, z + high, { top: GREEN }); for (let u = u0 + 0.6; u < u1 - 0.3; u += 1.05) for (let v = v0 + 0.55; v < v1 - 0.3; v += 1) { c++; const q = spot(o, u + 0.4 * (roll(c) - 0.5), v + 0.4 * (roll(c * 3) - 0.5)); tuft(...q, z + high - 0.05, floor(roll(c * 7) * 5)); } };
  const tree = (x, y, z, h, i) => { k.lathe("paint #6a5a4a", x, y, [[0.13, z], [0.08, z + h * 0.5]], 6); for (const [dx, dy, r, u] of [[0, 0, 1.7, 0.66], [0.8, 0.4, 1.15, 0.5], [-0.7, 0.5, 1.2, 0.56], [0.1, -0.8, 1.1, 0.48]]) k.lathe(["paint #5f8042", "paint #6d8b49", "paint #54763d"][abs(i) % 3], x + dx, y + dy, [[r * 0.35, z + h * u - r * 0.8], [r * 0.9, z + h * u - r * 0.35], [r, z + h * u + r * 0.1], [r * 0.7, z + h * u + r * 0.65], [0.05, z + h * u + r]], 7); };
  const o = [-39, 0]; bed(o, 6, 52, -6.2, -3.4, R, 0.5); bed(o, 14, 45, -10.4, -7.8, R, 0.45); bed(o, 3, 46, -2.2, 0.2, R, 0.9); bed(o, 3, 38, 3, 5.6, R, 1.6); bed(o, 5, 30, 7.4, 9.4, R, 2); for (const [x, y, h] of [[-33, 4.5, 6], [-27, 8.6, 6.8], [-21.5, 11.8, 6], [-16, 15.3, 7.4], [-10, 29, 7]]) tree(x, y, R + 0.4, h, round(x)); const u = [-38, 19]; bed(u, 1, 24, -1, 1.2, 23.6, 0.7); bed([-37.6, 30], 1, 26, -1, 1.4, 23.6, 0.7); for (const [x, y, h] of [[-35.5, 21, 4.4], [-30.5, 25.5, 4.6], [-25, 28.5, 4.4], [-19, 31.5, 4.8], [-36, 34.5, 5], [-30, 37.5, 5.4], [-25, 41.5, 4.8]]) tree(x, y, 23.6, h, round(x));
}

// ---- The curved wall that climbs around the plaza ----

const OUT = smooth([[-34.9, 69.4], [-23.4, 68.1], [-12.4, 65.5], [-1.8, 61.7], [8.5, 57], [17.6, 51], [24.7, 45.1], [30.6, 39], [35.6, 33.7], [39.8, 27.7], [43.5, 20], [48.6, 7.6], [51.5, -4], [53.4, -15.8], [53.7, -25], [52.5, -36.7], [50.2, -47], [45.7, -58.8], [39.7, -69.8]], 1), INN = smooth([[-35.2, 64.2], [-30.2, 64], [-21.1, 62.3], [-14.5, 60.6], [-7.4, 57.9], [2.3, 53.3], [10.1, 48.1], [18.4, 41.4], [24.2, 35.3], [28.3, 29.8], [33, 23.8], [36.8, 17], [41.9, 5.9], [45.7, -6.9], [47.4, -20], [47.4, -29.8], [46.5, -39.8], [44.4, -49.2], [41.2, -58], [36.1, -67.5]], 1);
const onO = along(OUT), onI = along(INN), nearest = (on, x, y) => { let b = 0, d = 1e9; for (let i = 0; i <= 800; i++) { const q = on(i / 800), e = hypot(q[0] - x, q[1] - y); if (e < d) [b, d] = [i / 800, e]; } return b; };
/** The height of the top at a share of the way, from the scan: high in the north, low in the south. */
const TOPS = [[-34, 67, 27.3], [-20, 65.5, 26.6], [-1.8, 61, 25.2], [15, 52, 23.9], [25, 44.5, 22.6], [32, 36.5, 21.2], [39, 28, 19.4], [43.5, 19, 18.2], [47.5, 9, 17], [50.5, -1, 15.4], [52.4, -10, 14.1], [53.5, -20, 12.5], [53.3, -30, 11.2], [52, -40, 9.9], [49, -50, 8.6], [45, -60, 7.4], [39.7, -69.8, 6.6]].map(([x, y, z]) => [nearest(onO, x, y), z]);
const topAt = (t) => { let i = 1; while (i < TOPS.length - 1 && TOPS[i][0] < t) i++; const [a, b] = [TOPS[i - 1], TOPS[i]]; return a[1] + ((b[1] - a[1]) * (max(a[0], min(b[0], t)) - a[0])) / (b[0] - a[0]); };
const BAYS = 41, T = 0.8, LEAN = 0.085, shareOf = (x, y) => nearest(onI, x, y), DOOR = ceil(shareOf(28.3, 29.8) * BAYS);
/** A spot on one of the two walls: `t` along, `z` up, `o` toward the outside. Both walls lean in toward the plaza. */
const onWall = (side, t, z, o = 0) => { const p = (side > 0 ? onO : onI)(t), a = onO(t), b = onI(t), l = hypot(a[0] - b[0], a[1] - b[1]) || 1, n = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], q = o + max(-1, topAt(t) - z) * LEAN; return [p[0] + n[0] * q, p[1] + n[1] * q, z]; };
for (const side of [1, -1]) for (let i = 0; i < BAYS; i++) {
  // `t` runs clockwise from the north, so a wall seen from outside goes from right to left.
  const t0 = i / BAYS, t1 = (i + 1) / BAYS, Q = (f, z, o) => onWall(side, t0 + (t1 - t0) * f, z, o), H = (f) => topAt(t0 + (t1 - t0) * f) + (side < 0 ? 0.25 : 0), f0 = 0.115, f1 = 0.885, lim = min(H(f0), H(f1)) - (side < 0 ? 2.25 : 1.95), D = side > 0 ? -T : T;
  const quad = (m, a, b, c, d, flip) => k.quad(m, ...(flip ? [d, c, b, a] : [a, b, c, d])), skin = (a, b, z0, za, zb) => { quad(STONE, Q(b, z0, 0), Q(a, z0, 0), Q(a, za, 0), Q(b, zb, 0), side < 0); quad(STONE, Q(b, z0, D), Q(a, z0, D), Q(a, za, D), Q(b, zb, D), side > 0); };
  // The way through is two bays wide, without a pier in its middle.
  const portal = i === DOOR + 2 || i === DOOR + 3, P0 = i === DOOR + 3 ? 8.4 : LOW, P1 = i === DOOR + 2 ? 8.4 : LOW, gap = (r) => (portal && r === 0 ? [i === DOOR + 3 ? 0 : 0.115, i === DOOR + 2 ? 1 : 0.885] : [0.115, 0.885]); skin(0, f0, P0, H(0), H(f0)); skin(f1, 1, P1, H(f1), H(1)); let z = LOW;
  for (let r = 0; r < 6; r++) {
    const z0 = r ? r * FL + 0.25 : 0, z1 = min(r * FL + (portal && r === 0 ? 8.4 : 3.85), lim); if (portal && r === 1) continue; if (z1 - z0 < 0.75) break;
    if (z0 > z) skin(...gap(r), z, z0, z0); z = z1;
    const [g0, g1] = gap(r); if (g0) quad(REVEAL, Q(f0, z0, 0), Q(f0, z0, D), Q(f0, z1, D), Q(f0, z1, 0), side > 0); if (g1 < 1) quad(REVEAL, Q(f1, z0, D), Q(f1, z0, 0), Q(f1, z1, 0), Q(f1, z1, D), side > 0); quad(REVEAL, Q(g0, z0, D), Q(g0, z0, 0), Q(g1, z0, 0), Q(g1, z0, D), side > 0); quad(REVEAL, Q(g0, z1, 0), Q(g0, z1, D), Q(g1, z1, D), Q(g1, z1, 0), side > 0);
    // What fills the opening: glass on the library's side, gray panels or shop fronts at the foot, and only braces where it is open.
    const M = D * 0.55, both = (m, a, b, c, d, o = M) => { const q = (e) => [Q(a, c, o + e), Q(b, c, o + e), Q(b, d, o + e), Q(a, d, o + e)]; k.quad(m, ...q(-0.03)); k.quad(m, ...q(0.03).reverse()); }, grid = (cols, rows, m = FRAME) => { for (let c = 0; c <= cols; c++) k.bar(m, Q(f0 + ((f1 - f0) * c) / cols, z0, M), Q(f0 + ((f1 - f0) * c) / cols, z1, M), 0.09); for (let c = 0; c <= rows; c++) k.bar(m, Q(f0, z0 + ((z1 - z0) * c) / rows, M), Q(f1, z0 + ((z1 - z0) * c) / rows, M), 0.09); };
    if (i <= DOOR && side > 0) { if (r === 0) { both(i > 4 && i < 9 ? DEEP : DARK, f0, 0.62, z0, z1); both(DEEP, 0.62, f1, z0, z1); grid(3, 3); } else if (r === 4 && (i === 3 || i === 6)) both(DARK, f0, f1, z0, z1); else { both("glass #3f555c", f0, f1, z0, z1); grid(4, z1 - z0 > 2 ? 4 : 1); } }
    else if (portal && r === 0) continue; else if (i === DOOR + 1 && side < 0) { if (r < 3) both(DARK, f0, r ? 0.45 : f1, z0, z1); }
    else if (r === 0 && i > DOOR) { both(DEEP, f0, f1, z0, z1); grid(3, 1); if (side < 0) { both("metal #6f7a6a", f0, f1, z1 - 0.95, z1, M - 0.12); k.bar(ZINC, Q(0.02, z1 + 0.05, -0.1), Q(0.02, z1 - 0.35, -1.1), 0.2, 0.08); } }
    else if (i > DOOR && side < 0) { const a = Q(f1 - 0.03, z0, T), b = Q(f0 + 0.03, z1, T), m = mix(a, b, 0.45); k.bar(BRACE, a, m, 0.17); k.bar(BRACE, m, b, 0.17); k.bar(BRACE, m, Q(f1 - 0.03, min(z1, z0 + 3), T), 0.13); if (r === 1) { for (const h of [0.55, 1.05]) k.bar(RAIL, Q(f0, z0 + h, 0.3), Q(f1, z0 + h, 0.3), 0.05); for (let c = 0; c <= 14; c++) k.bar(RAIL, Q(f0 + ((f1 - f0) * c) / 14, z0, 0.3), Q(f0 + ((f1 - f0) * c) / 14, z0 + 1.05, 0.3), 0.03); } }
  }
  skin(f0, f1, z, H(f0), H(f1)); quad(WARM, Q(1, H(1), 0), Q(0, H(0), 0), Q(0, H(0), D), Q(1, H(1), D), side < 0); k.bar(JOINT, Q(0, H(0) - 0.05, side * 0.01), Q(0, max(0, lim + 0.15), side * 0.01), 0.04, 0.03);
}
// The stairs on top, between the two walls, with a floor under the open part and landings behind the glass.
const across = (t, z, s) => mix(onWall(-1, t, z, T * 0.9), onWall(1, t, z, -T * 0.9), s); {
  const n = 210, top = (t) => topAt(t) - 1.15; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, z = top((t0 + t1) / 2), y = top((i + 1.5) / n); k.quad(i % 12 < 2 ? PAVE : RAW, across(t0, z, 1), across(t0, z, 0), across(t1, z, 0), across(t1, z, 1)); if (i < n - 1) k.quad(RAW, across(t1, y, 1), across(t1, z, 1), across(t1, z, 0), across(t1, y, 0)); k.quad(REVEAL, across(t0, z - 0.7, 0), across(t0, z - 0.7, 1), across(t1, y - 0.7, 1), across(t1, y - 0.7, 0)); }
  for (let i = 0; i < 120; i++) for (const s of [0.36, 0.64]) { const a = i / 120, b = (i + 1) / 120; k.bar(RAIL, across(a, top(a) + 0.95, s), across(b, top(b) + 0.95, s), 0.05); if (!(i % 2)) k.bar(RAIL, across(a, top(a) - 0.1, s), across(a, top(a) + 0.95, s), 0.05); }
  for (let r = 1; r < 5; r++) for (let i = 0; i < BAYS; i++) { const a = i / BAYS, b = (i + 1) / BAYS, z = r * FL + 0.1; if (topAt(b) - 2.4 < z || (r > 1 && i > DOOR) || (r === 1 && (i === DOOR + 2 || i === DOOR + 3))) continue; k.quad(RAW, across(a, z, 1), across(a, z, 0), across(b, z, 0), across(b, z, 1)); k.quad(REVEAL, across(a, z - 0.45, 0), across(a, z - 0.45, 1), across(b, z - 0.45, 1), across(b, z - 0.45, 0)); }
  // The way through has side walls.
  for (const i of [DOOR + 2, DOOR + 4]) { const q = (e) => { const t = i / BAYS + e; return [across(t, 0, 0), across(t, 0, 1), across(t, FL + 0.1, 1), across(t, FL + 0.1, 0)]; }; k.quad(DARK, ...q(0.0004)); k.quad(DARK, ...q(-0.0004).reverse()); }
  // The high end in the north: landings, a dark frame, and white braces like branches. Seen from the west, the outer wall is on the left.
  const E = (s, z, o = 0) => { const p = across(0, z, 1 - s); return [p[0] - o, p[1] - o * 0.1, z]; }, H = topAt(0); for (const s of [1, -1]) { const q = [onWall(s, 0, LOW, 0), onWall(s, 0, LOW, s > 0 ? -T : T), onWall(s, 0, H, s > 0 ? -T : T), onWall(s, 0, H + (s < 0 ? 0.25 : 0), 0)]; k.quad(STONE, ...(s > 0 ? q : q.reverse())); }
  const plate = (m, z0, z1, o) => k.quad(m, E(0, z0, o), E(1, z0, o), E(1, z1, o), E(0, z1, o)), level = (m, z, up) => { const q = [E(0, z, 0.02), E(1, z, 0.02), E(1, z, -2.8), E(0, z, -2.8)]; k.quad(m, ...(up ? q : q.reverse())); };
  plate("metal #2f3233", LOW, H - 1.2, -2.8); plate(DARK, H - 2.9, H - 0.2, 0.02); level(DARK, H - 2.9, false); level(DARK, H - 0.2, true); for (let r = 1; r < 5; r++) { const z = r * FL; plate(DARK, z - 0.5, z + 0.3, 0); level(DARK, z + 0.3, true); level(DARK, z - 0.5, false); }
  for (let r = 0; r < 5; r++) { const z = r * FL + 0.3, y = min(H - 3, z + 3.85), m = E(0.45, z + 1.7, 0.05), S = "metal #595d5f"; k.bar(BRACE, E(0.02, z, 0.05), m, 0.2); k.bar(BRACE, m, E(0.98, z + 2.3, 0.05), 0.2); k.bar(BRACE, m, E(0.25, y, 0.05), 0.18); for (let j = 0; j < 9; j++) { const u = j / 9, v = (j + 1) / 9; k.bar(S, E(0.12 + u * 0.75, z + 2.3 * u + 0.1, -1.6), E(0.12 + v * 0.75, z + 2.3 * v + 0.1, -1.6), 0.12); k.bar(S, E(0.12 + u * 0.75, z + 2.3 * u + 1.05, -1), E(0.12 + v * 0.75, z + 2.3 * v + 1.05, -1), 0.05); k.bar(S, E(0.12 + u * 0.75, z + 2.3 * u + 0.1, -1), E(0.12 + u * 0.75, z + 2.3 * u + 1.05, -1), 0.035); } for (const h of [0.5, 1]) k.bar(S, E(0, z + h, -0.15), E(1, z + h, -0.15), 0.05); }
  // The low end in the south, where a last flight turns back to the plaza.
  const S = topAt(1); k.quad(STONE, onWall(-1, 1, LOW, 0), onWall(1, 1, LOW, 0), onWall(1, 1, S, 0), onWall(-1, 1, S, 0)); const a = [38.4, -66], b = [23.2, -56.6], g = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / g, (b[1] - a[1]) / g], nn = [-d[1], d[0]], at = (u, v, z) => [a[0] + d[0] * u + nn[0] * v, a[1] + d[1] * u + nn[1] * v, z], m = 34, put = (m, q, flip) => k.quad(m, ...(flip ? q.reverse() : q));
  for (let i = 0; i < m; i++) { const u0 = (g * i) / m, u1 = (g * (i + 1)) / m, z = 5.35 * (1 - i / m), y = 5.35 * (1 - (i + 1) / m); k.quad(RAW, at(u0, -2.1, z), at(u1, -2.1, z), at(u1, 2.1, z), at(u0, 2.1, z)); k.quad(RAW, at(u1, -2.1, y), at(u1, 2.1, y), at(u1, 2.1, z), at(u1, -2.1, z)); for (const v of [-1, 1]) { const w0 = v * 2.1, w1 = v * 2.5, e0 = z + 0.75, e1 = y + 0.75; put(STONE, [at(u0, w1, LOW), at(u1, w1, LOW), at(u1, w1, e1), at(u0, w1, e0)], v > 0); put(STONE, [at(u0, w0, z - 0.3), at(u1, w0, z - 0.3), at(u1, w0, e1), at(u0, w0, e0)], v < 0); put(WARM, [at(u0, w0, e0), at(u1, w0, e1), at(u1, w1, e1), at(u0, w1, e0)], v < 0); } }
  for (const v of [-1, 1]) put(STONE, [at(g, v * 2.1, LOW), at(g, v * 2.5, LOW), at(g, v * 2.5, 0.75), at(g, v * 2.1, 0.75)], v < 0); k.bar(RAIL, at(0, 0, 6.25), at(g, 0, 0.95), 0.06);
}

// ---- The glass court between them ----
{
  // Its roof falls from the curved wall to the wedge, in panes of glass on steel ribs.
  const t0 = shareOf(-30.4, 64), t1 = shareOf(28.3, 29.8), n = 44, edge = along([[-30.6, 57], N1, NW, NE, TIP]), hi = (f) => topAt(t0 + (t1 - t0) * f) - 1.9, lo = (f) => 17.2 + min(1, f / 0.3) * 3.3 - max(0, f - 0.85) * 5, P = (f, v, up = 0) => { const a = onWall(-1, t0 + (t1 - t0) * f, hi(f), 0.1), b = [...edge(f), lo(f)], q = mix(b, a, v); q[2] += up; return q; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) k.quad((i + j) % 5 ? COURT : "glass #6f959c", P(i / n, j / 4), P((i + 1) / n, j / 4), P((i + 1) / n, (j + 1) / 4), P(i / n, (j + 1) / 4)); for (let i = 0; i <= n; i++) k.bar(WHITE, P(i / n, 0, 0.05), P(i / n, 1, 0.05), i % 4 ? 0.08 : 0.2, i % 4 ? 0.08 : 0.26); for (let j = 0; j <= 4; j++) for (let i = 0; i < n; i += 2) k.bar(WHITE, P(i / n, j / 4, 0.05), P((i + 2) / n, j / 4, 0.05), 0.09);
  // The two glass ends with the doors. `za` and `zb` are the heights of their upper corners.
  const front = (a, b, za, zb) => { const w = k.wall(COURT, a, b, 0, 1), L = w.long, H = (u) => za + ((zb - za) * u) / L, n = max(3, round(L / 1.5)); k.quad("glass #4d6b74", w.p(0, LOW), w.p(L, LOW), w.p(L, H(L)), w.p(0, H(0))); for (let i = 0; i <= n; i++) { const u = (L * i) / n; k.bar(FRAME, w.p(u, 0, 0.06), w.p(u, H(u), 0.06), 0.1, 0.16); } for (let z = 2.9; z < max(za, zb); z += 1.45) { const c = ((z - za) * L) / (zb - za), u0 = zb > za && z > za ? c : 0, u1 = zb < za && z > zb ? c : L; if (u1 - u0 > 0.3) k.bar(FRAME, w.p(u0, z, 0.08), w.p(u1, z, 0.08), 0.12, 0.09); } k.bar(FRAME, w.p(0, H(0), 0.05), w.p(L, H(L), 0.05), 0.3); k.slabOn(w, "metal #4a3f3a", 0, L, 2.55, 2.95, 0.3); for (let i = 0; i < n; i++) k.slabOn(w, "metal #4a3f3a", (L * i) / n + 0.05, (L * i) / n + 0.2, 0, 2.55, 0.2); k.text(BRACE, "THE CITY LIBRARY", 0.42, (x, y, o) => w.p(L / 2 + x, 3.6 + y, 0.12 + o), { deep: 0.05, thick: 0.13, squeeze: min(1, L / 7.4) }); };
  const q0 = onWall(-1, t0, 0, 0).slice(0, 2), q1 = onWall(-1, t1, 0, 0).slice(0, 2); front(q0, [-30.8, 55.6], hi(0), lo(0)); front(TIP, q1, lo(1), hi(1));
}

// ---- The round metal hall, and the pool under the glass ----
{
  const cx = 36.5, cy = 50.7, r = 11.6, n = 60, top = (x, y) => 5 + 0.31 * abs((x - cx + (y - cy)) / Math.SQRT2), at = (i, q, z) => { const a = (i / n) * 2 * PI, x = cx + q * cos(a), y = cy + q * sin(a); return [x, y, z ?? top(cx + r * cos(a), cy + r * sin(a))]; };
  for (let i = 0; i < n; i++) {
    k.quad(ZINC, at(i, r, LOW), at(i + 1, r, LOW), at(i + 1, r), at(i, r)); for (let z = 0.6; z < 9; z += 1.15) { const [a, b] = [at(i, r), at(i + 1, r)]; if (z < min(a[2], b[2]) - 0.25) k.bar("metal #858c8f", at(i, r + 0.01, z), at(i + 1, r + 0.01, z), 0.035); }
    k.bar("metal #c2c7c8", at(i, r), at(i + 1, r), 0.3, 0.22); k.quad(RAW, at(i, r, 0.12), at(i, r + 0.8, 0.12), at(i + 1, r + 0.8, 0.12), at(i + 1, r, 0.12)); k.quad(RAW, at(i, r + 0.8, -0.4), at(i + 1, r + 0.8, -0.4), at(i + 1, r + 0.8, 0.12), at(i, r + 0.8, 0.12));
  }
  for (let j = 0; j < 8; j++) for (let i = j % 2 ? 0 : 3; i < n; i += 6) { const z0 = 0.6 + j * 1.15, z1 = min(z0 + 1.15, at(i, r)[2] - 0.2); if (z1 > z0 + 0.2) k.bar("metal #858c8f", at(i, r + 0.01, z0), at(i, r + 0.01, z1), 0.035); }
  // Two roof halves that meet in a gutter.
  const half = (s) => { const l = []; for (let i = 0; i <= n / 2; i++) { const a = -PI / 4 + (s > 0 ? 0 : PI) + (i / n) * 2 * PI; l.push([cx + r * cos(a), cy + r * sin(a)]); } return l; }; for (const s of [1, -1]) k.roof("metal #b9bfc1", half(s), (x, y) => top(x, y) - 0.05); k.bar(DARK, [cx - r * 0.7, cy + r * 0.7, 5], [cx + r * 0.7, cy - r * 0.7, 5], 0.4, 0.12);
}
{
  const rim = smooth([[-35.5, -13.4], [-28, -15.6], [-19, -16.3], [-10, -15], [-3, -12.2], [3, -7.8], [7.4, -2.6], [8.6, 0.6]], 1), shore = SOUTH.filter(([x]) => x > -35.6 && x < 5.4), on = along(rim), in2 = along(shore); for (let i = 0; i < 44; i++) for (let j = 0; j < 4; j++) { const p = (a, b) => [...mix(in2(a / 44), on(a / 44), b / 4), 0.34]; k.quad("glass #35606c", p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)); }
  for (let i = 0; i < 60; i++) { const a = on(i / 60), b = on((i + 1) / 60), l = hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, e = (p, o, z) => [p[0] + nx * o, p[1] + ny * o, z]; k.quad(STONE, e(a, 0.5, -1), e(b, 0.5, -1), e(b, 0.5, 0.62), e(a, 0.5, 0.62)); k.quad(WARM, e(a, 0.5, 0.62), e(b, 0.5, 0.62), e(b, -0.1, 0.62), e(a, -0.1, 0.62)); k.quad(STONE, e(b, -0.1, 0), e(a, -0.1, 0), e(a, -0.1, 0.62), e(b, -0.1, 0.62)); for (let j = 0; j < 5; j++) { const q = mix(a, b, j / 5); k.bar(RAIL, [...q, 0.6], [...q, 1.65], 0.035); } }
  { const a = rim.at(-1), b = in2(1); k.box(STONE, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hypot(a[0] - b[0], a[1] - b[1]) + 0.4, 0.5, -1, 0.62, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI); }
}
// Heights above were measured from the middle of the ground around it. The map's own ground at its spot is 1.1 m lower.
k.lift(1.1).save(out);
