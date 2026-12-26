// The grounds of the Taylorsville Utah Temple: walks, plazas, lawns, beds of shrubs and pansies, steps, fences and gates, lamps, benches, the sign, and the parking lot with its cars.
// Every outline, lamp, bench, step and fence is where OpenStreetMap has it, and the parking spaces fill the rows between its mapped islands and aisles. The slope is the map's own.
// The look of the fence, lamps, sign, junipers and pansies follows openly licensed photos on Wikimedia Commons. Which spaces are taken, and which shrub grows where, is typical, not recorded.
//   node --experimental-strip-types site/scripts/art/taylorsville-temple-grounds.mjs OUT.glb
import { readFileSync, writeFileSync } from "node:fs";
import { ShapeUtils, Vector2 } from "three";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { gon, inside, kit, rect, roll, smooth } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, atan2, ceil, cos, floor, hypot, max, min, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/taylorsville-temple-grounds.mjs OUT.glb");
const PLACE = new URL("../../../places/us/taylorsville/", import.meta.url), json = (f, base = PLACE) => JSON.parse(readFileSync(new URL(f, base), "utf8"));
const { hills } = json("scene.json"), { center } = json("place.json"), AT = [40.666708, -111.954272], WIDE = 111320 * cos((center[0] * PI) / 180), map = json("taylorsville-temple-grounds.json", import.meta.url);
const EAST = (AT[1] - center[1]) * WIDE, NORTH = (AT[0] - center[0]) * 111320, up = groundOf(hills), zero = up(EAST, -NORTH), ground = (x, y) => up(EAST + x, -(NORTH + y)) - zero;
const k = kit({ ground });
// The shared bar draws its sides facing inward, which gives them the wrong light, so turn them around here.
{ const bar = k.bar; k.bar = (m, ...more) => { const from = k.s.sets.get(m)?.length ?? 0; bar(m, ...more); const p = k.s.sets.get(m); for (let i = from; i < p.length; i += 9) for (let j = 3; j < 6; j++) [p[i + j], p[i + j + 3]] = [p[i + j + 3], p[i + j]]; }; }

const LAWN = ["dull #66803f", "dull #6f8a46"], WALK = "stone #cdc6b8", PALE = "stone #d9d1c1", RED = "brick #a5604a", CURB = "stone #c4beb2", ASPHALT = "dull #56575a", LINE = "paint #e8e8e4", MULCH = "dull #6b4a38", GRAVEL = "dull #a89a84", STONE = "ashlar #ddd2bf", TRIM = "stone #e8dfce", IRON = "metal #24272a", CONCRETE = "stone #a9a59d", GLOW = "lamp #ffe6bd", LETTER = "paint #5e564a";
const GREEN = ["paint #4f6b35", "paint #5d7a3c", "paint #3f5c33", "paint #75823f"], SAGE = ["paint #8a9468", "paint #9a7f4c", "paint #7b3f3a"], JUNIPER = ["paint #35502f", "paint #3f5a36"], PANSY = ["paint #5b3a8c", "paint #f2c230", "paint #7a63c4", "paint #f0a92a", "paint #4a2b63"];

// ---- Flat things, cut along the map's own land so they lie exactly on it ----

