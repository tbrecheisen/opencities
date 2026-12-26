// The grounds of the Draper Utah Temple: the walk and garden before its doors, the sunken garden to the south, lawns, granite gate posts and the bronze fence, stairs down the hill, drives and parking.
// Walks, stairs, gates, the fence and the parking follow OpenStreetMap. The terraces and the rows of hedges follow the public laser scan, and the slope is the map's own. The fence and gates look as they do in openly licensed photos.
// Typical, not recorded: which flowers grow where, the fountain in the oval, lamps, benches, which spaces are taken, and the Christmas lights.
//   node site/scripts/art/draper-temple-grounds.mjs OUT.glb   (also writes OUT.glb.strings.json)
import { writeFileSync } from "node:fs";
import { gon, inside, rect, roll, smooth } from "./temple-kit.mjs";
import { DRAPER, floorOf, grounds } from "./wasatch-grounds.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, hypot, max, min, sin } = Math, TAU = 2 * PI;
if (!out) throw new Error("Say where to save it: node site/scripts/art/draper-temple-grounds.mjs OUT.glb");
const k = grounds(DRAPER[0], DRAPER[1]), g = k.ground, FLOOR = floorOf(...DRAPER) + 0.15;
/** OpenStreetMap's spots, moved onto the laser scan. */
const O = (list) => list.map(([x, y]) => [x + 3.9, y + 2.35]);
const LAWN = "dull #5f8a3c", LAWN2 = "dull #68943f", WALK = "stone #d9d5cb", GRANITE = "ashlar #cfcfca", CAP = "stone #dededa", ASPHALT = "dull #55575a", CURB = "stone #cdc9bf", BRONZE = "metal #6f5f45", HEDGE = "paint #3d5f35", LEAF = ["paint #456d38", "paint #55793c", "paint #3b5f3a"], RED = "paint #9a3230";

// ---- Lawn, drives and parking ----

