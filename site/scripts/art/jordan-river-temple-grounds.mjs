// The grounds of the Jordan River Utah Temple: the long lawn with the name stone and the steel fence, the round fountain and its plaza, gardens, walks, drives, the sunken loading court and the tree-lined parking.
// The outlines of lawns, gardens, walks and drives come from OpenStreetMap, saved in jordan-river-temple-grounds.json. The fountain, benches, planters, name stone, fence, gate piers and lamps follow openly licensed photos on Wikimedia Commons, and the slope is the map's own.
// Which spaces are taken, which flower stands where and the Christmas lights are typical, not recorded.
//   node site/scripts/art/jordan-river-temple-grounds.mjs OUT.glb
import { readFileSync } from "node:fs";
import { gon, rect, roll, smooth } from "./temple-kit.mjs";
import { beside, BLOOMS, reachTo, site, text, walked, within } from "./south-jordan-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, atan2, cos, floor, hypot, max, min, sin, sqrt } = Math, TAU = 2 * PI;
if (!out) throw new Error("Say where to save it: node site/scripts/art/jordan-river-temple-grounds.mjs OUT.glb");
const plan = JSON.parse(readFileSync(new URL("jordan-river-temple-grounds.json", import.meta.url), "utf8"));
// The loading court is 5 meters deep. The map's ground slopes down to it from all around, so what lies beside it is kept level.
const PIT = [[-6.8, 13.6], [20.6, 13.6], [20.6, 32], [-6.8, 32]], RAMP = [[20.6, 19.6], [27, 19.8], [37.1, 20.3], [45.7, 25.6], [51.3, 33.6], [54.3, 36.9], [46.4, 36.9], [44.4, 33], [39.3, 28.3], [32.8, 26.5], [27.4, 26.1], [20.6, 25.8]];
const level = (g, x, y) => { if (y < 10 || y > 56 || x < -45 || x > 62 || within([x, y], PIT)) return g; const t = min(1, max(0, (y - 10) / 4), (56 - y) / 10, (x + 45) / 12, (62 - x) / 12), ramp = within([x, y], RAMP) || reachTo([x, y], RAMP) < 0.05 ? max(0, 1 - max(0, x - 20.6) / 30) * 3.6 : 0; return max(g, -0.45 - (1 - t) * 6 - ramp); };
const p = site({ place: "us/south-jordan", at: [40.56617, -111.931427], from: plan.from, land: level }), { k, ground } = p;

const PALE = "concrete #cdc8bd", DRIVE = "concrete #bdb9b0", LOT = "concrete #a9a69e", CURB = "concrete #c9c5bb", STONE = "stone #ddd5c5", CAST = "stone #d9d1c2", STEEL = "metal #8d979c", MULCH = "dull #5b4536", WATER = "metal #6f8f98", FOAM = "lamp #eef5f8", DARK = "metal #3b332d";
const ROSES = [[0.34, 0.5, 0.75, undefined, BLOOMS[0]], [0.2, 0.45, 0.6, "dull #4c7039", BLOOMS[2]], [0.2, 0.5, 0.65, "dull #577a41", BLOOMS[1]], [0.12, 0.45, 0.5, "dull #6b3b3f"], [0.14, 0.4, 0.5, "dull #7b8f68", BLOOMS[4]]], SHRUBS = [[0.3, 0.85, 1.0], [0.22, 0.6, 0.65, "dull #6a3a3e"], [0.2, 0.7, 0.8, "dull #6f8548"], [0.14, 0.75, 1.1, "dull #41603a", BLOOMS[2]], [0.14, 0.45, 0.4, "dull #7d9a5a"]];

// ---- The paving under it all, and the drives ----

p.area(LOT, [[-199.2, -94.6], [189.9, -95.5], [189.9, 55.4], [73, 55.6], [72.8, 130.6], [-91.7, 131], [-92, 55.4], [-199, 55.6]], 0.04);
const LOOP = [[-187.7, -8.5], [-172.5, -8.5], [-112, -8.4], [-58.1, -8.2]], ring = [[-58.4, -31.4], [-57, -39.7], [-52.4, -59.1], [-45.6, -76.6], [-41.9, -84.3], [-20, -84.4], [15, -84.2], [45, -84], [66, -83.9], [70.8, -83.9], [77.1, -56.4], [77.1, -48.2], [77.6, -39.6], [79.6, -27], [80.1, -11.4], [79.4, -1.6], [78.3, 11.4], [77.2, 19.8], [70.6, 39.7], [66.7, 43.6], [53.9, 43.6], [7.4, 43.7], [-39.9, 43.9], [-44.6, 44.1], [-46.9, 35.2], [-53.1, 14.7], [-56.8, -2.2], [-58.1, -8.2], [-59.2, -13.3], [-59.1, -27.3]];
p.band(DRIVE, smooth(ring, 4, true), 7.4, 0.065, { closed: true }); p.band(DRIVE, smooth(plan.loop, 2.5), 7.2, 0.07);
p.band(DRIVE, LOOP, 6.8, 0.06); p.band(DRIVE, LOOP.map(([x]) => [x, -31.4]), 6.8, 0.06); for (const y of [11.4, -52.2]) p.band(DRIVE, [[79, y], [110, y], [140, y], [165, y], [189.9, y]], 7, 0.06);
// Joints in the slabs of the drive around the temple.
for (const { at, n } of walked(smooth(ring, 4, true), 4.6, { closed: true })) p.up("concrete #a39f96", [-0.03, 0.03].flatMap((o, i) => (i ? [3.6, -3.6] : [-3.6, 3.6]).map((v) => [at[0] + n[0] * v + n[1] * o, at[1] + n[1] * v - n[0] * o])), 0.082);