const CELL = (2 * hills.half) / (hills.across - 1), clip = (poly, side) => { const r = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], p = side(a), q = side(b); if (p >= 0) r.push(a); if (p >= 0 !== q >= 0) { const t = p / (p - q); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return r; };
/** Lays a convex piece on the land at height `h`, cut where the land bends. */
function lay(m, poly, h) {
  const X = poly.map((p) => (EAST + p[0] + hills.half) / CELL), Y = poly.map((p) => (-(NORTH + p[1]) + hills.half) / CELL), g = ([x, y]) => [(EAST + x + hills.half) / CELL, (-(NORTH + y) + hills.half) / CELL];
  for (let i = floor(min(...X)); i <= floor(max(...X)); i++) for (let j = floor(min(...Y)); j <= floor(max(...Y)); j++) {
    let c = poly; for (const s of [(p) => g(p)[0] - i, (p) => i + 1 - g(p)[0], (p) => g(p)[1] - j, (p) => j + 1 - g(p)[1]]) if (c.length) c = clip(c, s);
    if (c.length < 3) continue; const bend = (p) => 1 - (g(p)[0] - i) - (g(p)[1] - j);
    for (const s of [1, -1]) { const t = clip(c, (p) => s * bend(p)); if (t.length < 3) continue; const v = t.map((p) => { const [a, b] = [i, j].map((n, q) => n + 0.5 + (g(p)[q] - n - 0.5) * 0.9999); void a; void b; return k.on(p[0], p[1], h); }); for (let q = 1; q + 1 < v.length; q++) k.tri(m, v[0], v[q], v[q + 1]); }
  }
}
const area = (r) => r.reduce((t, [x, y], i) => { const n = r[(i + 1) % r.length]; return t + x * n[1] - n[0] * y; }, 0) / 2;
/** An outline without its repeated last corner, counterclockwise. */
const tidy = (r) => { const l = r.filter((p, i) => { const q = r[(i + 1) % r.length]; return hypot(p[0] - q[0], p[1] - q[1]) > 0.05; }); return area(l) < 0 ? l.reverse() : l; };
/** Fills any outline. With `stripes`, the material alternates in bands, as on a mown lawn. */
function fill(m, outline, h, { stripes = 0, holes = [] } = {}) {
  const r = tidy(outline), cut = holes.map((q) => tidy(q).reverse()), V = (l) => l.map((p) => new Vector2(...p)), all = [r, ...cut].flat();
  for (const t of ShapeUtils.triangulateShape(V(r), cut.map(V))) { let p = t.map((i) => all[i]); if (area(p) < 0) p = p.reverse(); if (!stripes) { lay(m, p, h); continue; } const d = (q) => (q[0] * 0.8 + q[1] * 0.6) / stripes, D = p.map(d); for (let b = floor(min(...D)); b <= floor(max(...D)); b++) { const c = clip(clip(p, (q) => d(q) - b), (q) => b + 1 - d(q)); if (c.length > 2) lay(m[((b % 2) + 2) % 2], c, h); } }
}
/** Extra spots along a line, so it can follow the land. */
const fine = (l, step = 3, closed = false) => { const r = closed ? [...l, l[0]] : l, o = []; for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < n; j++) o.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); } if (!closed) o.push(r.at(-1)); return o; };
const offsets = (l, closed) => l.map((p, i) => { const n = l.length, a = closed ? l[(i - 1 + n) % n] : l[max(0, i - 1)], b = closed ? l[(i + 1) % n] : l[min(n - 1, i + 1)], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], w = (q) => { const s = hypot(...q); return s > 1e-6 ? [-q[1] / s, q[0] / s] : null; }, s = w(u) ?? w(v) ?? [0, 0], t = w(v) ?? s, e = [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2], g = max(0.35, e[0] ** 2 + e[1] ** 2); return [e[0] / g, e[1] / g]; });
/** A band along a line. */
function band(m, line, wide, h, closed = false) { const l = fine(line, 6, closed), e = offsets(l, closed), n = l.length; for (let i = 0; i < n - (closed ? 0 : 1); i++) { const j = (i + 1) % n, q = [[i, -1], [j, -1], [j, 1], [i, 1]].map(([a, s]) => [l[a][0] + (e[a][0] * wide * s) / 2, l[a][1] + (e[a][1] * wide * s) / 2]); lay(m, area(q) < 0 ? q.reverse() : q, h); } }
/** A low wall or a curb along a line, from `low` to `high` above the land. */
function wall(m, line, wide, low, high, { closed = false, cap, over = 0.06, thick = 0.12 } = {}) {
  const l = fine(line, 4, closed), e = offsets(l, closed), n = l.length, P = (i, s, h, w = wide) => k.on(l[i][0] + (e[i][0] * w * s) / 2, l[i][1] + (e[i][1] * w * s) / 2, h);
  const run = (mm, w, a, b) => { for (let i = 0; i < n - (closed ? 0 : 1); i++) { const j = (i + 1) % n; k.quad(mm, P(i, -1, b, w), P(j, -1, b, w), P(j, 1, b, w), P(i, 1, b, w)); k.quad(mm, P(i, -1, a, w), P(j, -1, a, w), P(j, -1, b, w), P(i, -1, b, w)); k.quad(mm, P(j, 1, a, w), P(i, 1, a, w), P(i, 1, b, w), P(j, 1, b, w)); } if (!closed) for (const [i, s] of [[0, 1], [n - 1, -1]]) k.quad(mm, P(i, s, a, w), P(i, -s, a, w), P(i, -s, b, w), P(i, s, b, w)); };
  run(m, wide, low, high); if (cap) run(cap, wide + over * 2, high, high + thick);
}
const curb = (r, h = 0.24) => wall(CURB, tidy(r), 0.2, 0, h, { closed: true });

// ---- What covers the ground ----

const H = { base: 0.04, road: 0.08, walk: 0.13, line: 0.115, green: 0.18 };
fill(GRAVEL, map.site[0], H.base); fill(ASPHALT, [[-129, -74.5], [-46.5, -74.5], [-46.5, 73], [-100.5, 73.5], [-100.5, 66], [-131, 66], [-132.5, 60], [-132.5, 20], [-126, 10], [-126, -8], [-136.5, -18], [-137, -52], [-129, -52]], H.road - 0.02);
for (const r of map.roads) band(ASPHALT, r, 6.4, H.road); for (const r of map.parking) fill(ASPHALT, r, H.road + 0.005);
// Concrete between the beds around the temple, with darker joints, and the long walk that leads to its west door.
const SITE = [[-48, -59.6], [-48, 70], [-1, 63.8], [41, 62], [41, -30], [36.5, -46], [28, -57], [10, -60.6]];
fill(WALK, SITE, H.walk); fill(WALK, [[-104.5, -11.4], [-46, -11.4], [-46, 10.8], [-104.5, 10.8]], H.walk);
for (const w of map.walks) band(WALK, w, w.some(([x, y]) => x > -46 && x < 40 && y > -52 && y < 56) ? 2.4 : 2, H.walk + 0.004);
for (const w of map.walks.filter((q) => q.length > 5)) band(PALE, w, 0.5, H.walk + 0.012);
for (const w of [...map.crossings, ...map.aisles]) { const l = fine(w, 0.9); for (let i = 0; i + 1 < l.length; i++) if (i % 2 === 0) band(LINE, [l[i], [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2]], 2, H.line + 0.02); }
for (const l of map.lawns) if (abs(area(l)) > 5) { const small = abs(area(l)) < 40; fill(LAWN, l, H.green, { stripes: 2.2 }); if (small) curb(l); }
for (const g of map.gardens) { fill(MULCH, g, H.green + 0.005); curb(g); }
// Rings of paving in the round plaza by the west door, and in the small one on the north.
const PLAZA = [-44, -0.05]; for (const [r, w, m] of [[6.4, 0.5, PALE], [4.6, 0.35, RED], [9.8, 0.4, PALE]]) band(m, gon(...PLAZA, r, 44), w, H.walk + 0.02, true); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; band(PALE, [[PLAZA[0] + 4.7 * cos(a), PLAZA[1] + 4.7 * sin(a)], [PLAZA[0] + 9.6 * cos(a), PLAZA[1] + 9.6 * sin(a)]].map((p) => p), 0.14, H.walk + 0.016); }