const LOT = O([[-68, -49.8], [-58.5, -49.8], [-4, -50.6], [9, -49.8], [22, -45.3], [38.5, -44], [52, -61], [62, -74], [80, -70], [100, -45], [125, -42], [127, 6], [131, 18], [99.5, 59], [92, 64], [84, 66], [-61, 67.5], [-67, 64], [-68, 57]]);
// Mown in stripes.
k.area((x) => (Math.floor(x / 2.5) % 2 ? LAWN : LAWN2), LOT, 0.05, { cell: 2.5 });
const NORTH = O([[4.4, 31.3], [4.3, 26.8], [22, 26.7], [22.1, 45.5], [-27.9, 45.7], [-27.9, 40.6], [-28.7, 39.7], [-32.3, 39.6], [-32.3, 32.9], [-28.6, 32.9], [-27.6, 31.6], [-27.6, 27.3], [-9.9, 27.3], [-9.9, 31.6], [-9.1, 33], [2.7, 33.1], [3.9, 32.7]]);
const SOUTH = O([[24.7, -50.1], [22.7, -45.8], [13.4, -50.2], [9.6, -51.2], [5.8, -51.8], [1.4, -52.3], [-3, -52.4], [-57.1, -51.5], [-57.1, -70.3], [-50.7, -70.3], [-50.7, -65.6], [-49.6, -63.6], [-47.4, -63.4], [-46, -64.3], [-45.9, -69.6], [-2.2, -70], [2.9, -69.9], [8, -69.4], [14.2, -68.2], [20.2, -66.3], [25.6, -64.3], [30.9, -62], [28.5, -57.6], [29.3, -56.1], [30.9, -55.3], [32.6, -56.1], [36.2, -61.8], [41.7, -58.3], [37.2, -51.1], [34.4, -49.2], [31.2, -49], [27.3, -50.9]]);
const EAST = O([[97.8, 23.2], [102.1, 24.4], [100.3, 31.3], [97.7, 38], [95.2, 43.2], [92.4, 48.2], [76.5, 40], [80.2, 32.8], [83.2, 25.3], [85.5, 18.1], [87.1, 10.8], [87.9, 4.6], [88.2, -1.6], [88.1, -9.3], [87.3, -17], [85.5, -25.6], [82.8, -33.9], [79.8, -40.7], [76.3, -47.2], [72.2, -53.6], [67.6, -59.6], [81.7, -70.4], [86.7, -64.1], [91.1, -57.3], [95.2, -49.6], [98.6, -41.6], [94.8, -40], [93.3, -37.4], [94.8, -34.7], [119.9, -41.9], [121.9, -35.2], [124.7, -20.4], [125.8, -3.4], [125.7, 5.7], [121.1, 5.9], [120.7, 8.4], [123.6, 12.8], [130.8, 18.2], [127.3, 22.9], [122.2, 20], [98.2, 19.8], [96.6, 21.3]]);
for (const p of [NORTH, SOUTH, EAST]) { k.area(ASPHALT, p, 0.13); k.curb([...p, p[0]], { m: CURB, h: 0.26, thick: 0.2 }); }
const DRIVE = O([[-3.9, -80.3], [3.2, -80.3], [10.5, -80], [17.6, -78.8], [24.7, -76.8], [31.6, -74], [38.8, -70.3], [45.8, -66], [52.1, -61.4], [57.8, -54.9], [62.7, -48.2], [68.1, -39.4], [72.3, -30.7], [74.2, -25.6], [76.3, -18.3], [77.3, -12.2], [77.8, -5.4], [77.7, 2.1], [76.8, 9.2], [75.4, 15.4], [73.6, 21.4], [72.2, 26.5], [70.3, 31.5], [68.4, 35.2], [66.3, 38.7], [64.5, 40.8], [62.1, 42.2]]), CRESCENT = O([[73.6, 21.4], [70, 19.7], [66.6, 17.6], [63.6, 15.2], [60.4, 12], [57.7, 8.4], [56.3, 5.1], [55.4, 1.6], [54.9, -2.6], [54.9, -6.3], [55.4, -9.3], [56.4, -12.2], [58, -15.2], [60.1, -17.8], [62.5, -20], [66.1, -22.5], [70, -24.4], [74.2, -25.6]]), DOWN = O([[62.1, 42.2], [59.6, 42.8], [57, 42.5], [33.4, 37], [29, 36.2], [25.5, 36], [22, 36]]), LOOP = O([[88.5, 35.7], [85.5, 41.7], [82, 47.3], [79.7, 49.4], [76.8, 50.7], [74.5, 51.1], [72, 51.1], [69.7, 50.4], [66.8, 48.9], [64.4, 46.6], [63, 44.6], [62.1, 42.2]]);
for (const [line, w] of [[smooth(DRIVE.slice(6), 3), 7.2], [smooth(CRESCENT, 2.5), 5.6], [smooth(DOWN, 3), 6.4], [smooth(LOOP, 2.5), 6]]) { const [l, r] = k.ribbon(line, w); for (let i = 0; i + 1 < line.length; i++) k.area(ASPHALT, [r[i], r[i + 1], l[i + 1], l[i]], 0.12); const paved = (p) => [NORTH, SOUTH, EAST].some((q) => inside(p, q)); for (const s of [l, r]) for (let i = 0; i + 1 < s.length; i++) { const m = [(s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2], near = [[smooth(DRIVE.slice(6), 3), 7.2], [smooth(CRESCENT, 2.5), 5.6], [smooth(DOWN, 3), 6.4], [smooth(LOOP, 2.5), 6]].some(([o, v]) => o.length !== line.length && o.some((p) => hypot(p[0] - m[0], p[1] - m[1]) < v / 2 + 0.4)); if (!near && !paved(m)) k.curb([s[i], s[i + 1]], { m: CURB, h: 0.26, thick: 0.2 }); } }
// Spaces and cars.
const far = (pts) => (x, y) => pts.some(([a, b, r]) => hypot(x - a, y - b) < r), cross = far([[0, -53, 3.4], [0, -66, 3.4], [94, -0.3, 3.2], [105, -0.3, 3.2], [87, -0.3, 3.2]]);
k.bays(O([[-27.7, 36.3], [22, 36.1]]), 3.6, { full: 0.6, seed: 2, deep: 5.4 }); k.bays(O([[-27.4, 36.3], [-10.2, 36.3]]), -3.4, { full: 0.5, seed: 3 }); k.bays(O([[4.6, 36.2], [21.8, 36.1]]), -3.4, { full: 0.45, seed: 4 });
const AISLE = O([[-46, -60.4], [-3.9, -60.9], [2.8, -60.7], [8.4, -60.2], [16.5, -58.6], [20.5, -57.5]]); k.bays(AISLE, 3.3, { full: 0.62, seed: 5, skip: cross }); k.bays(O([[-45.6, -60.4], [-3.9, -60.9], [2.8, -60.7], [8.4, -60.2], [16.5, -58.6], [26, -55.5]]), -3.5, { full: 0.5, seed: 6, skip: cross });
const ARC = smooth(O([[74.5, -65], [76.9, -61.9], [81, -56], [84.4, -50], [87.4, -43.8], [90.1, -37.2], [92.7, -28.9], [94.7, -20.6], [95.8, -13.4], [96.3, -6.2], [96.2, -2.6], [96.1, 3.3], [95, 12.6], [93.4, 21.2], [91, 29.6], [88.5, 35.7], [85.5, 41.7]]), 3), away = (x, y) => cross(x, y) || !inside([x, y], EAST);
k.bays(ARC, 3.1, { full: 0.58, seed: 8, deep: 5, skip: away }); k.bays(ARC, -3.1, { full: 0.4, seed: 9, deep: 5, skip: away }); k.bays(O([[122, -36], [123.4, -28.4], [124.7, -20.4], [125.4, -12.4], [125.7, 4]]).map(([x, y]) => [x - 6, y]), -0.4, { full: 0.35, seed: 11, deep: 5, skip: (x, y) => !inside([x, y], EAST) });
for (const [x, y, t] of [[-20, 48.4, 0], [4, 48.4, 0], [22, 48.2, 0], [-38, -66.5, 0], [-14, -67.8, 0], [12, -66.6, 8], [28, -60.5, 24], [-38, -48, 0], [-12, -48.8, 0], [98, -38, 70], [103.5, -14, 90], [103, 12, 90], [97, 36, 110], [84, -58, 50]]) k.mast(x, y, t);

// ---- Walks ----

const walk = (list, w, o) => k.walk(list, w, { m: WALK, ...o });
walk([[32.2, -0.25], [38, -0.25], [51, -0.25], [55.8, -0.25]], 5.2, { edge: CURB, every: 1.8 }); walk(O([[77.8 + 3.8, -2.6], [88, -2.6]]), 3);
walk([[34.8, 14.55], [34.8, 3]], 2.4, { h: 0.18 }); walk([[34.8, -3.5], [34.8, -14.85]], 2.4, { h: 0.18 }); walk([[29.4, -14.85], [33.6, -14.85]], 2.4); walk([[29.4, 14.55], [33.6, 14.55]], 2.4); walk([[29.4, -16], [29.4, -21.1]], 2.4); walk([[29.4, -23.4], [29.4, -40.5]], 2.4); walk([[29.4, 15.7], [29.4, 20.7]], 2.4);
walk([[42.1, 23.4], [42.1, 2.5]], 2.4, { h: 0.18 }); walk([[42.1, -3], [42.1, -42]], 2.4, { h: 0.18 }); walk([[28.2, 21.95], [40.9, 21.95]], 2.4); walk([[43.3, 21.95], [50.6, 21.95], [59.5, 21.95]], 2.4); walk([[-27.2, -22.25], [28.2, -22.25]], 2.4); walk([[30.6, -22.25], [40.9, -22.25]], 2.4); walk([[43.3, -22.25], [50.8, -22.25], [61.5, -22.25]], 2.4);
walk(smooth(O([[90, 31.1], [72.6, 25.1], [68.1, 23.6], [64, 21.9], [60.2, 19.5], [56.8, 16.5], [53.9, 13], [52, 9.4], [50.6, 5.6], [49.6, 1.6], [49.2, -2.6], [49.4, -6.8], [50.3, -10.9], [52, -15.2], [54.4, -19], [57, -22], [60, -24.6], [63.7, -27.1], [67.7, -29], [72.3, -30.7]]).slice(2, -1), 2), 2.2, { h: 0.19 });
walk(O([[-58.5, -50.2], [-4.1, -51.3], [3.1, -51.2], [8.9, -50.4]]).map(([x, y]) => [x, y + 1.4]), 2); walk(O([[25.5, -44.4], [38.2, -44.4], [39.1, -44.4], [52.1, -61.4]]), 2.2);
walk([[-28.4, -4.6], [-28.4, 21.95], [-8.6, 21.95], [-8.6, 26.65], [-1, 26.65]], 2); walk([[1.1, 24.8], [1.1, 35.2]], 2.6); walk([[3, 26.65], [22.6, 26.65]], 2);
// Where walks cross.
for (const [x, y] of [[29.4, -22.25], [42.1, -22.25], [42.1, 21.95], [29.4, -14.85], [34.8, -14.85], [34.8, 14.55], [29.4, 14.55], [-28.4, 21.95], [-8.6, 21.95], [-8.6, 26.65], [1.1, 26.65], [29.4, -32.45]]) { const w = x === 34.8 ? 1.2 : x < 2 ? 1.3 : 1.2; k.area(WALK, rect(x, y, w * 2, w * 2), 0.165); }
// The sidewalks along the streets.
walk(smooth(O([[-61.6, 68.4], [84.4, 66.6]]), 5), 1.6, { every: 0 });
// Stairs down the hill to the west and at the northeast.
k.stairs([-28.4, -21], [-28.4, -13.8], 2, { from: FLOOR + 0.05, to: g(-28.4, -10) + 1, rail: BRONZE }); walk([[-28.4, -13.6], [-28.4, -11.2]], 2, { level: () => g(-28.4, -10) + 0.85, every: 0 }); k.stairs([-28.4, -11.2], [-28.4, -4.6], 2, { from: g(-28.4, -10) + 1, to: g(-28.4, -4.6) + 0.17, rail: BRONZE });
k.stairs([41, 26.65], [35.8, 26.65], 2, { from: max(FLOOR, g(41, 26.6)) + 0.05, to: FLOOR - 1.5, rail: BRONZE }); walk([[35.8, 26.65], [33.8, 26.65]], 2, { level: () => FLOOR - 1.65, every: 0 }); k.stairs([33.8, 26.65], [22.8, 26.65], 2, { from: FLOOR - 1.5, to: g(22.8, 26.6) + 0.17, rail: BRONZE });

// ---- Terraces of granite ----

const hold = (p, top, o) => k.hold(p, top, { m: GRANITE, cap: CAP, joint: "stone #b9b9b4", thick: 0.5, every: 4, ...o });
{ const P = [[22.6, 13.7], [40.6, 13.7], [40.6, 25.3], [22.6, 25.3]]; k.area("dull #5b4838", P, 0, { level: () => FLOOR - 0.05 }); hold([[22.6, 16.6], [22.6, 25.3], [40.8, 25.3]], FLOOR + 0.55); k.walk([[23.2, 21.95], [40.9, 21.95]], 2.4, { m: WALK, level: () => FLOOR - 0.02 }); k.walk([[29.4, 13.7], [29.4, 20.7]], 2.4, { m: WALK, level: () => FLOOR - 0.02 });
  k.cover([[23.2, 14.2], [28, 14.2], [28, 20.5], [23.2, 20.5]], { m: LEAF, level: () => FLOOR - 0.05, high: 0.6 }); k.flowers([[31, 15.9], [40, 15.9], [40, 20.4], [31, 20.4]], { level: () => FLOOR - 0.05, colors: ["paint #7a2738", "paint #f0b429", "paint #f5efe6"] }); k.leafy([[23.6, 24.4], [40, 24.4]], { high: 0.8, level: () => FLOOR - 0.05, m: HEDGE }); k.bench(26.5, 23.6, 0, { wood: "stone #cfcac0" }); }
// The walls that hold the southwest corner beside the stairs.
hold([[-29.7, -21.4], [-29.7, -4.2]], (x, y) => max(g(x, y) + 0.7, FLOOR + 0.6 - max(0, y + 20.8) * 0.33)); hold([[-29.7, -21.4], [-38, -21.4], [-38, -33]], (x, y) => max(g(x, y) + 0.45, FLOOR - 0.35 - abs(y + 21.4) * 0.03)); k.area("dull #5b4838", [[-37.8, -33], [-29.9, -33], [-29.9, -21.6], [-37.8, -21.6]], 0, { level: (x, y) => max(g(x, y) + 0.1, FLOOR - 0.55) });
for (let i = 0; i < 34; i++) { const x = -37 + 6.6 * roll(i * 3.7), y = -32 + 9.8 * roll(i * 5.3 + 1); k.bush(x, y, 0.55 + 0.3 * roll(i), 0.8 + 0.5 * roll(i * 7), LEAF[i % 3], { z: max(g(x, y) + 0.1, FLOOR - 0.55) }); }

// ---- The sunken garden to the south ----

// A low wall with gaps for the three flights of steps, and hedges along it.
const GAPS = [-12.5, 1.2, 14.3]; { let from = -25.5; for (const gap of [...GAPS, 999]) { const to = min(gap - 1.5, 25.2); if (to > from) { hold([[from, -25.2], [to, -25.2]], (x, y) => g(x, y) + 0.62, { every: 3 }); k.leafy([[from + 0.4, -24.35], [to - 0.4, -24.35]], { high: 0.85, wide: 0.85, m: HEDGE }); k.leafy([[from + 0.4, -26.2], [to - 0.4, -26.2]], { high: 0.55, wide: 0.8, m: "paint #54783f" }); } from = gap + 1.5; } }
for (const x of GAPS) { walk([[x, -23.4], [x, -29.4]], 2.4); for (const s of [-1, 1]) { k.slab(GRANITE, x + s * 1.5, -25.2, 0.7, 0.7, -0.4, 1); k.slab(CAP, x + s * 1.5, -25.2, 0.84, 0.84, 1, 1.14); k.post("paint #4b7a3c", x + s * 1.5, -25.2, [[0.24, 1.14], [0.34, 1.35], [0.26, 1.6], [0.04, 1.72]], 9); } for (let i = 0; i < 3; i++) k.slab("stone #c9c5ba", x, -25.6 - i * 0.4, 2.3, 0.05, 0.12, 0.2); }
{ const [x0, x1, y0, y1] = [-16.3, 17.7, -35.2, -29.5]; walk([[x0, y1], [x1, y1]], 2); walk([[x0, y0], [x1, y0]], 2); for (const x of [x0, -9.1, 1.2, 10.6, x1]) walk([[x, y1 - 1], [x, y0 + 1]], 1.7, { h: 0.175 }); walk([[x1 + 1, -32.45], [28.2, -32.45]], 2.2);
  const plots = [[x0, -9.1], [-9.1, 1.2], [1.2, 10.6], [10.6, x1]], paint = [["paint #c62f45", "paint #f7d54a", "paint #f7f3ee"], ["paint #f2a03d", "paint #fbf3e4", "paint #7f4fb0"], ["paint #f2a03d", "paint #fbf3e4", "paint #7f4fb0"], ["paint #c62f45", "paint #f7d54a", "paint #f7f3ee"]];
  plots.forEach(([a, b], i) => { const p = [[a + 1.1, y0 + 1.25], [b - 1.1, y0 + 1.25], [b - 1.1, y1 - 1.25], [a + 1.1, y1 - 1.25]]; k.flowers(p, { colors: paint[i], band: 0.62 }); const c = [(a + b) / 2, (y0 + y1) / 2]; k.cone(...c, 0.6, 2.4); });
  k.bench(-14, -37.1, 180); k.bench(-4, -37.1, 180); k.bench(6, -37.1, 180); k.bench(15, -37.1, 180);
  k.leafy([[-25, -38.6], [0, -38.6]], { high: 1.2, wide: 1.1, m: HEDGE }); k.leafy([[3, -38.6], [26.5, -38.6]], { high: 1.2, wide: 1.1, m: HEDGE }); for (let x = -24; x < 27; x += 3.4) if (abs(x - 1.5) > 2) k.cone(x, -39.7, 0.5, 2.9, "paint #2f5236", { column: true });
  for (const s of [-1, 1]) { const x = s < 0 ? -22 : 23; k.cover([[x - 3, -34.5], [x + 3, -34.5], [x + 3, -29.8], [x - 3, -29.8]], { m: [...LEAF, "paint #b7a63c"], edge: CURB, high: 0.55 }); k.small(x, -32.1, 3.4, 1.6, RED); } }

// ---- The garden before the doors ----

const TULIP = ["paint #d23a4e", "paint #f4c534", "paint #f6f1ea", "paint #8c5cba"];
for (const s of [-1, 1]) {
  // Flowers along the main walk, clipped hedges behind them, and evergreens at their ends.
  for (const [a, b] of [[36.5, 40.4], [43.8, 50]]) { const p = [[a, s * 2.9 - 0.25], [b, s * 2.9 - 0.25], [b, s * 4.9 - 0.25], [a, s * 4.9 - 0.25]]; k.flowers(s > 0 ? p : [...p].reverse(), { colors: TULIP, band: 0.55 }); k.leafy([[a + 0.2, s * 5.5 - 0.25], [b - 0.2, s * 5.5 - 0.25]], { high: 0.75, wide: 0.8, m: HEDGE }); for (const x of [a + 0.5, b - 0.5]) k.cone(x, s * 6.4 - 0.25, 0.5, 2.1); }
  k.cover([[36.4, s * 7.3], [40.5, s * 7.3], [40.5, s * 12.8], [36.4, s * 12.8]].map(([x, y]) => [x, y - 0.25]), { m: [...LEAF, "paint #b04a55", "paint #c9b248"], edge: CURB, high: 0.6 }); k.small(38.4, s * 10 - 0.25, 3.2, 1.5, s > 0 ? RED : "paint #c98a2c");
  // Beds against the front of the temple.
  for (const [a, b] of [[8.1, 13.2]]) { const p = [[32.35, s * a], [33.5, s * a], [33.5, s * b], [32.35, s * b]]; k.flowers(p, { colors: ["paint #f6f1ea", "paint #d23a4e"], band: 0.5, high: 0.4, edge: null }); k.cone(32.95, s * 7.6, 0.42, 2.5, "paint #33573a", { column: true }); k.cone(32.95, s * 13.3, 0.42, 2.5, "paint #33573a", { column: true }); }
  for (const x of [37.5, 45.5, 49.4]) k.bench(x, s * 7.4 - 0.25, s > 0 ? 0 : 180, { wood: "stone #cfcac0" });
  k.leafy([[43.8, s * 7.4], [49.8, s * 7.4], [49.8, s * 20.2], [43.8, s * 20.2]], { closed: true, high: 0.6, wide: 0.7, m: HEDGE }); k.small(46.8, s * 11, 3.4, 1.6, RED); k.small(46.8, s * 16.6, 3.3, 1.5, "paint #6f8f3e"); k.flowers(gon(46.8, s * 13.8, 1.5, 12), { colors: ["paint #f4c534", "paint #8c5cba"], band: 0.7 });
  for (const y of [5, 12, 20.4]) k.lamp(43.6, s * y, { tall: 3.3, iron: "metal #57493a" }); k.lamp(36, s * 3.4 - 0.25, { tall: 3.3, iron: "metal #57493a" }); k.lamp(50.3, s * 3.4 - 0.25, { tall: 3.3, iron: "metal #57493a" });
}
// Shrubs along the other sides of the temple.
for (const [a, b, n, d] of [[[-13.5, -21.15], [-6, -21.15], 7, 0], [[6, -21.15], [13.5, -21.15], 7, 0], [[-22, -17.1], [-16, -17.1], 6, 1], [[16, -17.4], [22, -17.4], 6, 1], [[16, 17.2], [21.6, 17.2], 5, 1], [[-22, 17.4], [-16, 17.4], 6, 1], [[-26.8, 14.4], [-23, 14.4], 4, 1], [[8, 21.3], [14, 21.3], 6, 1], [[-14, 21.3], [-8, 21.3], 6, 1]]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (i % 3 === 1 && d) k.cone(x, y, 0.5, 2.3, "paint #33573a", { column: true }); else k.bush(x, y, d ? 0.7 : 0.45, d ? 1 : 0.6, LEAF[i % 3]); }
for (let y = -3.5; y < 14; y += 1.5) k.bush(-26.2 + 0, y, 0.5, 0.8, LEAF[Math.round(y) & 1]);

// ---- The oval island, with its fountain ----

{ const c = [69.9, -0.2], oval = (a, b, n = 40) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return [c[0] + a * cos(t), c[1] + b * sin(t)]; }); k.walk(oval(3.5, 5.4), 1.9, { m: WALK, closed: true, every: 1.6, h: 0.17 });
  for (const s of [-1, 1]) walk([[c[0] + s * 4.2, c[1]], [c[0] + s * 8.6, c[1]]], 3.4, { h: 0.18 });
  k.flowers(oval(2.4, 4.3, 28), { colors: ["paint #d23a4e", "paint #f6f1ea"], band: 0.55, edge: CURB }); k.area("stone #cfcbc1", oval(1.75, 1.75, 20), 0.2); k.fountain(...c, 1.45, { jets: 10, high: 2.4, tiers: 2, rim: "stone #d8d6d0" });
  // Two crescents of low plants to the north and south of it.
  for (const s of [-1, 1]) { const arc = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = PI / 2 + ((i / n) - 0.5) * 2.2; return [c[0] + r * 0.72 * cos(t), c[1] + s * (r * sin(t) + 0.6)]; }), p = [...arc(9), ...arc(12.6).reverse()]; k.cover(s > 0 ? p : [...p].reverse(), { m: [...LEAF, "paint #8d3a3a", "paint #c2ab45"], step: 1, high: 0.55, edge: CURB }); for (const i of [2, 5, 9, 12]) { const q = arc(10.8)[i]; k.small(...q, 3, 1.3, i % 2 ? RED : "paint #6f8f3e"); } }
  for (const [x, y] of oval(5.2, 7.2, 8)) k.bollard(x, y, { m: BRONZE }); }