// ---- Lawns ----

for (const l of plan.lawns) { p.lawn(l); p.curb(l, { h: 0.13, w: 0.16 }); }
p.lawn(plan.field, { cell: 6 }); for (const v of plan.verges) { p.lawn(v, { cell: 4 }); p.curb(v, { h: 0.17 }); }
// More lawn where the photos have it: a strip on the south, corners by the street, and strips along the walls.
for (const [a, b, c, d] of [[-198, -94.3, 65, -92.6], [-91.4, 128.9, 72.4, 130.4]]) p.lawn([[a, b], [c, b + (c > 60 && b < 0 ? -0.8 : 0)], [c, d], [a, d]], { cell: 6 });

// ---- Walks ----

p.band(PALE, smooth(plan.ringWalk, 3, true), 2.3, 0.115, { closed: true }); for (const { at, n } of walked(smooth(plan.ringWalk, 3, true), 2.2, { closed: true })) p.up("concrete #b3aea3", [[-1.15, -0.025], [1.15, -0.025], [1.15, 0.025], [-1.15, 0.025]].map(([v, o]) => [at[0] + n[0] * v + n[1] * o, at[1] + n[1] * v - n[0] * o]), 0.13);
for (const [i, w] of plan.walks.entries()) p.walk(w.length > 4 && i > 1 ? smooth(w, 3) : w, i < 2 || i === 8 || i === 9 ? 2.6 : 2.1, { h: 0.125 });

// ---- The gardens ----

for (const [r, mix] of [[plan.gardenNorth, SHRUBS], [plan.gardenSouth, SHRUBS], [plan.entryBed, ROSES]]) p.planting(r, { mix, every: 1.95, keep: (x, y) => hypot(x - 63.6, y + 60.5) > 1.6 });
// The two sides of the island around the fountain: low shrubs inside a ring of flowers.
for (const r of [plan.islandNorth, plan.islandSouth]) { p.planting(r, { mix: [[0.35, 0.6, 0.6], [0.25, 0.5, 0.5, "dull #6a3a3e"], [0.25, 0.5, 0.55, "dull #7d9a5a", BLOOMS[2]], [0.15, 0.7, 0.9, "dull #41603a"]], every: 1.35 }); for (const { at } of walked(k.inset(r, 0.62), 0.62, { closed: true })) if (within(at, r)) p.bush(...at, 0.3, 0.34, { bloom: BLOOMS[floor(roll(at[0] + at[1]) * 3)] }); }
for (const [x, y] of [[69.5, -7], [69.4, -33.4]]) p.conifer(x, y, 2.6, { r: 1.05, m: "dull #4a6b3c", tiers: 5 });
// The bed at the head of the lawn: clipped shrubs in rows, dark leaves in the middle, two benches.
p.area(MULCH, plan.fieldBed, 0.12); p.curb(plan.fieldBed, { h: 0.18 });
for (let i = 0; i < 11; i++) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const y = -20.3 + s * (4.6 + i * 0.95), x = 87.9 + j * 1.15; if (within([x, y], plan.fieldBed)) p.bush(x, y, 0.5, 0.75, { m: "dull #5a7440" }); }
for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const q = [92.0 + j * 1.1, -23.6 + i * 0.85]; if (within(q, plan.fieldBed)) p.bush(...q, 0.42, 0.5, { m: "dull #703a44", bloom: j ? undefined : BLOOMS[1] }); }
p.walk([[86.4, -20.35], [90.6, -20.35]], 6.6, { h: 0.14 }); for (const y of [-23.2, -17.3]) p.seat(88.6, y, y < -20 ? 180 : 0);
// The long garden between the two western walks.
p.area("dull #678346", plan.median, 0.09); p.curb(plan.median); { const bed = [[-72, -24.2], [-72, -15.4], [-170, -15.3], [-170, -24]]; p.planting(bed, { mix: [[0.4, 0.9, 1.1], [0.25, 0.75, 0.8, "dull #6a3a3e"], [0.2, 0.7, 0.75, "dull #7d8f4e"], [0.15, 0.5, 0.5, "dull #4c7039", BLOOMS[1]]], every: 2.6, edge: null }); for (const { at } of walked(bed, 0.8, { closed: true })) p.bush(...at, 0.36, 0.38, { bloom: BLOOMS[floor(at[0] / 9 + 40) % 5] }); }