// ---- Plants ----

/** A shrub with a lumpy top. `kind` picks its color. */
function shrub(x, y, r, high, m) { const n = 7, a = roll(x * 3 + y) * 90, g = ground(x, y) + H.green, q = (s, i) => { const o = gon(x, y, r * s, n, a); return o.map(([u, v], j) => { const f = 1 + 0.22 * (roll(x + y * 7 + j * 3 + i) - 0.5); return [x + (u - x) * f, y + (v - y) * f]; }); }; k.skin(m, [[q(0.7, 0), g], [q(1, 1), g + high * 0.38], [q(0.82, 2), g + high * 0.75], [q(0.35, 3), g + high]]); }
/** A tall slim juniper, as in the rows beside the long walk. */
function juniper(x, y, high, r = 0.42, m = JUNIPER[floor(roll(x + y) * 2)]) { const g = ground(x, y) + H.green, n = 8, ring = (s, z, i) => [gon(x, y, r * s, n, roll(x + i) * 45).map(([u, v], j) => { const f = 1 + 0.26 * (roll(x * 3 + j * 5 + i * 7) - 0.5); return [x + (u - x) * f, y + (v - y) * f]; }), g + high * z]; k.skin(m, [ring(0.62, 0.02, 0), ring(0.95, 0.12, 1), ring(0.86, 0.22, 2), ring(1, 0.34, 3), ring(0.8, 0.46, 4), ring(0.86, 0.58, 5), ring(0.6, 0.72, 6), ring(0.5, 0.82, 7), ring(0.22, 0.94, 8), ring(0.03, 1, 9)]); }
const away = (p, list) => Math.min(...list.map((q) => hypot(p[0] - q[0], p[1] - q[1])));
const near = (p, ring) => Math.min(...ring.map((a, j) => { const b = ring[(j + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l)); return hypot(a[0] + (b[0] - a[0]) * t - p[0], a[1] + (b[1] - a[1]) * t - p[1]); }));
/** Pansies in soft drifts of color along the edge of a bed. */
let flowers = 0; function pansies(ring, from, to, step = 0.5, { here = () => true, tint = 0 } = {}) {
  const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]); for (let x = min(...xs); x < max(...xs); x += step) for (let y = min(...ys); y < max(...ys); y += step) {
    const p = [x + (roll(x * 7 + y * 3) - 0.5) * step * 0.8, y + (roll(y * 5 + x * 9) - 0.5) * step * 0.8]; if (!inside(p, ring) || !here(...p)) continue; const v = near(p, ring); if (v < from || v > to) continue;
    const g = ground(...p) + H.green, h = 0.2 + 0.16 * roll(x + y * 13), r = step * 0.5, a = roll(x * 11 + y) * 72, c = PANSY[floor((sin(x * 0.55 + tint) + sin(y * 0.62 + x * 0.2) + 2 + 0.7 * roll(x * 5 + y * 17)) * 1.05) % PANSY.length], o = gon(...p, r, 5, a), q = gon(...p, r * 0.9, 5, a + 36); flowers++;
    for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; k.tri("paint #54733a", [...o[i], g + 0.02], [...o[j], g + 0.02], [...q[i], g + h * 0.8]); k.tri(c, [...q[i], g + h * 0.72], [...q[j], g + h * 0.72], [...p, g + h * 1.12]); }
  }
}
const axis = (x, y) => x < -50 && x > -104 && abs(y) < 10, shrubs = [], cones = [];
map.gardens.forEach((raw, i) => {
  const ring = tidy(raw), size = area(ring), xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), lot = min(...xs) < -52 && !axis((min(...xs) + max(...xs)) / 2, (min(...ys) + max(...ys)) / 2), big = size > 500, step = big ? 2.5 : size > 150 ? 2 : 1.5;
  let row = 0; for (let y = min(...ys) + 0.7; y < max(...ys); y += step * 0.86) { row++; for (let x = min(...xs) + (row % 2) * step * 0.5; x < max(...xs); x += step) {
    const p = [x + (roll(x * 3 + y * 5 + i) - 0.5) * step * 0.45, y + (roll(x + y * 9 + i) - 0.5) * step * 0.45]; if (!inside(p, ring) || near(p, ring) < (lot ? 0.5 : size > 60 ? 1.15 : 0.45) || away(p, map.lamps) < 0.8 || away(p, map.trees) < 1) continue;
    const drift = sin(x * 0.31 + i) + sin(y * 0.37 + i * 2), m = drift > 0.7 ? SAGE[floor(roll(floor(x / 5) + i) * 3)] : GREEN[floor(roll(floor(x / 4) + floor(y / 4) * 7 + i) * 4)], r = (0.4 + 0.3 * roll(x * 13 + y)) * (step > 2 ? 1.2 : 1); shrubs.push([...p, r]); shrub(...p, r, r * (1.2 + 0.6 * roll(y * 3)), m);
  } }
  if (!lot && size > 12) pansies(ring, 0.28, size > 60 ? 0.95 : 0.7, 0.46, { tint: i });
});
// Rows of junipers beside the long walk and around the temple, and one in every island of the parking lot.
for (const s of [-1, 1]) for (let x = -99; x < -58; x += 2.6) { const y = s > 0 ? 5.7 : -6.7, p = [x, y]; if (map.gardens.some((g) => inside(p, g) && near(p, g) > 0.5)) { cones.push(p); juniper(...p, 2.8 + 0.9 * roll(x)); } }
for (const r of [[-10.6, 31], [10.6, 31], [-19, 31.2], [19, 31.2], [-10.6, -31], [10.6, -31], [22.2, 13], [22.2, -13], [22.2, 24], [22.2, -26]]) if (map.gardens.some((g) => inside(r, g))) { cones.push(r); juniper(...r, 4, 0.55); }
/** A young tree with a rounded crown of a few lumps. */
for (const p of map.trees) { const [x, y] = p, g = ground(x, y) + H.green, m = roll(x * 7 + y) > 0.6 ? "paint #7f4a3a" : GREEN[floor(roll(x + y) * 3)]; cones.push(p); k.lathe("paint #6a5442", x, y, [[0.1, g], [0.06, g + 1.8], [0.04, g + 2.6]], 7, { cap: false }); for (const [dx, dy, z, q] of [[0, 0, 2.75, 0.95], [0.5, 0.2, 2.35, 0.62], [-0.45, 0.35, 2.45, 0.6], [0.05, -0.55, 2.3, 0.6], [0.1, 0.1, 3.5, 0.66]]) k.skin(m, Array.from({ length: 7 }, (_, i) => { const e = -PI / 2 + ((i + 0.25) / 6.5) * PI; return [gon(x + dx, y + dy, q * cos(e), 9, i * 20).map(([u, v], j) => { const f = 1 + 0.2 * (roll(x + j * 3 + i * 7 + z) - 0.5); return [x + dx + (u - x - dx) * f, y + dy + (v - y - dy) * f]; }), g + z + q * 1.05 * sin(e)]; }), { base: true }); }