// ---- The fence, its gates and their granite posts ----

/** Thin bars with a row of crossing arches on top, between square posts with points, as in the photos. */
function fence(points, { high = 1.75, wall = 0.4, skip = () => false } = {}) {
  const face = (m, a, b, w, z0, z1, d) => { const n = [d[0] * w / 2, d[1] * w / 2], o = [d[1] * w / 2, -d[0] * w / 2]; k.quad(m, [a[0] - n[0], a[1] - n[1], z0], [b[0] + n[0], b[1] + n[1], z0], [b[0] + n[0], b[1] + n[1], z1], [a[0] - n[0], a[1] - n[1], z1]); if (a === b) k.quad(m, [a[0] - o[0], a[1] - o[1], z0], [a[0] + o[0], a[1] + o[1], z0], [a[0] + o[0], a[1] + o[1], z1], [a[0] - o[0], a[1] - o[1], z1]); };
  k.along(points, 2.4, (a, b, d) => {
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (skip(...mid)) return; const L = hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z = (t) => g(...a) * (1 - t) + g(...b) * t, turn = (Math.atan2(d[1], d[0]) * 180) / PI, rail = high - 0.45;
    const [n, w] = [[d[1], -d[0]], 0.2]; const q = (p, s, y) => [p[0] + n[0] * w * s, p[1] + n[1] * w * s, y]; k.quad(GRANITE, q(a, 1, g(...a) - 0.6), q(b, 1, g(...b) - 0.6), q(b, 1, g(...b) + wall), q(a, 1, g(...a) + wall)); k.quad(GRANITE, q(b, -1, g(...b) - 0.6), q(a, -1, g(...a) - 0.6), q(a, -1, g(...a) + wall), q(b, -1, g(...b) + wall)); k.quad(CAP, q(a, 1.12, g(...a) + wall), q(b, 1.12, g(...b) + wall), q(b, -1.12, g(...b) + wall), q(a, -1.12, g(...a) + wall));
    k.prism(BRONZE, rect(...a, 0.1, 0.1, turn), g(...a) + wall, g(...a) + high + 0.02); k.skin(BRONZE, [[rect(...a, 0.1, 0.1, turn), g(...a) + high], [rect(...a, 0.015, 0.015, turn), g(...a) + high + 0.28]]);
    for (const y of [wall + 0.12, rail]) k.bar(BRONZE, [...a, g(...a) + y], [...b, g(...b) + y], 0.035, 0.045);
    const many = Math.max(4, Math.round(L / 0.2)); for (let i = 1; i < many; i++) { const t = i / many, p = at(t); face(BRONZE, p, p, 0.026, z(t) + wall + 0.04, z(t) + rail + (i % 3 ? 0.08 : 0), d); }
    const four = 4; for (let i = 1; i < four; i++) { const t = i / four, p = at(t); face(BRONZE, p, p, 0.05, z(t) + rail, z(t) + high - 0.02, d); k.skin(BRONZE, [[rect(...p, 0.05, 0.05, turn), z(t) + high - 0.02], [rect(...p, 0.01, 0.01, turn), z(t) + high + 0.14]]); }
    for (let i = -1; i < four; i++) { const s = 6, u0 = i / four, u1 = (i + 2) / four; for (let j = 0; j < s; j++) { const f = (v) => { const u = u0 + (u1 - u0) * v; return [u, high - 0.42 + 0.36 * sin(v * PI)]; }, [e, h] = [f(j / s), f((j + 1) / s)]; if (e[0] < -1e-6 || h[0] > 1 + 1e-6) continue; const [m, o] = [at(e[0]), at(h[0])]; k.quad(BRONZE, [...m, z(e[0]) + e[1]], [...o, z(h[0]) + h[1]], [...o, z(h[0]) + h[1] + 0.03], [...m, z(e[0]) + e[1] + 0.03]); } }
  });
}
/** A gate: two granite posts that step in at their tops, and two leaves with arches. `turn` is the way through it. */
function gate(x, y, turn, { wide = 3.4, open = 0, high = 2.05 } = {}) {
  const a = (turn * PI) / 180, side = [-sin(a), cos(a)], thru = [cos(a), sin(a)], z = g(x, y);
  for (const s of [-1, 1]) { const c = [x + side[0] * s * (wide / 2 + 0.62), y + side[1] * s * (wide / 2 + 0.62)], b = g(...c), f = (w, h) => [rect(...c, w, w, turn), b + h]; k.skin(GRANITE, [f(1.05, -0.6), f(1.05, 2.05), f(0.98, 2.07), f(0.98, 2.24), f(0.92, 2.26), f(0.92, 2.6)]); k.skin(CAP, [f(0.96, 2.6), f(0.96, 2.7), f(0.88, 2.74)]); k.leafy; k.flowers(gon(c[0] - thru[0] * 1.3, c[1] - thru[1] * 1.3, 0.8, 9), { colors: ["paint #f4c534", "paint #7a2738"], band: 0.4 });
    // A leaf, hinged at the post and turned by `open` degrees.
    const h = [x + side[0] * s * (wide / 2), y + side[1] * s * (wide / 2)], o = (open * PI) / 180, d = [-side[0] * s * cos(o) + thru[0] * sin(o), -side[1] * s * cos(o) + thru[1] * sin(o)], L = wide / 2 - 0.05, p = (u, v) => [h[0] + d[0] * u, h[1] + d[1] * u, z + 0.22 + v], t2 = (Math.atan2(d[1], d[0]) * 180) / PI, pole = (u, w, top) => { const q = p(u, 0); k.prism(BRONZE, rect(q[0], q[1], w, w, t2), z + 0.24, z + top); k.skin(BRONZE, [[rect(q[0], q[1], w, w, t2), z + top], [rect(q[0], q[1], 0.01, 0.01, t2), z + top + 0.24]]); };
    pole(0.05, 0.08, high); pole(L, 0.08, high); for (const u of [1 / 3, 2 / 3]) pole(L * u, 0.045, high - 0.1); for (const v of [0.08, 0.3, high - 0.75]) k.bar(BRONZE, p(0, v), p(L, v), 0.035, 0.045); for (let i = 1; i < 12; i++) if (i % 4) k.bar(BRONZE, p((L * i) / 12, 0.2), p((L * i) / 12, high - 0.66), 0.022); for (let i = -1; i < 3; i++) for (let j = 0; j < 6; j++) { const f = (v) => [(L * (i + 2 * v)) / 3, high - 0.72 + 0.4 * sin(v * PI)], [e, q] = [f(j / 6), f((j + 1) / 6)]; if (e[0] < -1e-6 || q[0] > L + 1e-6) continue; k.bar(BRONZE, p(...e), p(...q), 0.03); } }
}
const GATES = [[29.4, -40.45, 90], [42.1, -40.45, 90], [50.8, -22.25, 180], [50.7, -0.25, 180, { wide: 5.4, open: 78 }], [50.6, 21.85, 180], [1.1, 28.05, 270]], BOX = [[-47.2, 27.75], [1.1, 28.05], [50.6, 28.35], [50.6, 21.85], [50.7, -0.25], [50.8, -22.25], [51, -40.35], [42.1, -40.45], [29.4, -40.45], [-46.8, -40.85], [-47.2, 27.75]];
for (const v of GATES) gate(v[0], v[1], v[2], v[3]); fence(BOX, { skip: (x, y) => GATES.some(([a, b, , o]) => hypot(x - a, y - b) < (o?.wide ?? 3.4) / 2 + 1.4) || (x < 24 && x > 1 && y > 26 && y < 27) });
k.leafy([[-46, -39.6], [-27.5, -39.6]], { high: 1, wide: 1, m: HEDGE });