// ---- Planting along the walls ----

const strip = (a, b, d, o) => { const l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; p.planting([a, b, [b[0] + n[0] * d, b[1] + n[1] * d], [a[0] + n[0] * d, a[1] + n[1] * d]], { mix: ROSES, every: 1.05, clear: 0.4, ...o }); };
strip([44, -53.9], [-22.6, -54], -2.4, { mix: SHRUBS, every: 1.35 }); strip([-23.2, -53], [-23.2, -15], 2.6); strip([-23.2, 7.6], [-23.2, 13], 2.6); strip([44, -29], [44, -53], 2.4, { mix: SHRUBS, every: 1.3 }); strip([-22.6, 13.9], [-7.6, 13.9], 2.4, { mix: SHRUBS, every: 1.4 });
for (const y of [-19, -26, -39, -46.5]) p.conifer(-25.2, y, 3.6, { r: 0.95 }); for (const [x, y] of [[-24.4, -32.2], [-24.4, 9.8], [-24.4, -15.4]]) p.conifer(x, y, 3.2, { r: 0.42, m: "dull #35543a", thin: true });

// ---- The court by the western door: benches, planters and bollards ----

{ const c = [[-32.6, -14.2], [-22.9, -14.2], [-22.9, 7.2], [-32.6, 7.2]]; p.area(PALE, c, 0.12, 3); for (let y = -12; y < 7; y += 2.1) p.up("concrete #b3aea3", [[-32.6, y], [-22.9, y], [-22.9, y + 0.05], [-32.6, y + 0.05]], 0.135); for (const x of [-29.4, -26.2]) p.up("concrete #b3aea3", [[x, -14.2], [x + 0.05, -14.2], [x + 0.05, 7.2], [x, 7.2]], 0.135);
  for (const y of [-9.8, -7, -4.2, 3.6]) p.seat(-31.6, y, 90); for (const [x, y] of [[-24, 2.3], [-24.2, -3.6], [-24, 4]]) p.bowl(x, y, 0.72); for (const y of [-12.6, -8.4, -2.6, 1.6, 6]) p.bollard(-32.3, y); p.bin(-31.8, 1); p.bin(-31.7, -12);
  p.planting([[-37, -10.6], [-33.1, -10.6], [-33.1, 6.4], [-36, 6.4]], { mix: ROSES, every: 1, clear: 0.35 }); }

// ---- The plaza, and the round fountain with its wide rim ----