// ---- Fences, gates and walls ----

const flat = (x, y, w, d, z0, z1, m, turn = 0, base) => { const g = base ?? ground(x, y); k.prism(m, rect(x, y, w, d, turn), g + z0, g + z1, { base: z0 > 0.05 }); };
/** A stone post with a pyramid cap and a sunken panel. */
function post(x, y, turn = 0, { wide = 0.85, high = 2.5, light = false } = {}) { const g = ground(x, y); flat(x, y, wide + 0.16, wide + 0.16, -0.4, 0.4, TRIM, turn); flat(x, y, wide, wide, 0.4, high, STONE, turn); flat(x, y, wide + 0.26, wide + 0.26, high, high + 0.14, TRIM, turn); k.skin(TRIM, [[rect(x, y, wide + 0.16, wide + 0.16, turn), g + high + 0.14], [rect(x, y, wide * 0.3, wide * 0.3, turn), g + high + 0.42]]); if (light) lantern(x, y, high + 0.36, 0.8); }
/** Black iron pickets with a row of rings under the top rail and a spear on each. */
function fence(line, { high = 1.85, stone = 24 } = {}) {
  const l = fine(line, 2.4); let far = 0; for (let i = 0; i < l.length; i++) {
    const a = l[i], b = l[i + 1], turn = (atan2((b ?? a)[1] - (b ? a : l[i - 1])[1], (b ?? a)[0] - (b ? a : l[i - 1])[0]) * 180) / PI; if (i !== 0 && i !== l.length - 1 && far >= stone || (i === 0 || i === l.length - 1) && !map.gates.some((q) => Math.min(...[q[0], q.at(-1)].map((e) => hypot(e[0] - a[0], e[1] - a[1]))) < 1.4)) { post(...a, turn); far = 0; } else { flat(...a, 0.09, 0.09, 0, high + 0.12, IRON, turn); flat(...a, 0.14, 0.14, high + 0.12, high + 0.18, IRON, turn); } if (!b) break; const d = hypot(b[0] - a[0], b[1] - a[1]); far += d;
    for (const [z, t] of [[0.18, 0.05], [high - 0.32, 0.05], [high - 0.1, 0.05]]) k.bar(IRON, k.on(...a, z), k.on(...b, z), 0.045, t); const n = Math.round(d / 0.24), v = 0.013;
    for (let j = 1; j < n; j++) { const p = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n], g = ground(...p), o = gon(...p, v * 1.4, 3, turn); k.skin(IRON, [[o, g + 0.12], [o, g + high]], { cap: false }); if (j % 2) { const q = gon(...p, 0.03, 3, turn); k.skin(IRON, [[q, g + high], [gon(...p, 0.002, 3), g + high + 0.12]]); } }
  }
}
for (const f of map.fence) if (f.length > 1) fence(f);
for (const g of map.gates) { const [a, b] = [g[0], g.at(-1)], l = hypot(b[0] - a[0], b[1] - a[1]), turn = (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI; for (const p of [a, b]) post(...p, turn, { wide: 1.05, high: 2.7 });
  // The gates stand open, folded back along the way through.
  if (l < 3.5) continue; const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const [p, s] of [[a, 1], [b, -1]]) { const w = min(l / 2, 4), q = [p[0] + n[0] * w + ((b[0] - a[0]) / l) * s * 0.3, p[1] + n[1] * w + ((b[1] - a[1]) / l) * s * 0.3]; for (const z of [0.2, 1.1, 1.9]) k.bar(IRON, k.on(...p, z), k.on(...q, z), 0.05, 0.06); for (let j = 0; j <= 14; j++) { const t = j / 14, e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; k.bar(IRON, k.on(...e, 0.12), k.on(...e, 1.95 + 0.4 * sin((t * PI) / 2)), 0.03); } } }