// ---- The lawns ----

for (const [x, y, h] of [[-42, 20, 3.4], [-42.5, 6, 3], [-41, -9, 3.6], [-55, 40, 3.8], [-58, 10, 3.6], [-56, -20, 3.9], [-36, 56, 3.4], [-8, 57, 3.8], [20, 56, 3.4], [44, 50, 3.6], [36, 32, 3], [58, 34, 3.4], [-20, 58.5, 3], [6, 58, 3], [58, -44, 3.2], [47, -47, 3]]) k.spruce(x, y, h, h * 0.36);
for (let i = 0; i < 40; i++) { const x = -44 + 5 * roll(i * 1.7), y = -36 + 60 * roll(i * 2.9 + 4); k.bush(x, y, 0.6 + 0.4 * roll(i), 0.6 + 0.5 * roll(i * 3), LEAF[i % 3]); }
// The slope to the north of the lower lot is planted with low shrubs, as the photos show on the hill.
for (let i = 0; i < 130; i++) { const x = -44 + 72 * roll(i * 1.31), y = 49.5 + 12 * roll(i * 2.17 + 3); k.bush(x, y, 0.5 + 0.5 * roll(i * 5), 0.45 + 0.5 * roll(i * 3), [...LEAF, "paint #6d7a3d", "paint #4d6a34", "paint #8f7a3a", "paint #55703a"][i % 7], { sides: 7, rings: 3 }); }
// The name in stone, beside the way in from the parking.
{ const x = 58.5, y = -46, t = 128; const f = (u, v) => { const a = (t * PI) / 180; return [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)]; }; k.slab("stone #c3c3be", x, y, 5.4, 0.9, -0.3, 0.35, t); k.slab(GRANITE, x, y, 4.8, 0.5, 0.35, 1.7, t); k.slab(CAP, x, y, 5, 0.62, 1.7, 1.85, t); for (const s of [-1, 1]) for (const [row, many, w] of [[1.3, 15, 0.13], [0.95, 11, 0.13], [0.65, 24, 0.09]]) for (let i = 0; i < many; i++) { if ((many === 15 && i === 6) || (many === 11 && i === 4)) continue; const u = (i - (many - 1) / 2) * w * 1.9, c = f(u, s * 0.265); k.slab("metal #6f5f45", ...c, w * 1.1, 0.03, row, row + w * 1.7, t); } const p = [f(-3.2, 1), f(3.2, 1), f(3.2, 2.3), f(-3.2, 2.3)], q = [f(-3.2, -2.3), f(3.2, -2.3), f(3.2, -1), f(-3.2, -1)]; for (const b of [p, q]) k.flowers(b, { colors: TULIP, band: 0.45 }); }