const F = [65.5, -20.25];
{
  const [x, y] = F, g = ground(x, y), at = (r, a, z) => [x + r * cos(a), y + r * sin(a), g + z], TILE = "concrete #aaa296", TILE2 = "concrete #b9b1a3";
  // Brown pavers in rings, and out to the drive on both sides.
  for (let r = 4.1, i = 0; r < 6.2; r += 0.7, i++) k.disc(i % 2 ? TILE : TILE2, x, y, r, r + 0.7, 0.125, 56); p.area((i, j) => ((i + j) & 1 ? TILE : TILE2), [[70.4, -25.6], [76.2, -26.4], [76.2, -14.2], [70.4, -14.9], [71.8, -17.5], [72, -20.2], [71.8, -23]], 0.12, 1.5); p.area(TILE2, [[56.4, -23.4], [60.4, -22.9], [59.7, -20.2], [60.4, -17.6], [56.4, -17.1]], 0.12, 1.5);
  k.post(STONE, x, y, [[3.95, -0.4], [3.98, 0.5], [4.04, 0.56], [4.04, 0.66], [3.12, 0.66], [3.1, 0.6], [3.1, -0.1]], 64, { cap: false }); k.post("metal #3c4a4e", x, y, [[3.11, 0.42], [3.08, 0.2]], 48, { cap: false }); k.post(WATER, x, y, [[3.11, 0.3], [2.2, 0.31], [1, 0.31]], 48);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, d = 0.012; for (const [p0, p1] of [[4.05, 3.12]]) k.quad("concrete #b5ab9a", at(p0, a - d / 3, 0.664), at(p0, a + d / 3, 0.664), at(p1, a + d / 2.4, 0.664), at(p1, a - d / 2.4, 0.664)); }
  // A tall geyser of white water, four lower ones, and twelve thin arcs from the rim.
  const spout = (px, py, r, h) => { const G = (q, z, s) => [gon(px, py, q, 9, s * 23), g + z]; k.skin(FOAM, [G(r * 1.5, 0.3, 0), G(r * 1.1, 0.3 + h * 0.2, 1), G(r * 1.25, 0.3 + h * 0.42, 2), G(r * 0.85, 0.3 + h * 0.66, 3), G(r * 0.55, 0.3 + h * 0.86, 4), G(r * 0.12, 0.3 + h, 5)]); k.disc("paint #dfe9ec", px, py, 0, r * 2.6, 0.33, 14); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = r * (1 + roll(i + px)), z = 0.3 + h * (0.25 + 0.6 * roll(i * 3 + py)); k.box(FOAM, px + q * cos(a), py + q * sin(a), 0.05, 0.05, g + z, g + z + 0.09, i * 40); } };
  spout(x, y, 0.27, 2.5); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + PI / 4; spout(x + 1.02 * cos(a), y + 1.02 * sin(a), 0.2, 1.2); }
  for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, P = (t) => at(2.92 - 1.35 * t, a, 0.5 + 3.6 * t * (1 - t) - 0.2 * t); k.bar(DARK, at(2.98, a, 0.28), at(2.9, a, 0.56), 0.05); for (let j = 0; j < 8; j++) p.rod(FOAM, P(j / 8), P((j + 1) / 8), 0.055 - j * 0.002); k.disc("paint #dfe9ec", x + 1.57 * cos(a), y + 1.57 * sin(a), 0, 0.17, 0.33, 8); }
  k.lamps.push([x, y, 1, "water"]);
  // Two curved seat walls toward the lawn, planters and benches beside the water.
  for (const s of [-1, 1]) { const arc = Array.from({ length: 13 }, (_, i) => { const a = s * (0.62 + (i / 12) * 0.62); return [x + 9.6 * cos(a) - 0.6, y + 9.6 * sin(a)]; }); for (let i = 0; i < 12; i++) { const [a, b] = s > 0 ? [arc[i], arc[i + 1]] : [arc[i + 1], arc[i]], P = (q, r, z) => { const e = hypot(q[0] - x, q[1] - y); return [x + ((q[0] - x) / e) * (e + r), y + ((q[1] - y) / e) * (e + r), ground(...q) + z]; }; k.quad(STONE, P(a, 0.25, -0.2), P(b, 0.25, -0.2), P(b, 0.25, 0.62), P(a, 0.25, 0.62)); k.quad(STONE, P(b, -0.25, -0.2), P(a, -0.25, -0.2), P(a, -0.25, 0.62), P(b, -0.25, 0.62)); k.quad("stone #e8e1d3", P(a, -0.3, 0.62), P(a, 0.3, 0.62), P(b, 0.3, 0.62), P(b, -0.3, 0.62)); } for (const q of [arc[0], arc.at(-1)]) k.slab(STONE, ...q, 0.62, 0.62, -0.2, 0.7); }
  for (const s of [-1, 1]) { p.bowl(x - 1.6, y + s * 5.55, 0.8); p.bowl(x + 5.3, y + s * 4.4, 0.8); p.seat(x + 1.3, y + s * 5.6, s > 0 ? 0 : 180); p.seat(x + 3.9, y + s * 5.2, s > 0 ? -14 : 194); }
  for (const s of [-1, 1]) for (const [a, b] of [[60.4, 4.2], [59.2, 6.6], [59.9, 9.2]]) p.bollard(a, y + s * b);
}
// The floor of the entrance under the canopy, and flowers beside it.
p.area(PALE, [[44.7, -28], [49.4, -28], [51.2, -34], [52.7, -36.6], [56.6, -34.6], [54.1, -28], [53, -21.6], [53, -18.5], [54.3, -11.8], [56.8, -5.5], [52.9, -3.7], [50.6, -8.6], [49.2, -13.2], [44.7, -13.2]], 0.13, 3);
for (const s of [-1, 1]) p.planting(s > 0 ? [[45.4, -11.6], [48.7, -12.2], [49.6, -8.8], [45.4, -8]] : [[45.4, -29], [48.8, -28.6], [50.4, -33.2], [45.4, -33.6]], { mix: ROSES, every: 0.85, clear: 0.3 });
for (const y of [-29.6, -11]) for (let i = 0; i < 3; i++) p.bollard(54.6 - i * 0.1 + abs(y + 20.2) * 0.13, y + i * 2.4 * (y < -20 ? -1 : 1) * 0.8);

// ---- The loading court on the north ----

{ const wall = (a, b, high = 0.75) => { const l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(l / 4)); for (let i = 0; i < n; i++) { const [u, v] = [i, i + 1].map((j) => [0, 1].map((q) => a[q] + ((b[q] - a[q]) * j) / n)), c = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], turn = (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI; k.prism("concrete #d3cec3", rect(...c, l / n + 0.01, 0.35, turn), -5.6, high - 0.45); k.prism("concrete #c2bdb2", rect(...c, l / n + 0.01, 0.5, turn), high - 0.45, high - 0.33, { base: true }); } }; p.area("concrete #aaa69d", PIT, 0.06, 5); wall([-6.8, 13.6], [-6.8, 32]); wall([-6.8, 32], [20.6, 32]); wall([20.6, 32], [20.6, 25.9]); wall([20.6, 19.5], [20.6, 13.6]);
  p.area("concrete #b6b2a9", RAMP, 0.1, 5); const rail = [[-6.8, 13.8], [-6.8, 32], [20.6, 32], [20.6, 26]]; for (const { at } of walked(rail, 1.4)) k.bar(DARK, [...at, 0.4], [...at, 1.35], 0.05); for (let i = 0; i < 3; i++) for (const z of [0.85, 1.35]) k.bar(DARK, [...rail[i], z], [...rail[i + 1], z], 0.045);
  // Tall green boxes behind the hedge that hides it.
  for (const [x, y, w, d] of [[-3.6, 27, 3.6, 2.2], [1.4, 27.4, 3.2, 2.2]]) { const g = ground(x, y); k.box("paint #4e6250", x, y, w, d, g, g + 2.1); k.box("paint #3d4e40", x, y, w + 0.1, d + 0.1, g + 2.1, g + 2.2); }
  k.hedge([[-8.2, 14], [-8.2, 33.4], [21.8, 33.4], [21.8, 27.4]], { wide: 1.3, high: 1.9, m: "dull #44643a" }); }

