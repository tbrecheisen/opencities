// Temple Square and the Main Street Plaza after the renovation that ended in 2026: gardens, walks, pools, walls, fences, monuments and pavilions.
// Flower beds, lawns, walks, pools, walls, fences, benches and pavilions stand where OpenStreetMap has them, and the ground is the map's own.
// The middle, close around the temple, isn't on the map yet, so its lawns, beds and rows of trees are typical, and so are the flowers, lamps, statues and the pavilions' fronts.
//   node site/scripts/art/temple-square.mjs west OUT.glb     (or east)
// It also writes OUT.glb.strings.json with its Christmas lights, and OUT.glb.trees.json with its trees.
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { gon, inside, kit, rect, roll, smooth } from "./temple-kit.mjs";

const [side, out] = process.argv.slice(2), { PI, abs, atan2, ceil, cos, floor, hypot, max, min, sin } = Math, TAU = 2 * PI;
if (!["west", "east"].includes(side) || !out) throw new Error("Say which half and where to save it: node site/scripts/art/temple-square.mjs west OUT.glb");
const PLACE = new URL("../../../places/us/salt-lake-city/", import.meta.url), json = (f, from = PLACE) => JSON.parse(readFileSync(new URL(f, from), "utf8"));
const { hills } = json("scene.json"), { center } = json("place.json"), map = json("temple-square.json", import.meta.url), AT = [40.77043, -111.89191], wide = 111320 * cos((center[0] * PI) / 180);
const [EAST, NORTH] = [(AT[1] - center[1]) * wide, (AT[0] - center[0]) * 111320], up = groundOf(hills), zero = up(EAST, -NORTH), ground = (x, y) => up(EAST + x, -(NORTH + y)) - zero;
const k = kit({ ground }), WEST = side === "west", mine = (x) => (WEST ? x < 49.2 : x >= 49.2), midOf = (r) => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length], ours = (r) => mine(midOf(r)[0]), trees = [];
const PAVE = "stone #cfcac0", BAND = "stone #b3ada2", EDGE = "stone #dcd8cf", GRANITE = "flood #d3d2cc", CAP = "stone #e4e1d9", IRON = "metal #24282a", WATER = "glass #3f7f9c", BRONZE = "metal #5d4a33", GOLD = "gold #e8b63e", GLASS = "glass #6d8a98";
const LAWN = ["dull #64843f", "dull #6d8d46"];

// The shared tool draws bars inside out, which gives them the wrong light.
{ const bar = k.bar; k.bar = (m, a, b, w, h = w) => bar(m, a, b, -w, h); }

// ---- Flat things, cut exactly along their outlines and laid on the land ----

/** Fills an outline, in pieces small enough to follow the slope. `m` may choose a material for each piece. */
function sheet(m, ring, h, most = 7) {
  const flat = ring.map(([x, y]) => new THREE.Vector2(x, y)); if (THREE.ShapeUtils.area(flat) < 0) flat.reverse();
  const cut = (a, b, c) => { const l = [a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)], i = l.indexOf(max(...l)); if (l[i] > most) { const [p, q, r] = [[a, b, c], [b, c, a], [c, a, b]][i], mid = p.clone().lerp(q, 0.5); cut(p, mid, r); cut(mid, q, r); return; } const n = typeof m === "function" ? m((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3) : m; k.tri(n, k.on(a.x, a.y, h), k.on(b.x, b.y, h), k.on(c.x, c.y, h)); };
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) cut(flat[a], flat[b], flat[c]);
}
const far = (p, ring) => min(...ring.map((a, j) => { const b = ring[(j + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l)); return hypot(a[0] + (b[0] - a[0]) * t - p[0], a[1] + (b[1] - a[1]) * t - p[1]); }));
const areaOf = (r) => abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
/** A raised edge of granite around a bed. */
const rim = (ring, high = 0.34, w = 0.3) => { const c = [...ring]; if (THREE.ShapeUtils.area(c.map(([x, y]) => new THREE.Vector2(x, y))) < 0) c.reverse(); const inner = k.inset(c, w); c.forEach((a, i) => { const j = (i + 1) % c.length, b = c[j], [e, f] = [inner[i], inner[j]]; if (hypot(b[0] - a[0], b[1] - a[1]) < 0.02) return; k.quad(EDGE, k.on(...a, -0.05), k.on(...b, -0.05), k.on(...b, high), k.on(...a, high)); if (hypot(e[0] - a[0], e[1] - a[1]) < w * 4 && hypot(f[0] - b[0], f[1] - b[1]) < w * 4) k.quad(CAP, k.on(...a, high), k.on(...b, high), k.on(...f, high), k.on(...e, high)); }); };