for (const w of map.wall) { const l = fine(w, 4.6); wall("stone #a39f97", w, 0.24, -0.4, 2.5, { cap: "stone #b5b1a8", over: 0.07 }); for (const [x, y] of l) flat(x, y, 0.46, 0.46, -0.4, 2.85, "stone #b0aca3", 0); }
for (const w of map.retaining) wall(STONE, w, 0.36, -0.3, 0.62, { cap: TRIM, over: 0.05 });
for (const b of map.bollards) for (const [x, y] of fine(b, 2)) { k.post(IRON, x, y, [[0.11, 0], [0.11, 0.8], [0.13, 0.84], [0.13, 0.9], [0.05, 0.98]], 8); k.post(GLOW, x, y, [[0.105, 0.68], [0.115, 0.7], [0.115, 0.78], [0.105, 0.8]], 8, { cap: false }); }

// ---- Lamps and benches ----

/** A six-sided lantern with a pointed lid, `z` above the land. */
function lantern(x, y, z, s = 1) { const g = ground(x, y) + z, r = (q) => gon(x, y, q * s, 6); k.skin(IRON, [[r(0.05), g], [r(0.16), g + 0.1 * s], [r(0.16), g + 0.15 * s]]); k.skin(GLOW, [[r(0.13), g + 0.15 * s], [r(0.2), g + 0.68 * s]], { cap: false }); for (let i = 0; i < 6; i++) k.bar(IRON, [...r(0.145)[i], g + 0.14 * s], [...r(0.215)[i], g + 0.7 * s], 0.025 * s); k.skin(IRON, [[r(0.28), g + 0.68 * s], [r(0.28), g + 0.72 * s], [r(0.15), g + 0.84 * s], [r(0.09), g + 0.88 * s], [r(0.09), g + 0.94 * s], [r(0.02), g + 1.12 * s]], { base: true }); }
for (const [x, y] of map.lamps) {
  if (x < -52 && !(abs(y) < 12)) { // The parking lot has tall poles with two flat lights.
    k.post(CONCRETE, x, y, [[0.32, 0], [0.32, 0.75], [0.28, 0.8]], 12); k.post(IRON, x, y, [[0.11, 0.8], [0.075, 7.4]], 8); for (const s of [-1, 1]) { k.bar(IRON, k.on(x, y, 7.3), k.on(x + s * 0.7, y, 7.36), 0.07); const g = ground(x, y); k.prism(IRON, rect(x + s * 1, y, 0.75, 0.42), g + 7.3, g + 7.42, { base: true }); k.prism(GLOW, rect(x + s * 1, y, 0.62, 0.32), g + 7.26, g + 7.3, { base: true }); }
  } else { k.post(IRON, x, y, [[0.24, 0.05], [0.24, 0.2], [0.17, 0.28], [0.15, 0.75], [0.1, 0.85], [0.075, 0.95], [0.055, 3.4], [0.09, 3.44], [0.09, 3.5], [0.05, 3.56]], 10); lantern(x, y, 3.54, 1.05); }
}
const ways = map.walks.flatMap((w) => fine(w, 1.5));
for (const [x, y] of map.benches) { const q = ways.reduce((t, p) => (hypot(p[0] - x, p[1] - y) < hypot(t[0] - x, t[1] - y) ? p : t)), to = atan2(q[1] - y, q[0] - x); k.bench(x, y, (to * 180) / PI + 90, { wood: "paint #3b3f42", iron: "metal #2b2e31" }); }

// ---- Steps, the way down to the garage, and planters ----