// ---- The parking lots ----

const garage = (line, { w = 4.6, walk = true, sides = [1, -1], mix, full = 0.38 } = {}) => {
  const L = beside(line, w / 2), R = beside(line, -w / 2), bed = [...R, ...L.slice().reverse()]; p.area(MULCH, bed, 0.11); p.curb(bed, { h: 0.19 }); if (walk) p.band(PALE, line, 1.4, 0.15);
  for (const s of [-1, 1]) for (const { at } of walked(beside(line, (s * (w + (walk ? 1.4 : 0))) / 4), 2.45, { from: 0.9 })) { const v = roll(at[0] * 3 + at[1]); if (v < 0.82) p.bush(...at, 0.42 + 0.22 * roll(at[1]), 0.45 + 0.35 * roll(at[0]), { m: mix?.[floor(v * mix.length)] ?? (v < 0.2 ? "dull #6a3a3e" : undefined), bloom: v > 0.7 ? BLOOMS[floor(v * 40) % 3] : undefined }); }
  p.row(line, { sides, from: w / 2 + 0.1, full });
};
for (const l of plan.stripsWest) garage(l); for (const l of plan.stripsEast) garage(l.filter(([, y]) => y > 14 || y < -55), { w: 4.2 });
garage(smooth(plan.arcs[0], 4), { w: 3.4 }); garage(smooth(plan.arcs[1], 4), { w: 3.4 }); garage(smooth(plan.arcs[2], 4), { w: 3.2, sides: [-1], walk: false });
garage([[-61.5, 68], [-61.5, 116]], { w: 3, walk: false }); garage([[77, 53], [120, 53.4], [176, 53.6]], { w: 2.6, walk: false, sides: [-1] });
// Rows along the walls and beside the lawn west of the temple.
for (const [l, sides] of [[[[-186, -92.4], [-31, -92.5]], [1]], [[[-28, -92.4], [62, -92.6]], [1]], [[[80, -93.2], [172, -93.4]], [1]], [[[-172, 53.4], [-66, 53]], [-1]], [[[-88, 128.6], [66, 128.8]], [-1]], [[[-81.8, 118], [-81.8, 62]], [1]], [smooth([[-37, -78], [-43, -62], [-47, -48], [-49.2, -36]], 4), [1]], [smooth([[-49, -4], [-45.6, 12], [-41, 27], [-36.4, 38]], 4), [1]], [[[-9, 53.9], [27, 53.9]], [-1]]]) p.row(l, { sides, full: 0.32 });
for (const [x, y, t] of [[-74, 20, 0], [-100, 20, 0], [-126, 20, 0], [-152, 20, 0], [-74, -58, 0], [-100, -58, 0], [-126, -58, 0], [-152, -58, 0], [-30, 78.8, 90], [8, 84.2, 90], [45, 79.8, 90], [-30, 104.5, 90], [8, 109, 90], [45, 104.8, 90], [110, 27, 0], [136, 27, 0], [161, 27, 0], [109, -72, 0], [135, -72, 0], [160, -72, 0]]) p.lot(x, y, t);
// Yellow hatching beside the spaces nearest the doors, and crossings.
for (let i = 0; i < 7; i++) p.up("paint #d9a53c", [[-50.6, -9.6 + i * 0.62], [-54.8, -9.1 + i * 0.62], [-54.8, -8.98 + i * 0.62], [-50.6, -9.48 + i * 0.62]], 0.1); for (const y of [-27.4, -13.2]) for (let i = 0; i < 9; i++) p.up("paint #e9e7e0", [[-55.4 - i * 0.85, y - 1.3], [-55 - i * 0.85, y - 1.3], [-55 - i * 0.85, y + 1.3], [-55.4 - i * 0.85, y + 1.3]], 0.1);

// ---- Lamps, flag, trees' small neighbors ----