const PALETTES = [["paint #c42d55", "paint #e9e3dc", "paint #7d3f98"], ["paint #f0b92e", "paint #d8562e", "paint #f4efe6"], ["paint #8d5bc0", "paint #f1ce4e", "paint #c9d3f0"], ["paint #d64a86", "paint #f3b6cc", "paint #a4224f"], ["paint #e8e4f2", "paint #5b62b8", "paint #f2c94c"]], LEAF = ["paint #4b6d37", "paint #587a3e", "paint #6a8748", "paint #41613a"];
let nth = 0;
/** A flower bed: bands of color along its edge, then shrubs and grasses, and a small tree wherever there is room for one. */
function bed(ring, { trees: tall = true, high = 0.34 } = {}) {
  const id = nth++, colors = PALETTES[floor(roll(id * 3.7) * PALETTES.length)], xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), big = areaOf(ring); if (big < 0.8) return;
  sheet("dull #46582f", ring, high - 0.08, 6); rim(ring, high);
  const step = big > 220 ? 1.12 : 0.9; let row = 0;
  for (let x = min(...xs) + 0.3; x < max(...xs); x += step) for (let y = min(...ys) + (row++ % 2 ? step * 0.5 : 0.2); y < max(...ys); y += step) {
    const q = [x + (roll(x * 7 + y) - 0.5) * 0.4, y + (roll(y * 5 + x * 3) - 0.5) * 0.4]; if (!inside(q, ring)) continue; const v = far(q, ring); if (v < 0.5) continue;
    const g = ground(...q) + high - 0.1, luck = roll(x * 3.1 + y * 11.7);
    if (v < 2.3) { const c = colors[floor(v / 0.85) % colors.length], r = 0.36 + 0.12 * luck, h = 0.26 + 0.16 * luck, t = luck * 90; k.skin(LEAF[floor(luck * 4)], [[gon(...q, r * 0.9, 4, t), g], [gon(...q, r, 4, t), g + h * 0.7]], { cap: false }); k.skin(c, [[gon(...q, r * 1.05, 5, t), g + h * 0.6], [gon(...q, r * 0.5, 5, t), g + h * 1.2]]); }
    else if (luck < 0.34) { const r = 0.45 + 0.4 * roll(y + x * 9), h = 0.5 + 0.7 * roll(x * 2 + y), m = LEAF[floor(roll(x + y * 2) * 4)]; k.skin(roll(x * 5 + y) < 0.12 ? "paint #7b3a45" : m, [[gon(...q, r * 0.8, 6), g], [gon(...q, r, 6, 20), g + h * 0.45], [gon(...q, r * 0.6, 6), g + h * 0.9], [gon(...q, 0.05, 6), g + h]]); }
  }
  if (tall && big > 34) for (let t = 0, tries = 0; t < min(9, big / 62) && tries < 60; tries++) { const q = [min(...xs) + roll(id * 9 + tries * 1.7) * (max(...xs) - min(...xs)), min(...ys) + roll(id * 5 + tries * 2.3) * (max(...ys) - min(...ys))]; if (!inside(q, ring) || far(q, ring) < 1.6 || trees.some((o) => hypot(o[0] - q[0], o[1] - q[1]) < 5.5)) continue; trees.push([...q, 5 + 4.5 * roll(tries + id)]); t++; }
  // Christmas: a line of light around it, held up on short stakes, and green nets over some of the shrubs.
  const kind = ["gold", "green", "warm", "red", "white", "blue"][floor(roll(id * 2.9) * 6)], around = [...ring, ring[0]].map(([x, y]) => [x, y, high + 0.12]); k.string(around, kind, 0.4);
  if (big > 40) { const inner = k.inset(THREE.ShapeUtils.area(ring.map(([x, y]) => new THREE.Vector2(x, y))) < 0 ? [...ring].reverse() : ring, 1.4).filter((p) => inside(p, ring) && far(p, ring) > 0.9); if (inner.length > 2) k.string([...inner, inner[0]].map(([x, y]) => [x, y, high + 0.75]), kind === "green" ? "red" : "green", 0.4); }
}
const lawn = (ring) => { sheet(LAWN[0], ring, 0.17, 5); rim(ring, 0.2, 0.16); };