for (const s of map.steps) {
  if (s.length === 2) { const [a, b] = s, l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], count = Math.round(l / 0.4), wide = l > 5 ? 2.6 : 2.4, d = ground(...b) > ground(...a) ? 1 : -1; for (let i = 0; i < count; i++) { const t = (i + 0.5) / count, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; flat(x, y, l / count + 0.01, wide, 0, H.walk + 0.05 + (i % 2) * 0.03, i % 2 ? PALE : WALK, (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI); } void d;
    for (const q of [-1, 1]) { const e = (p, h) => k.on(p[0] + (n[0] * q * wide) / 2, p[1] + (n[1] * q * wide) / 2, h); k.bar(IRON, e(a, 0.95), e(b, 0.95), 0.05); k.bar(IRON, e(a, 0.5), e(b, 0.5), 0.035); const m = ceil(l / 1.6); for (let i = 0; i <= m; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m]; k.bar(IRON, e(p, 0), e(p, 0.97), 0.045); } } }
  else { // An open stair to the parking below, inside a low wall with a railing.
    const xs = s.map((p) => p[0]), ys = s.map((p) => p[1]), [x0, x1, y0, y1] = [min(...xs) - 1.4, max(...xs) + 1.4, min(...ys) - 1.4, max(...ys) + 1]; fill("dull #3a3937", [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], H.green + 0.02); for (let y = y0 + 0.4; y < y1 - 0.3; y += 0.4) band("stone #8c877d", [[x0 + 0.25, y], [(x0 + x1) / 2 - 0.2, y]], 0.12, H.green + 0.05); const loop = [[(x0 + x1) / 2, y1], [x1, y1], [x1, y0], [x0, y0], [x0, y1]]; wall(STONE, loop, 0.3, -0.3, 0.6, { cap: TRIM }); wall(STONE, [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], 0.25, -0.3, 0.6, { cap: TRIM });
    const r = fine(loop, 1.3); for (let i = 0; i < r.length; i++) { k.bar(IRON, k.on(...r[i], 0.7), k.on(...r[i], 1.25), 0.04); if (i + 1 < r.length) for (const z of [0.95, 1.23]) k.bar(IRON, k.on(...r[i], z), k.on(...r[i + 1], z), 0.045); } }
}
// The ring of planting in the middle of the plaza stands in a low stone wall.
{ const c = gon(...PLAZA, 2.7, 36); fill(MULCH, c, 0.5); wall(STONE, c, 0.36, 0, 0.5, { closed: true, cap: TRIM, over: 0.05, thick: 0.1 }); const g = ground(...PLAZA); for (let r = 0.5; r < 2.4; r += 0.42) for (let i = 0; i < round(r * 14); i++) { const a = (i / round(r * 14)) * 2 * PI + r, p = [PLAZA[0] + r * cos(a), PLAZA[1] + r * sin(a)], m = r < 1.1 ? PANSY[1] : r < 1.8 ? PANSY[0] : PANSY[2], o = gon(...p, 0.22, 5, a * 57); for (let j = 0; j < 5; j++) { const q = (j + 1) % 5; k.tri("paint #54733a", [...o[j], g + 0.52], [...o[q], g + 0.52], [...p, g + 0.72]); k.tri(m, [...o[j], g + 0.66], [...o[q], g + 0.66], [...p, g + 0.86 + 0.08 * roll(i)]); } } juniper(...PLAZA, 2.4, 0.5); }
function round(v) { return Math.round(v); }
for (const p of map.planters) { const r = tidy(p); wall(STONE, r, 0.3, 0, 0.55, { closed: true, cap: TRIM, over: 0.05, thick: 0.09 }); fill(MULCH, r, 0.5); const c = r.reduce((t, q) => [t[0] + q[0] / r.length, t[1] + q[1] / r.length], [0, 0]); for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) { const q = [c[0] + i * 0.55, c[1] + j * 0.5]; if (!inside(q, r) || near(q, r) < 0.25) continue; const g = ground(...q) + 0.5; k.skin(PANSY[(i + j + 10) % 5], [[gon(...q, 0.25, 6), g + 0.06], [gon(...q, 0.2, 6), g + 0.24], [gon(...q, 0.04, 6), g + 0.32]]); } }

// ---- The sign at the head of the long walk ----

const FONT = { A: "0026 2640 1232", B: "0006 0636 3645 4544 4433 0333 3342 4241 4130 3000", C: "4536 3616 1605 0501 0110 1030 3041", D: "0006 0626 2644 4442 4220 2000", E: "4000 0006 0646 0333", F: "0006 0646 0333", H: "0006 4046 0343", I: "2026", J: "4641 4130 3010 1001", L: "0600 0040", M: "0006 0623 2346 4640", N: "0006 0640 4046", O: "1030 3041 4145 4536 3616 1605 0501 0110", P: "0006 0636 3645 4544 4433 3303", R: "0006 0636 3645 4544 4433 3303 2340", S: "4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001", T: "2026 0646", U: "0601 0110 1030 3041 4146", V: "0620 2046", W: "0610 1024 2430 3046", Y: "0623 2346 2320", "-": "1333", 0: "1030 3041 4145 4536 3616 1605 0501 0110", 2: "0516 1636 3645 4544 4400 0040", 3: "0516 1636 3645 4544 4433 3342 4241 4130 3010 1001", 4: "3036 3602 0242", 6: "4536 3616 1605 0501 0110 1030 3041 4142 4233 3303", 7: "0646 4610" };
{ const x = -101.2, g = ground(x, 0) + H.green, b = (dx, y, d, w, z0, z1, m = STONE) => k.prism(m, rect(x + dx, y, d, w), g + z0, g + z1, { base: z0 > 0.05 });
  b(0, 0, 1.15, 4.9, -0.5, 0.28, TRIM); b(0, 0, 0.8, 4.3, 0.28, 0.42, TRIM); b(0, 0, 0.62, 4.1, 0.42, 1.45); b(0, 0, 0.8, 4.35, 1.45, 1.53, TRIM); b(0, 0, 0.72, 4.25, 1.53, 1.6, TRIM);
  for (const s of [-1, 1]) { b(0, s * 2.12, 0.86, 0.86, 0.28, 1.5); b(0, s * 2.12, 1.06, 1.06, 1.5, 1.62, TRIM); k.skin(TRIM, [[rect(x, s * 2.12, 0.98, 0.98), g + 1.62], [rect(x, s * 2.12, 0.5, 0.5), g + 1.78]]); for (const z of [0.72, 1.12]) for (const y of [-0.17, 0.17]) { const o = Array.from({ length: 10 }, (_, i) => [s * 2.12 + y + 0.15 * cos((i / 10) * 2 * PI), z - 0.02 + (z > 1 ? -0.03 : 0.03) + 0.15 * sin((i / 10) * 2 * PI)]); o.forEach((p, i) => { const q = o[(i + 1) % 10]; k.bar(TRIM, [x - 0.44, p[0], g + p[1]], [x - 0.44, q[0], g + q[1]], 0.04); }); } }
  const write = (text, z, high) => { const s = high / 6, gap = 1.35, wide = [...text].reduce((t, c) => t + (c === " " ? 3.2 : c === "I" ? 2.2 : 4 + gap), 0) - gap; let u = -(wide * s) / 2; for (const c of text) { if (c !== " ") for (const q of (FONT[c] ?? "").split(" ").filter(Boolean)) { const [a, e, d, f] = [...q].map(Number), v = c === "I" ? -1.5 : 0, p = (i, j) => [x - 0.325, -(u + (i + v) * s), g + z + j * s]; k.bar(LETTER, p(a, e), p(d, f), 0.022, high * 0.13); } u += (c === " " ? 3.2 : c === "I" ? 2.2 : 4 + gap) * s; } };
  write("THE CHURCH OF JESUS CHRIST", 1.18, 0.13); write("OF LATTER-DAY SAINTS", 0.98, 0.13); write("TAYLORSVILLE UTAH TEMPLE", 0.72, 0.1); write("2603 WEST 4700 SOUTH", 0.53, 0.07);
  for (let y = -4; y <= 4; y += 0.55) if (abs(y) > 2.9) shrub(x + 0.2, y, 0.42, 0.75, "paint #a5333c"); }