p.flag(63.6, -60.5, 16.5, -78);
for (const { at, n } of walked(smooth(plan.ringWalk, 3, true), 23, { closed: true, from: 8 })) if (at[0] < 50) p.trumpet(at[0] + n[0] * 1.6, at[1] + n[1] * 1.6);
for (const s of [1, -1]) for (let x = 90; x < 186; x += 16) p.trumpet(x, s > 0 ? 0.1 : -41.4, 4.6); for (let x = -76; x > -178; x -= 20) { p.trumpet(x, -11.6, 4.8); p.trumpet(x, -28.6, 4.8); }
for (const s of [1, -1]) for (const x of [100, 124, 148, 172]) p.seat(x, s > 0 ? 3.7 : -44.7, s > 0 ? 0 : 180);
// Flower ribbons beside the long lawn.
for (const [y, a, b] of [[-0.3, 88, 184], [-41.1, 88, 184]]) for (let x = a, i = 0; x < b; x += 0.7, i++) p.bush(x, y + (i % 2) * 0.35 * (y < -20 ? 1 : -1), 0.28, 0.32, { bloom: BLOOMS[floor(i / 7) % 5], m: "dull #5f7f45" });

// ---- The street front: the name stone, the steel fence with its hanging curves, piers, and a gatehouse on each side ----