// ---- The paving, and what the map knows ----

const SQUARE = [[-152, -100], [47.2, -100], [47.2, 99.6], [-152, 99.6]], PLAZA = [[49.2, -103], [85.5, -103], [85.5, -20.8], [186, -20.8], [186, 26], [141.5, 26], [141.5, 105], [49.2, 105]];
sheet(PAVE, WEST ? SQUARE : PLAZA, 0.05, 5);
for (const r of map.lawns) if (ours(r)) lawn(r);
for (const r of map.beds) if (ours(r)) bed(r, { trees: !WEST || midOf(r)[0] < -52 });
for (const r of map.pools) if (ours(r)) { const h = r.length > 30 ? 0.42 : 0.5; sheet(WATER, r, h - 0.12, 12); rim(r, h, 0.5); if (r.length < 30) { const [x, y] = midOf(r), ys = r.map((p) => p[1]), long = max(...ys) - min(...ys); for (let t = -long / 2 + 1.2; t < long / 2 - 0.8; t += 1.4) { const g = ground(x, y + t); k.lathe("lamp #e6f3fa", x, y + t, [[0.09, g + h - 0.1], [0.13, g + h + 0.9], [0.05, g + h + 1.5], [0.01, g + h + 1.7]], 6); } } }
const walkers = map.paths.filter((r) => ours(r));
for (const r of map.walls) if (ours(r) || (WEST && r[0][0] > 40 && r[0][0] < 49)) for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), t = (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI, parts = max(1, ceil(l / 6)); if (l < 0.3 || (r.length > 3 && l < 1.5)) continue; for (let j = 0; j < parts; j++) { const x = a[0] + ((b[0] - a[0]) * (j + 0.5)) / parts, y = a[1] + ((b[1] - a[1]) * (j + 0.5)) / parts; k.slab("ashlar #cfc6b6", x, y, l / parts + 0.02, 0.7, -0.6, 3.1, t); k.slab(CAP, x, y, l / parts + 0.04, 0.95, 3.1, 3.38, t); k.slab(CAP, x, y, l / parts + 0.02, 0.86, -0.3, 0.55, t); } for (const p of [a, b]) { k.slab("ashlar #d6cebf", ...p, 1.05, 1.05, -0.5, 3.7, t); k.slab(CAP, ...p, 1.3, 1.3, 3.7, 3.95, t); } k.string([[...a, 3.55], [...b, 3.55]], "warm", 0.4); }
for (const r of map.fences) if ((ours(r) || (WEST && r[0][0] > 40 && r[0][0] < 49)) && r.length < 5) { k.fence(r, { high: 2.4, iron: IRON, stone: "ashlar #d6cebf", every: 9, bars: 0.32, postHigh: 2.9, postWide: 0.7 }); k.string(r.map(([x, y]) => [x, y, 2.5]), "warm", 0.45); }
for (const q of map.benches) if (mine(q[0])) k.bench(...q, 90 * floor(roll(q[0] + q[1]) * 4));

/** A small person of bronze on a block of granite. */
const statue = (x, y, high = 2.1, base = 1.1, m = BRONZE) => { k.slab(CAP, x, y, 1.6, 1.6, -0.2, base * 0.3); k.slab(GRANITE, x, y, 1.2, 1.2, base * 0.3, base); const g = ground(x, y) + base, s = high / 1.8; k.lathe(m, x, y, [[0.3, g], [0.27, g + 0.5 * s], [0.19, g + 1.02 * s], [0.25, g + 1.35 * s], [0.22, g + 1.48 * s], [0.08, g + 1.54 * s], [0.11, g + 1.62 * s], [0.12, g + 1.7 * s], [0.02, g + 1.8 * s]], 12); for (const q of [-1, 1]) k.bar(m, [x, y + q * 0.24, g + 1.4 * s], [x + 0.18, y + q * 0.34, g + 0.95 * s], 0.11); };
for (const q of map.statues) if (mine(q[0])) statue(...q);

// ---- Lamps along the walks ----