// ---- Parking spaces and cars ----

const PAINTS = ["#e9e9e6", "#dcdcd8", "#b9bfc3", "#7e848a", "#3b3e43", "#23262b", "#8f2226", "#1f3f74", "#a89c84", "#4d5c4a", "#f2f2ef", "#5a6b7d"];
/** A parked car: `turn` in radians is the way it faces. */
function car(x, y, turn, n) {
  const c = cos(turn), d = sin(turn), tall = roll(n * 1.7) > 0.45, truck = roll(n * 2.9) > 0.86, L = 2.2 + 0.25 * roll(n), W = 0.92, body = `paint ${PAINTS[floor(roll(n * 3.3) * PAINTS.length)]}`, P = (u, v, h) => { const q = [x + c * u - d * v, y + d * u + c * v]; return [...q, ground(...q) + H.road + h]; }, loop = (u0, u1, w, h) => [P(u0, -w, h), P(u1, -w, h), P(u1, w, h), P(u0, w, h)], put = (m, rings, o) => k.s.skin(m, rings.map((r) => r.map(([a, b, e]) => [a, e, -b])), o), hood = tall ? 1.02 : 0.86, top = truck ? 1.75 : tall ? 1.68 : 1.4, a0 = truck ? -L * 0.12 : tall ? -L * 0.94 : -L * 0.72, a1 = L * 0.4;
  put("paint #1f2123", [loop(-L * 0.96, L * 0.96, W * 0.9, 0.2), loop(-L, L, W * 0.96, 0.34)], { cap: false }); put(body, [loop(-L, L, W, 0.34), loop(-L * 1.01, L * 1.01, W * 1.02, 0.56), loop(-L, L * 0.98, W, 0.72), loop(-L * 0.985, L * 0.93, W * 0.94, hood)]);
  put("glass #2a343c", [loop(a0, a1, W * 0.92, hood - 0.02), loop(a0 + (tall ? 0.22 : 0.62), a1 - 0.62, W * 0.76, top - 0.06)], { cap: false }); put(body, [loop(a0 + (tall ? 0.16 : 0.56), a1 - 0.56, W * 0.78, top - 0.07), loop(a0 + (tall ? 0.3 : 0.7), a1 - 0.72, W * 0.7, top)]);
  for (const s of [-1, 1]) { for (const [u, v] of [[a0 + (tall ? 0.1 : 0.3), a0 + (tall ? 0.24 : 0.64)], [(a0 + a1) / 2, (a0 + a1) / 2 - 0.04], [a1 - 0.02, a1 - 0.6]]) k.bar(body, P(u, s * W * 0.93, hood - 0.02), P(v, s * W * 0.765, top - 0.05), 0.07); for (const q of [-0.72, 0.72]) k.bar("lamp #f6f2e4", P(L * 0.985, q - 0.13, 0.68), P(L * 0.985, q + 0.13, 0.68), 0.05, 0.11), k.bar("paint #9c2326", P(-L * 1.0, q - 0.12, 0.74), P(-L * 1.0, q + 0.12, 0.74), 0.04, 0.12); k.bar(body, P(a1 - 0.35, s * W, hood + 0.06), P(a1 - 0.35, s * (W + 0.17), hood + 0.08), 0.12, 0.13); }
  for (const u of [-L * 0.62, L * 0.62]) for (const s of [-1, 1]) { const w = (o, r) => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * PI; return P(u + r * cos(a), s * (W + o), 0.33 + r * sin(a)); }); for (const [o, r, m] of [[0.015, 0.34, "paint #191a1c"], [0.03, 0.2, "metal #a9adb0"]]) { const l = w(o, r); for (let i = 1; i < 9; i++) if (s < 0) k.tri(m, l[0], l[i], l[i + 1]); else k.tri(m, l[0], l[i + 1], l[i]); } }
}
let cars = 0, spaces = 0; const DEEP = 5.4, EACH = 2.75;
/** A row of spaces from spot `a` to spot `b`, on its left side. */
function row(a, b, taken = 0.5) { const l = hypot(b[0] - a[0], b[1] - a[1]), many = floor(l / EACH), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], from = (l - many * EACH) / 2; for (let i = 0; i <= many; i++) { const q = [a[0] + u[0] * (from + i * EACH), a[1] + u[1] * (from + i * EACH)]; if (hypot(q[0] + 98.4, q[1] + 51) < 6.2) continue; const e = [q[0] + n[0] * DEEP, q[1] + n[1] * DEEP]; band(LINE, [q, e], 0.12, H.line); if (i === many) break; spaces++; const c = [q[0] + (u[0] * EACH) / 2 + n[0] * (DEEP / 2), q[1] + (u[1] * EACH) / 2 + n[1] * (DEEP / 2)]; if (roll(spaces * 7.7 + 2) > taken || map.gardens.some((g) => inside(c, g))) continue; car(...c, atan2(n[1], n[0]) + (roll(spaces * 5.1) > 0.3 ? PI : 0), spaces); cars++; } }
// From the middle of each island: how wide it is, and where its spaces start and end.
for (const [x, w, y0, y1, which] of [[-86.6, 1.2, 7, 33, [-1, 1]], [-108.3, 1.5, 7, 31, [-1, 1]], [-64.7, 1.4, 7.5, 31, [-1]], [-128.3, 0.3, 7, 30, [1]], [-129.7, 1.2, -73.5, -51, [-1, 1]], [-108.6, 1.2, -75.5, -49, [-1, 1]], [-87, 1.2, -75.5, -49, [-1, 1]], [-64.6, 1.4, -75, -50, [-1]], [-143.8, 0.2, -73.5, -50, [1]]]) for (const s of which) { const X = x + 6.05 + s * w; s > 0 ? row([X, y1 + 21.4], [X, y0 + 21.4]) : row([X, y0 + 21.4], [X, y1 + 21.4]); }
row([-51, 74.4], [-98, 74.4]); row([-131, -73.2], [-50, -73.2], 0.4);