// ---- Christmas ----

const S = (p, kind, every) => k.string(p, kind, every), ringOf = (x, y, r, h, n = 12, z = 0) => Array.from({ length: n + 1 }, (_, i) => [x + r * cos((i / n) * TAU), y + r * sin((i / n) * TAU), h - z]), coil = (x, y, r, h, turns = 5, foot = 0.2) => Array.from({ length: turns * 8 + 1 }, (_, i) => { const t = i / (turns * 8), a = t * turns * TAU, q = r * (1 - t * 0.85); return [x + q * cos(a), y + q * sin(a), foot + (h - foot) * t]; });
for (const s of [-1, 1]) {
  for (const [a, b] of [[36.7, 40.2], [44, 49.8]]) { S([[a, s * 5.5 - 0.25, 0.85], [b, s * 5.5 - 0.25, 0.85]], "warm", 0.3); S([[a, s * 2.75 - 0.25, 0.32], [b, s * 2.75 - 0.25, 0.32]], "red", 0.4); for (const x of [a + 0.3, b - 0.3]) S(coil(x, s * 6.4 - 0.25, 0.6, 2.2), "multi", 0.35); }
  S([[43.8, s * 7.4, 0.72], [49.8, s * 7.4, 0.72], [49.8, s * 20.2, 0.72], [43.8, s * 20.2, 0.72], [43.8, s * 7.4, 0.72]], "warm", 0.4); S(ringOf(46.8, s * 13.8, 1.6, 0.45), "blue", 0.3);
  for (const [x, y, r, h, c] of [[46.8, 11, 1.4, 3.3, "red"], [46.8, 16.6, 1.4, 3.2, "green"], [38.4, 10, 1.3, 3.1, "gold"]]) S(coil(x, s * y, r, h, 6, 1.5), c, 0.35);
  for (const y of [5, 12, 20.4]) S(coil(43.6, s * y, 0.16, 2.9, 7, 0.3), "white", 0.3);
}
// Hoops of light over the main walk.
for (const x of [38.5, 41.5, 44.5, 47.5]) S(Array.from({ length: 19 }, (_, i) => { const t = (i / 18) * PI; return [x, -0.25 + 2.75 * cos(t), 0.2 + 3.7 * sin(t)]; }), "warm", 0.22);
// The fence, with a swag between its posts, and stars of light on the gate posts.
for (let i = 0; i + 1 < BOX.length; i++) { const [a, b] = [BOX[i], BOX[i + 1]], L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 12)); for (let j = 0; j < n; j++) { const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (GATES.some(([u, v]) => hypot(p((j + 0.5) / n)[0] - u, p((j + 0.5) / n)[1] - v) < 2)) continue; S(Array.from({ length: 11 }, (_, q) => [...p((j + 0.04 + (0.92 * q) / 10) / n), 1.7 - 0.22 * (q % 2 ? 1 : 0)]), "white", 0.45); } }
for (const [x, y, t, o] of GATES) { const a = (t * PI) / 180, w = (o?.wide ?? 3.4) / 2 + 0.62; for (const s of [-1, 1]) { const c = [x - sin(a) * s * w, y + cos(a) * s * w]; S([...rect(...c, 1.1, 1.1, t), rect(...c, 1.1, 1.1, t)[0]].map((p) => [...p, 2.68]), "warm", 0.25); } }
// The sunken garden: every plot outlined, and its evergreen lit.
for (const [a, b, c] of [[-16.3, -9.1, "red"], [-9.1, 1.2, "green"], [1.2, 10.6, "red"], [10.6, 17.7, "green"]]) { S([[a + 1.1, -33.95, 0.38], [b - 1.1, -33.95, 0.38], [b - 1.1, -30.75, 0.38], [a + 1.1, -30.75, 0.38], [a + 1.1, -33.95, 0.38]], c, 0.4); S(coil((a + b) / 2, -32.35, 0.7, 2.5), "multi", 0.3); }
for (let x = -24; x < 27; x += 6.8) if (abs(x - 1.5) > 2) S(coil(x, -39.7, 0.6, 2.9, 6), "blue", 0.35); S([[-25, -38.6, 1.3], [0, -38.6, 1.3]], "white", 0.4); S([[3, -38.6, 1.3], [26.5, -38.6, 1.3]], "white", 0.4); for (const [a, b] of [[-25, -14.2], [-10.8, -0.5], [2.9, 12.6], [16, 25]]) S([[a, -24.35, 0.95], [b, -24.35, 0.95]], "warm", 0.35);
// The oval, the terrace, the stairs, and the spruces on the lawns.
{ const c = [69.9, -0.2]; S(Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * TAU; return [c[0] + 2.5 * cos(t), c[1] + 4.4 * sin(t), 0.4]; }), "blue", 0.3); S(ringOf(...c, 1.8, 0.75, 18), "white", 0.25); for (const s of [-1, 1]) for (const i of [2, 5, 9, 12]) { const t = PI / 2 + (i / 14 - 0.5) * 2.2; S(coil(c[0] + 10.8 * 0.72 * cos(t), c[1] + s * (10.8 * sin(t) + 0.6), 1.2, 3, 5, 1.4), i % 2 ? "red" : "green", 0.35); } }
S([[23.6, 24.4, FLOOR + 0.8 - g(23.6, 24.4)], [40, 24.4, FLOOR + 0.8 - g(40, 24.4)]], "warm", 0.35);
for (const [x, y, h, c] of [[-42, 20, 3.4, "multi"], [-42.5, 6, 3, "blue"], [-41, -9, 3.6, "multi"], [-55, 40, 3.8, "green"], [-58, 10, 3.6, "red"], [-56, -20, 3.9, "multi"], [-8, 57, 3.8, "multi"], [20, 56, 3.4, "blue"], [44, 50, 3.6, "red"], [36, 32, 3, "multi"], [58, 34, 3.4, "green"], [58, -44, 3.2, "multi"]]) S(coil(x, y, h * 0.38, h, 6, 0.4), c, 0.35);
void max; void LEAF;
k.save(out, { crease: 62 }); writeFileSync(`${out}.strings.json`, JSON.stringify(k.strings)); console.log(k.strings.length, "light strings");