const lamps = [];
for (const r of walkers) { let walked = 6; for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]); for (; walked < l; walked += 15) { const t = walked / l, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], p = [a[0] + (b[0] - a[0]) * t + n[0] * 1.9, a[1] + (b[1] - a[1]) * t + n[1] * 1.9]; if (lamps.length < 95 && !lamps.some((o) => hypot(o[0] - p[0], o[1] - p[1]) < 13) && !map.beds.some((q) => inside(p, q)) && !map.pools.some((q) => inside(p, q)) && inside(p, WEST ? [[-150, -98], [-52, -98], [-52, 98], [-150, 98]] : PLAZA) && !(abs(p[0] + 103) < 41 && abs(p[1]) < 25) && !(p[0] > -142 && p[0] < -96 && p[1] < -59 && p[1] > -91)) { lamps.push(p); k.lamp(...p, { tall: 4, globes: roll(p[0]) < 0.3 ? 3 : 1 }); k.string(Array.from({ length: 13 }, (_, i) => { const e = (i / 12) * TAU * 3; return [p[0] + 0.16 * cos(e), p[1] + 0.16 * sin(e), 0.3 + (i / 12) * 2.9]; }), i % 2 ? "red" : "warm", 0.25); } } walked -= l; } }

if (WEST) {
  // ---- The middle: walks, lawns, beds and trees around the temple. Typical, not recorded. ----
  for (const [x, y, w, d] of [[0, -60, 9, 78], [0, 62, 9, 74], [-44, 0, 9, 196], [0, -27, 74, 8], [0, 27, 74, 8], [37.5, 0, 6, 196]]) sheet(BAND, rect(x, y, w, d), 0.11, 4);
  for (const x of [-40, -36, -4.6, 4.6]) for (const s of [-1, 1]) if (abs(x) < 10 || s > 0) k.path(EDGE, smooth([[x, s * 24], [x, s * 98]], 8), 0.3, 0.14, { across: 1 });
  for (const s of [-1, 1]) {
    for (const x of [-12.5, 12.5]) { lawn(rect(x, s * 48, 12, 28)); bed(rect(x, s * 48 + 17.5, 12, 4.4), { trees: false }); bed(rect(x, s * 48 - 17.5, 12, 4.4), { trees: false }); for (const q of [-9, 0, 9]) trees.push([x + (x > 0 ? 7.6 : -7.6), s * 48 + q, 7.5 + 1.5 * roll(x + q)]); }
    for (const x of [-27.5, 27.5]) { bed(rect(x, s * 47, 8, 24)); }
  }
  for (const x of [-49.5, -38.2]) for (let y = -92; y <= 92; y += 10.2) trees.push([x, y, 8 + 2.5 * roll(x + y)]);
  for (let y = -58; y <= 58; y += 11.5) { bed(rect(43.6, y, 4.2, 8.2), { trees: false }); trees.push([43.6, y, 6.5 + roll(y)]); }
  // Beds along the temple's own walls.
  for (const s of [-1, 1]) for (const x of [-13.8, -4.6, 4.6, 13.8]) bed(rect(x, s * 18.6, 7.4, 3), { trees: false, high: 0.4 }); for (const s of [-1, 1]) bed(rect(-31.6, s * 11.5, 2.6, 9), { trees: false, high: 0.4 });
  // The cedar of Lebanon that stayed through the work, and a few of the old elms by the Tabernacle.
  trees.push([18, -39, 17], [-57, 30, 18], [-57, -31, 19], [-58, 52, 16], [-59, -54, 17], [-118, 32, 14], [-96, 36, 15], [-128, -33, 15]);
  for (const x of [-7.4, 7.4]) for (const y of [-86, -72, -58, -44, -30, 34, 48, 62, 76, 90]) k.lamp(x, y, { tall: 4.2, globes: 3 }); for (const x of [-6.8, 6.8]) for (const y of [-79, -65, -51, 41, 55, 69]) k.bench(x, y, x < 0 ? 90 : -90);

  // ---- Pavilions: round-ended glass halls by the south gate, and stone entrance halls in the north ----
  for (const r of map.pavilions) {
    const [cx, cy] = midOf(r), g = ground(cx, cy), ring = THREE.ShapeUtils.area(r.map(([x, y]) => new THREE.Vector2(x, y))) < 0 ? [...r].reverse() : r, south = cy < 0, H = south ? 7.4 : 5.6, z = (h) => g + h;
    if (cx < -60 || cx > 49) { k.prism("ashlar #cdbfa8", ring, z(-0.6), z(3.6)); k.molding(CAP, ring, [[0, z(3.4)], [0.4, z(3.7)], [0.4, z(4)], [0, z(4.05)]]); k.flat("slate #8c9092", k.inset(ring, 0.1), z(4)); continue; }
    k.prism(CAP, k.inset(ring, -0.5), z(-0.8), z(0.16)); k.prism(south ? GLASS : "ashlar #d5d3cc", k.inset(ring, south ? 0.7 : 0.05), z(0.1), z(H - 0.7), { cap: false });
    // Fluted posts of granite, or tall narrow windows, along every side.
    let walked = 0; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]), t = (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI; const step = south ? 1.9 : 2.6; for (let u = step - (walked % step); u < l; u += step) { const p = [a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l]; if (south) { k.prism(GRANITE, rect(...p, 0.5, 0.62, t), z(0.1), z(H - 0.7)); k.prism(CAP, rect(...p, 0.7, 0.82, t), z(H - 1.05), z(H - 0.7)); } else if (l > 3) { const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], q = [p[0] + n[0] * 0.02, p[1] + n[1] * 0.02]; k.prism(GLASS, rect(...q, 0.95, 0.16, t), z(0.9), z(H - 1.5)); for (const s of [-0.56, 0.56]) k.prism(CAP, rect(q[0] + ((b[0] - a[0]) / l) * s, q[1] + ((b[1] - a[1]) / l) * s, 0.16, 0.34, t), z(0.7), z(H - 1.3)); } } walked += l; });
    k.molding(GRANITE, ring, [[-0.2, z(H - 0.7)], [0.15, z(H - 0.7)], [0.15, z(H - 0.35)], [0.6, z(H - 0.1)], [0.6, z(H + 0.35)], [0.1, z(H + 0.45)], [-0.3, z(H + 0.45)]]); k.flat("slate #8f9395", k.inset(ring, 0.25), z(H + 0.4));
    // A long skylight on the roof.
    const ys = ring.map((p) => p[1]), xs = ring.map((p) => p[0]), w = (max(...xs) - min(...xs)) * 0.34, d = (max(...ys) - min(...ys)) * 0.5; k.prism(CAP, rect(cx, cy, w + 0.6, d + 0.6), z(H + 0.4), z(H + 0.9)); k.skin(GLASS, [[rect(cx, cy, w, d), z(H + 0.9)], [rect(cx, cy, w * 0.1, d * 0.86), z(H + 2)]]);
    k.string([...ring, ring[0]].map(([x, y]) => [x, y, H + 0.55 + g - ground(x, y)]), "white", 0.4);
  }

  // ---- The Seagull Monument: a granite column in a round pool, with two golden gulls on its ball ----
  { const [x, y] = [-78.7, -75.4]; k.post(CAP, x, y, [[4.6, -0.2], [4.6, 0.5], [4.2, 0.5], [4.2, 0.2]], 24, { cap: false }); k.post(WATER, x, y, [[4.2, 0.36], [2, 0.37]], 24); k.slab(GRANITE, x, y, 2.6, 2.6, 0, 1.3); k.slab(CAP, x, y, 2.9, 2.9, 1.3, 1.5); k.slab(GRANITE, x, y, 1.7, 1.7, 1.5, 2.6); k.slab(CAP, x, y, 2, 2, 2.6, 2.8); k.post(GRANITE, x, y, [[0.62, 2.8], [0.5, 3], [0.44, 8.3], [0.6, 8.5], [0.7, 8.8], [0.7, 9]], 20); k.post("stone #d8d3c8", x, y, Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + (i / 8) * PI; return [0.62 * cos(a), 9.6 + 0.62 * sin(a)]; }), 18);
    const g = ground(x, y); for (const [a, h] of [[0.5, 10.3], [3.5, 10.7]]) { const c = [cos(a), sin(a)], n = [-c[1], c[0]], p = (u, v, w) => [x + c[0] * u + n[0] * v, y + c[1] * u + n[1] * v, g + h + w]; k.bar(GOLD, p(-0.55, 0, 0), p(0.5, 0, 0.18), 0.24, 0.2); k.bar(GOLD, p(0.5, 0, 0.18), p(0.78, 0, 0.24), 0.13); for (const s of [-1, 1]) for (const f of [0, 1]) { const t = [p(0.25, s * 0.08, 0.12), p(-0.1, s * 0.75, 0.5), p(-0.25, s * 0.08, 0.1)], v = [p(-0.1, s * 0.75, 0.5), p(-0.45, s * 1.35, 0.42), p(-0.25, s * 0.08, 0.1)]; k.tri(GOLD, ...(f ? t : t.reverse())); k.tri(GOLD, ...(f ? v : v.reverse())); } }
    k.string(Array.from({ length: 25 }, (_, i) => [x + 4.7 * cos((i / 24) * TAU), y + 4.7 * sin((i / 24) * TAU), 0.6]), "gold", 0.35); }
  // The Meridian Monument at the southeast corner.
  k.slab(GRANITE, 48.2, -101.6, 1, 1, -0.2, 1.1); k.slab(CAP, 48.2, -101.6, 1.2, 1.2, 1.1, 1.25);

  // ---- Christmas: a tunnel of light on the north walk, and arches on the south one ----
  for (let y = 40; y <= 88; y += 1.5) k.string(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return [-44 + 3.1 * cos(a), y, 0.2 + 3.9 * sin(a)]; }), y % 3 ? "warm" : "white", 0.22);
  for (let i = 1; i < 12; i += 1) { const a = (i / 12) * PI; k.string([[-44 + 3.1 * cos(a), 40, 0.2 + 3.9 * sin(a)], [-44 + 3.1 * cos(a), 88, 0.2 + 3.9 * sin(a)]], "warm", 0.5); }
  for (let y = -90; y <= -34; y += 8) k.string(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return [5.4 * cos(a), y, 0.2 + 5.6 * sin(a)]; }), ["warm", "red", "warm", "green"][((y + 90) / 8) % 4], 0.25);
} else {
  // ---- The plaza: a nativity of light on the reflecting pool, lanterns on the water, and trees around it ----
  const POOL = [67.5, 1], g = 0.45, glow = (list, kind = "white", every = 0.16) => k.string(list.map(([a, z]) => [POOL[0] + a * 0.35, POOL[1] + a, g + z]), kind, every);
  // A stable with a star, Mary and Joseph kneeling, and the manger between them.
  glow([[-4.2, 0], [-4.2, 3], [0, 5], [4.2, 3], [4.2, 0]], "warm"); glow([[-5, 2.6], [0, 5.3], [5, 2.6]], "gold");
  for (const s of [-1, 1]) { glow([[s * 2.4, 0], [s * 2.5, 1.1], [s * 1.8, 1.75], [s * 1.55, 2.2], [s * 1.75, 2.55], [s * 2.1, 2.4], [s * 2.15, 1.9], [s * 2.9, 1.1], [s * 3.1, 0], [s * 1.2, 0], [s * 1.8, 1.75]], s < 0 ? "blue" : "white"); }
  glow([[-0.7, 0.9], [0.7, 0.9], [0.45, 0.45], [-0.45, 0.45], [-0.7, 0.9]], "gold"); glow([[-0.6, 0], [0.5, 0.5]], "gold"); glow([[0.6, 0], [-0.5, 0.5]], "gold");
  for (let i = 0; i < 5; i++) { const p = (j, r) => { const a = PI / 2 + (j / 10) * TAU; return [r * cos(a), 7.4 + r * sin(a)]; }; glow([p(i * 2, 1.1), p(i * 2 + 4, 1.1)], "white", 0.12); } glow([[0, 6.4], [0, 5.4]], "white");
  for (let i = 0; i < 60; i++) { const a = roll(i * 3.3) * TAU, r = 0.35 + 0.6 * roll(i * 7.1), x = POOL[0] + 8.2 * r * cos(a), y = POOL[1] + 16.8 * r * sin(a), z = g + 0.1; k.string([[x - 0.12, y, z], [x + 0.12, y, z + 0.18]], "gold", 0.14); }
  for (let y = -50; y <= 52; y += 9.5) for (const x of [52.4, 83.4]) if (abs(y) > 24) trees.push([x, y, 6.5 + 2 * roll(x + y)]);
  for (let x = 92; x < 180; x += 9) for (const y of [-14, 14]) trees.push([x, y, 7 + 2.5 * roll(x * y)]);
  for (const [x, y] of [[60, -96], [76, -96], [88, 22], [100, 22]]) trees.push([x, y, 8]);
}
for (const q of map.trees) if (mine(q[0])) trees.push([...q, 8]);
k.save(out);
writeFileSync(`${out}.strings.json`, JSON.stringify(k.strings));
writeFileSync(`${out}.trees.json`, JSON.stringify(trees.map(([x, y, h]) => [+(AT[0] + y / 111320).toFixed(6), +(AT[1] + x / (111320 * cos((AT[0] * PI) / 180))).toFixed(6), +h.toFixed(1)])));
console.log(`${k.strings.length} strings, ${trees.length} trees`);