// ---- Christmas lights ----

const lift = (l, h) => l.map(([x, y]) => [x, y, h]), wrap = (x, y, r, z0, z1, turns) => Array.from({ length: turns * 7 + 1 }, (_, i) => { const t = i / (turns * 7), a = i * ((2 * PI) / 7), q = typeof r === "function" ? r(t) : r; return [x + q * cos(a), y + q * sin(a), z0 + (z1 - z0) * t]; });
for (const [i, p] of cones.entries()) { const tall = i < 28 ? 3 : 3.4; k.string(wrap(...p, (t) => 0.55 * (1 - t * 0.85) + 0.05, 0.4, tall, 5), ["warm", "white", "red", "green"][i % 4], 0.3); }
for (const [x, y] of map.lamps) if (!(x < -52 && abs(y) > 12)) k.string(wrap(x, y, 0.12, 0.3, 3.4, 6), "warm", 0.3);
for (const [i, g] of map.gardens.entries()) { const r = tidy(g), a = area(r), c = r.reduce((t, p) => [t[0] + p[0] / r.length, t[1] + p[1] / r.length], [0, 0]); if (a > 10 && a < 420 && c[0] > -104) k.string(lift([...fine(r, 4, true), r[0]], 0.42), c[0] < -52 ? (abs(c[1]) < 12 ? ["warm", "gold"][i % 2] : "white") : ["warm", "white", "blue", "multi"][i % 4]); }
for (const l of map.retaining) k.string(lift(fine(l, 4), 0.86), "warm"); for (const w of map.fence) if (w.length > 3) k.string(lift(fine(w, 4), 2.02), "white", 0.6);
{ const far = shrubs.filter(([x, y]) => x > -48 && x < 42 && y > -50 && y < 58).filter((_, i) => i % 15 === 0).slice(0, 20); for (const [i, [x, y, r]] of far.entries()) k.string(wrap(x, y, (t) => r * (1.12 - 0.8 * t * t), 0.25, r * 1.5 + 0.2, 3), ["blue", "red", "green", "purple", "gold", "multi"][i % 6], 0.28); }
// Arches of light over the long walk.
for (let i = 0; i < 6; i++) { const x = -96 + i * 7.4; for (const y of [-8.05, 8.05]) { for (const dx of [0, 0.35]) k.string(Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * PI; return [x + dx, y - 1.5 * cos(a), 0.15 + 1.5 * (j && j < 12 ? 1 : 0) + 1.55 * sin(a)]; }), "warm", 0.25); } }
k.string([...gon(...PLAZA, 2.75, 24), gon(...PLAZA, 2.75, 24)[0]].map((p) => [...p, 0.68]), "gold", 0.3);

writeFileSync(`${out}.strings.json`, JSON.stringify(k.strings)); console.log(`${cars} cars in ${spaces} spaces, ${shrubs.length} shrubs, ${flowers} pansies, ${k.strings.length} strings of light.`); for (const [m, p] of [...k.s.sets].sort((a, b) => b[1].length - a[1].length).slice(0, 12)) console.log(m, Math.round(p.length / 9));
k.save(out, { crease: 55 });