/** A fence of thin gray steel: posts, bars, a chain of curves hanging from the top and small ones rising from the foot. */
function steel(points, { high = 2.05, every = 1.3 } = {}) {
  const posts = walked(points, every), P = (q, z) => k.on(...q, z);
  for (const [i, a] of posts.entries()) {
    k.bar(STEEL, P(a.at, -0.1), P(a.at, high + 0.12), 0.065); const b = posts[i + 1]; if (!b) continue; const q = (t) => [a.at[0] + (b.at[0] - a.at[0]) * t, a.at[1] + (b.at[1] - a.at[1]) * t]; for (const z of [0.14, high]) p.rod(STEEL, P(q(0), z), P(q(1), z), 0.05);
    for (let j = 1; j < 6; j++) p.rod(STEEL, P(q(j / 6), 0.14), P(q(j / 6), high), 0.026);
    for (const [u, v, d] of [[0, 1, 0.72], [0.5, 1.5, 0.45]]) for (let j = 0; j < 5; j++) { const [t, r] = [j, j + 1].map((n) => u + ((v - u) * n) / 5); if (r > 1.001 && i === posts.length - 2) continue; const z = (n) => high - 0.03 - d * (1 - ((n - (u + v) / 2) / ((v - u) / 2)) ** 2); p.rod(STEEL, P(q(t), z(t)), P(q(r), z(r)), 0.026); }
    for (let j = 1; j < 6; j += 2) for (const s of [-1, 1]) { p.rod(STEEL, P(q(j / 6), 0.62), P(q(j / 6 + s * 0.045), 0.3), 0.022); p.rod(STEEL, P(q(j / 6 + s * 0.045), 0.3), P(q(j / 6 + s * 0.13), 0.15), 0.022); }
  }
}
/** A pier of cast stone, pressed into flutes whose tops hang down between the ridges, like the temple's own walls. */
function pier(x, y, w = 2.6, turn = 90, { high = 2.6, bays = 3 } = {}) {
  const a = (turn * PI) / 180, c = [cos(a), sin(a)], P = (u, v, z) => [x + c[0] * u - c[1] * v, y + c[1] * u + c[0] * v, ground(x, y) + z], spots = []; for (let b = 0; b < bays; b++) { const u0 = -w / 2 + (w * b) / bays, s = w / bays, r = 0.1; spots.push([u0, 0, high], [u0 + r, 0, high]); for (let i = 1; i < 6; i++) { const t = i / 6, h = 1 - (2 * t - 1) ** 2; spots.push([u0 + r + (s - 2 * r) * t, -0.12 * h, high - 0.42 * h * sqrt(h)]); } spots.push([u0 + s - r, 0, high], [u0 + s, 0, high]); }
  for (const f of [1, -1]) for (let i = 0; i + 1 < spots.length; i++) { const [A, B] = [spots[i], spots[i + 1]], q = f > 0 ? [A, B] : [B, A], V = (s) => -f * (0.45 + s[1]); k.quad(CAST, P(q[0][0], V(q[0]), -0.6), P(q[1][0], V(q[1]), -0.6), P(q[1][0], V(q[1]), q[1][2]), P(q[0][0], V(q[0]), q[0][2])); }
  for (let i = 0; i + 1 < spots.length; i++) { const [A, B] = [spots[i], spots[i + 1]]; k.quad("stone #e6dfd0", P(A[0], -0.45 - A[1], A[2]), P(B[0], -0.45 - B[1], B[2]), P(B[0], 0.45 + B[1], B[2]), P(A[0], 0.45 + A[1], A[2])); } for (const e of [-1, 1]) { const q = [P((e * w) / 2, -0.45, -0.6), P((e * w) / 2, 0.45, -0.6), P((e * w) / 2, 0.45, high), P((e * w) / 2, -0.45, high)]; k.quad(CAST, ...(e > 0 ? q : q.reverse())); }
}
{
  // The stone stands back from the street in the middle of the fence, and faces east.
  const X = 185.6, Y = -20.4, g = ground(X, Y), P = (u, o, z) => [X + o, Y + u, g + z], slab = (u0, u1, d, z1) => k.box(CAST, X, Y + (u0 + u1) / 2, d * 2, u1 - u0, g - 0.8, g + z1);
  slab(-2.62, 2.62, 0.42, 3.05); for (const s of [-1, 1]) { slab(...[s * 2.62, s * 2.92].sort((a, b) => a - b), 0.34, 2.72); slab(...[s * 3.68, s * 4.02].sort((a, b) => a - b), 0.36, 2.82); for (let i = 0; i < 8; i++) { const [t, r] = [i / 8, (i + 1) / 8], z = (v) => 2.72 - 0.5 * (1 - (2 * v - 1.1) ** 2 / 1.21), [u, v] = [s * (2.92 + 0.76 * t), s * (2.92 + 0.76 * r)], Q = s > 0 ? [[u, z(t)], [v, z(r)]] : [[v, z(r)], [u, z(t)]]; k.quad(CAST, P(Q[0][0], 0.26, -0.8), P(Q[1][0], 0.26, -0.8), P(Q[1][0], 0.26, Q[1][1]), P(Q[0][0], 0.26, Q[0][1])); k.quad(CAST, P(Q[1][0], -0.26, -0.8), P(Q[0][0], -0.26, -0.8), P(Q[0][0], -0.26, Q[0][1]), P(Q[1][0], -0.26, Q[1][1])); k.quad("stone #e6dfd0", P(Q[0][0], 0.26, Q[0][1]), P(Q[1][0], 0.26, Q[1][1]), P(Q[1][0], -0.26, Q[1][1]), P(Q[0][0], -0.26, Q[0][1])); } }
  k.box("stone #e6dfd0", X, Y, 0.92, 5.3, g + 3.05, g + 3.09);
  for (const [words, high, z] of [["JORDAN RIVER", 0.255, 2.52], ["TEMPLE", 0.255, 2.14], ["THE CHURCH OF JESUS CHRIST", 0.165, 1.72], ["OF", 0.165, 1.44], ["LATTER-DAY SAINTS", 0.165, 1.16]]) text(k, "paint #4f4639", words, high, (u, v) => P(u, 0.428, z + v), { gap: 0.09 });
  steel([[185.6, -24.8], [185.4, -30.2], [190.6, -35.4], [190.7, -40.6]]); steel([[185.6, -16], [185.4, -11], [190.2, -7], [190.2, -0.6]]);
  for (const [y, t] of [[-42.4, 90], [0.9, 90]]) pier(190.6, y, 3, t); pier(190.5, -46.4, 1.1, 90, { bays: 1 }); pier(190.5, 5.6, 1.1, 90, { bays: 1 });
  // Flowers up to the walk on the street.
  const bed = [[186.4, -30], [190.9, -34.4], [191, -7.6], [186.4, -11.2]]; p.area("dull #4e3b2e", bed, 0.12); p.curb(bed, { h: 0.2 }); for (let y = -33.6; y < -7.6; y += 0.7) for (let x = 186.7; x < 190.8; x += 0.76) if (within([x, y], bed) && reachTo([x, y], bed) > 0.25) p.bush(x + 0.2 * roll(y * 3), y + 0.2 * roll(x * 5 + y), 0.31, 0.36 + 0.16 * roll(x + y), { bloom: BLOOMS[floor(roll(floor(x * 0.9) + floor(y * 0.6) * 7) * 5)], m: "dull #56793f" });
  for (const r of [[[184.9, -10.6], [189.8, -6.4], [189.8, -0.4], [186.6, -0.4], [182.6, -9.4]], [[184.9, -30.8], [190, -35.8], [190, -40.9], [186.4, -40.9], [182.6, -31.4]]]) p.planting(r, { mix: SHRUBS, every: 1.2 });
  // Gatehouses: small white cabins with glass all round under a flat roof.
  for (const [x, y] of [[185.6, 6.6], [185.6, -47.4]]) { const h = ground(x, y); k.box("concrete #c6c1b6", x, y, 3.6, 3.2, h, h + 0.18); k.box("stone #eae5da", x, y, 2.5, 2.2, h + 0.18, h + 1.15); k.box("metal #39444b", x, y, 2.4, 2.1, h + 1.15, h + 2.3); for (const [dx, dy] of [[-1.2, -1.05], [1.2, -1.05], [1.2, 1.05], [-1.2, 1.05], [0, -1.05], [0, 1.05]]) k.box("stone #eae5da", x + dx, y + dy, 0.14, 0.14, h + 1.1, h + 2.35); k.box("stone #f1ede4", x, y, 3.6, 3.3, h + 2.35, h + 2.62); k.box("stone #e6e1d6", x, y, 2.8, 2.5, h + 2.62, h + 2.85); k.box("lamp #ffe3b0", x, y, 1.6, 1.3, h + 2.3, h + 2.34); }
  // Along the drives and the rest of the street.
  steel([[178, 6.9], [184.4, 7.2], [190.3, 7.2]]); steel([[178, 17.9], [183.4, 18], [190.6, 20.1], [190.5, 33]]); steel([[190.5, 37.4], [190.4, 53.6]]); pier(190.5, 35.2, 3, 90); pier(190.4, 55.1, 2.4, 90);
  steel([[178, -47.8], [190.3, -48]]); steel([[179.1, -56.4], [182.7, -56.5], [190.6, -61.1], [190.7, -74]]); steel([[190.8, -78.4], [190.9, -93.4]]); pier(190.75, -76.2, 3, 90); pier(190.9, -95, 2.4, 90);
  for (const r of [[[184, 19.6], [189.7, 21.2], [189.7, 54.6], [180.6, 54.6]], [[183, -57.8], [190, -62], [190, -95], [177.4, -95]]]) { p.lawn(r); }
}
// Pale walls on the other three sides, and white piers with railings below the northern lot.
const fence = (a, b, high = 1.9) => { const l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 5.4), turn = (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI; for (let i = 0; i < n; i++) { const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], c = q((i + 0.5) / n); k.slab("concrete #d8d3c8", ...c, l / n, 0.16, -0.7, high, turn); k.slab("concrete #c9c4b8", ...c, l / n, 0.26, high, high + 0.09, turn); k.slab("concrete #d0cbc0", ...q(i / n), 0.42, 0.42, -0.7, high + 0.2, turn); } };
fence([-199.4, 55.9], [-92.1, 55.6]); fence([-92, 55.6], [-91.9, 131.2]); fence([-91.9, 131.3], [72.9, 130.8]); fence([73, 130.8], [73.1, 71.8]); fence([73, 55.8], [180, 55.7]); fence([-199.5, -94.7], [175, -95.7]); fence([-199.4, 55.9], [-199.4, -45.9]); fence([-199.4, -62], [-199.5, -94.7]);
k.fence(smooth(plan.arcs[2], 3).map(([x, y]) => [x, y - 1.9]).filter(([x]) => x < 50), { high: 1.7, every: 6.6, bars: 0.42, iron: "metal #4a4f50", stone: "stone #e6e1d6", postWide: 0.62 });

// ---- Christmas ----

const L = p.lights;
L.outline(gon(...F, 4.05, 28, 0), "white", 0.72); L.outline(k.inset(plan.islandNorth, 0.2), "warm", 0.4); L.outline(k.inset(plan.islandSouth, 0.2), "warm", 0.4); L.outline(k.inset(plan.fieldBed, 0.3), "red", 0.45); L.outline(plan.gardenNorth, "green", 0.4); L.outline(plan.gardenSouth, "green", 0.4); L.outline(plan.entryBed, "warm", 0.4);
L.outline([[88, 0.55], [184, 0.4]], "warm", 0.4, false); L.outline([[88, -41.9], [184, -41.8]], "warm", 0.4, false); L.outline([[-24, -54.6], [44, -54.5]], "warm", 0.9, false); L.outline([[-26, -53], [-26, -15]], "warm", 0.8, false);
for (const s of [1, -1]) for (let x = 98; x < 184; x += 12) L.arch([x, s > 0 ? 0.4 : -44.4], [x, s > 0 ? 3.4 : -41.4], 3.1, "warm");
for (let x = -76; x > -178; x -= 20) for (const y of [-11.6, -28.6]) L.wrap(x, y, 0.13, 0.4, 4.2, 9, (x / 20) & 1 ? "red" : "white");
for (let x = -74; x > -170; x -= 6.4) for (const y of [-16.4, -22.8]) { const v = roll(x * 3 + y); L.wrap(x, y, 0.85, 0.1, 1.15, 3, ["multi", "warm", "blue", "gold"][floor(v * 4)], 0.25); }
for (const [x, y] of [[69.5, -7], [69.4, -33.4]]) L.wrap(x, y, 1.1, 0.2, 2.65, 7, "multi", 0.06); for (const y of [-19, -26, -39, -46.5]) L.wrap(-25.2, y, 1.02, 0.3, 3.6, 7, "multi", 0.06);
for (const s of [1, -1]) for (const [x, y] of [[-1.6, 5.55], [5.3, 4.4]]) L.outline(gon(F[0] + x, F[1] + s * y, 0.86, 10), "gold", 0.92);
for (const s of [1, -1]) for (let x = 90; x < 186; x += 16) L.wrap(x, s > 0 ? 0.1 : -41.4, 0.12, 0.5, 4, 9, "white");
L.outline([[190.8, -42], [190.8, -35.4], [185.8, -30.2], [185.9, -24.8]], "warm", 2.2, false); L.outline([[185.9, -16], [185.8, -11], [190.5, -7], [190.5, 0.4]], "warm", 2.2, false); L.outline([[190.9, 20.2], [190.9, 53.6]], "warm", 2.2, false); L.outline([[191, -61.2], [191.1, -93.4]], "warm", 2.2, false);
p.save(out);
