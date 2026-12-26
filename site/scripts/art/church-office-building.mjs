// The Church Office Building in Salt Lake City: a tower of three joined shafts wrapped in fins from top to bottom, over a podium with thin piers and two wings with world maps carved on their ends.
// The plan is OpenStreetMap's and the heights come from the public 2013 laser scan. Fins, windows, piers, letters and the maps follow openly licensed photos on Wikimedia Commons.
// The land on the maps is drawn from site/public/globe.json (Natural Earth, public domain).
//   node site/scripts/art/church-office-building.mjs OUT.glb
import { readFileSync } from "node:fs";
import { rect } from "./temple-kit.mjs";
import { slcKit, widthOf } from "./slc-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, floor, hypot, max, min, round, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/church-office-building.mjs OUT.glb");
const k = slcKit(), WALL = "stone #e4ddcf", FIN = "stone #e9e2d4", SHADE = "stone #cfc7b7", LINE = "stone #a69f91", LAND = "stone #ece6d9", SEA = "stone #d3ccbd", GLASS = "glass #23282b", SPAN = "metal #57524a", DARK = "metal #26282a", ROOF = "dull #b9b5a9", SOFFIT = "stone #c9c2b4", LOW = -5;

// ---- Walls of fins ----

/** One face of the tower. Every slot between two fins holds a window and a bronze panel for each floor. */
function fins(a, b, z0, z1, many, { left = 1.35, right = 1.35, floors = 3.72, deep = 0.72, slot = 0.74, base = 2.7, crown = 2.3 } = {}) {
  const w = k.wall(WALL, a, b, z0, z1), L = w.long, pitch = L / (many - 1 + left + right), at = (i) => pitch * (left + i), lo = z0 + base, hi = z1 - crown, rows = round((hi - lo) / floors), F = (hi - lo) / rows;
  for (let i = 0; i < many; i++) { const u0 = at(i) - slot / 2, u1 = at(i) + slot / 2; for (let j = 0; j < rows; j++) { const z = lo + j * F; k.paneOn(w, GLASS, u0, u1, z, z + F * 0.62, -deep); k.slabOn(w, SPAN, u0, u1, z + F * 0.62, z + F, -deep + 0.12, -deep, "lr"); } k.quad(WALL, w.p(u0, lo, 0), w.p(u1, lo, 0), w.p(u1, lo, -deep), w.p(u0, lo, -deep)); k.quad(WALL, w.p(u0, hi, -deep), w.p(u1, hi, -deep), w.p(u1, hi, 0), w.p(u0, hi, 0)); }
  // The fins, in stone panels three floors tall with a joint between them.
  for (let i = 0; i <= many; i++) {
    const u0 = i ? at(i - 1) + slot / 2 : 0, u1 = i < many ? at(i) - slot / 2 : L;
    for (let j = 0; j < rows; j += 3) { const a0 = lo + j * F, a1 = min(hi, lo + (j + 3) * F); k.paneOn(w, FIN, u0, u1, a0, a1 - 0.07, 0); if (a1 < hi) k.paneOn(w, LINE, u0, u1, a1 - 0.07, a1, -0.02); }
    if (i) k.quad(FIN, w.p(u0, lo, -deep), w.p(u0, lo, 0), w.p(u0, hi, 0), w.p(u0, hi, -deep)); if (i < many) k.quad(FIN, w.p(u1, lo, 0), w.p(u1, lo, -deep), w.p(u1, hi, -deep), w.p(u1, hi, 0));
    // Each fin goes on as a flat rib over the panels at the foot, and stops just above the lip.
    k.slabOn(w, FIN, u0, u1, z0 + 0.42, lo, 0, -0.16, "t");
  }
  for (let i = 0; i < many; i++) k.quad(WALL, w.p(at(i) - slot / 2, lo - 0.02, -0.16), w.p(at(i) + slot / 2, lo - 0.02, -0.16), w.p(at(i) + slot / 2, lo - 0.02, 0), w.p(at(i) - slot / 2, lo - 0.02, 0));
  k.paneOn(w, WALL, 0, L, z0 + 0.42, lo, -0.16); k.quad(WALL, w.p(0, z0 + 0.42, 0), w.p(L, z0 + 0.42, 0), w.p(L, z0 + 0.42, -0.16), w.p(0, z0 + 0.42, -0.16)); k.paneOn(w, WALL, 0, L, z0, z0 + 0.42, 0); k.paneOn(w, FIN, 0, L, hi, z1, 0);
}

const N = 25.6, S = -15.9, NC = 26.9, SC = -17.2, X = [-26.8, -11.4, 10.9, 26.3], FOOT = 21.4, SIDE = 110.1, TOP = 124.6;
fins([X[0], N], [X[0], S], FOOT, SIDE, 24); fins([X[3], S], [X[3], N], FOOT, SIDE, 24);
for (const [a, b] of [[0, 1], [2, 3]]) { fins([X[a], S], [X[b], S], FOOT, SIDE, 9, a ? { left: 0.95 } : { right: 0.95 }); fins([X[b], N], [X[a], N], FOOT, SIDE, 9, a ? { right: 0.95 } : { left: 0.95 }); }
fins([X[1], SC], [X[2], SC], FOOT, TOP, 13, { left: 1.45, right: 1.45 });
// Where the middle shaft stands out from the others, and where it rises over their roofs.
for (const [y0, y1, z0] of [[SC, S, FOOT], [N, NC, 18]]) { k.quad(FIN, [X[1], y1, z0], [X[1], y0, z0], [X[1], y0, TOP], [X[1], y1, TOP]); k.quad(FIN, [X[2], y0, z0], [X[2], y1, z0], [X[2], y1, TOP], [X[2], y0, TOP]); }
fins([X[1], N], [X[1], S], SIDE - 1.9, TOP, 24, { base: 4.3, crown: 2.3 }); fins([X[2], S], [X[2], N], SIDE - 1.9, TOP, 24, { base: 4.3, crown: 2.3 });
// The north side of the middle shaft is a plain wall with a column of windows near each corner.
{
  const w = k.wall(WALL, [X[2], NC], [X[1], NC], 18, TOP), L = w.long, F = 3.78, C = [[0.95, 3.75], [L - 3.75, L - 0.95]];
  const solid = [[0, C[0][0]], [C[0][1], C[1][0]], [C[1][1], L]];
  for (const [u0, u1] of solid) for (let z = 18; z < TOP; z += F * 3) k.slabOn(w, FIN, u0, u1, z, min(TOP, z + F * 3 - 0.07), 0, -0.6, u0 ? "tb" : "ltb");
  k.paneOn(w, LINE, 0, L, 18, TOP, -0.6);
  for (const u of [5.9, 8.9, 11.15, 13.4, 16.4]) for (let z = 18; z < TOP; z += F * 3) k.paneOn(w, LINE, u - 0.03, u + 0.03, z, min(TOP, z + F * 3), 0.025);
  for (const [u0, u1] of C) { for (let z = 19.2; z < TOP - 3; z += F) { k.paneOn(w, GLASS, u0, u1, z, z + 1.75, -0.5); k.slabOn(w, WALL, u0, u1, z + 1.75, z + F, -0.18, -0.6, "lr"); } k.slabOn(w, WALL, u0, u1, TOP - 2.4, TOP, -0.02, -0.6, "lr"); k.slabOn(w, WALL, u0, u1, 18, 19.2, -0.18, -0.6, "lr"); }
}
// The underside, and the dark glass floor that the tower stands on.
k.roof(SOFFIT, [[X[0], S], [X[1], S], [X[1], SC], [X[2], SC], [X[2], S], [X[3], S], [X[3], N], [X[0], N]], FOOT, { flip: true });
{
  const r = [[X[0] + 2.6, S + 2.6], [X[3] - 2.6, S + 2.6], [X[3] - 2.6, N - 2.6], [X[0] + 2.6, N - 2.6]];
  r.forEach((a, i) => { const b = r[(i + 1) % 4], w = k.wall(GLASS, a, b, 18, FOOT); k.paneOn(w, GLASS, 0, w.long, 18, FOOT); const n = round(w.long / 1.7); for (let j = 0; j <= n; j++) k.slabOn(w, DARK, (w.long * j) / n - 0.05, (w.long * j) / n + 0.05, 18, FOOT, 0.12, 0, "tb"); for (const z of [18.1, 20.5]) k.slabOn(w, DARK, 0, w.long, z, z + 0.1, 0.1, 0, "lr"); const c = max(2, round(w.long / 7.7)); for (let j = 0; j <= c; j++) k.slabOn(w, WALL, max(0, (w.long * j) / c - 0.45), min(w.long, (w.long * j) / c + 0.45), 18, FOOT, 0.55, 0, "tb"); });
}

// ---- The roofs of the tower ----

/** A parapet with a flat top around a rectangle. */
const parapet = (x0, y0, x1, y1, low, high, wide = 0.6, m = FIN) => { const o = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], q = k.inset(o, wide); k.roof(m, o, high, { holes: [q] }); q.forEach((a, i) => { const b = q[(i + 1) % 4]; k.quad(m, [...b, low], [...a, low], [...a, high], [...b, high]); }); };
const railing = (line, z, high = 1.1) => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(l / 1.6)); for (const h of [0.35, 0.72, high]) k.bar(DARK, [...a, z + h], [...b, z + h], 0.06); for (let j = 0; j <= n; j++) { const p = [0, 1].map((q) => a[q] + ((b[q] - a[q]) * j) / n); k.bar(DARK, [...p, z], [...p, z + high], 0.07); } } };
for (const s of [-1, 1]) {
  const o = s < 0 ? X[0] : X[3], c = s < 0 ? X[1] : X[2], X0 = min(o, c), X1 = max(o, c), f = (d) => o - s * d; parapet(X0, S, X1, N, 108.2, SIDE, 0.55); k.roof(ROOF, [[X0, S], [X1, S], [X1, N], [X0, N]], 108.25);
  // The dark glass floor behind the parapet steps back at three terraces.
  const line = [[c, S + 1.1], [f(5), S + 1.1], [f(5), -11], [f(1.6), -11], [f(1.6), 4], [f(7.6), 4], [f(7.6), 10], [f(3.4), 10], [f(3.4), 11.6], [f(7.6), 11.6], [f(7.6), 23.4], [f(3), 23.4], [f(3), N - 1.1], [c, N - 1.1]], ring = s < 0 ? [...line].reverse() : line;
  k.solid(GLASS, ring, 108.25, 111.7, { top: ROOF }); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], w = k.wall(DARK, a, b, 108.2, 112); if (abs(a[0] - c) < 0.01 && abs(b[0] - c) < 0.01) return; k.slabOn(w, DARK, 0, w.long, 111.55, 112.2, 0.12, -0.3, ""); k.quad(DARK, w.p(w.long, 111.5, -0.3), w.p(0, 111.5, -0.3), w.p(0, 112.2, -0.3), w.p(w.long, 112.2, -0.3)); const n = max(1, round(w.long / 1.6)); for (let j = 0; j <= n; j++) k.slabOn(w, DARK, (w.long * j) / n - 0.05, (w.long * j) / n + 0.05, 108.25, 111.6, 0.08, 0, "tb"); });
  railing([[c, S + 0.3], [f(0.3), S + 0.3], [f(0.3), N - 0.3], [c, N - 0.3]], SIDE, 1.25);
}
parapet(X[1], SC, X[2], NC, 122.2, TOP, 0.9); k.roof(ROOF, [[X[1], SC], [X[2], SC], [X[2], NC], [X[1], NC]], 122.2);
k.box(WALL, 1.4, 20.4, 11, 9.6, 122.2, 124.95); k.box("metal #a7a9a6", 0.3, 12.8, 6.4, 5.2, 122.2, 128.3); k.box("metal #8f9290", 5.6, 11.8, 3.2, 2.6, 122.2, 125.6); for (const [x, y, w, d, h] of [[-6.5, 4, 3.2, 4.4, 1.7], [5.5, 1.5, 4, 3, 1.9], [-6, -9, 3, 3, 1.4], [6, -10, 2.4, 4, 1.5]]) k.box("metal #a7a9a6", x, y, w, d, 122.2, 122.2 + h);
for (const [x, y, h] of [[0.5, 7.5, 134.6], [-2.5, -3.5, 134.4], [8.5, 8.5, 131]]) { k.lathe("metal #c5c7c5", x, y, [[0.16, 122.2], [0.1, 128], [0.04, h]], 6); for (const z of [0.72, 0.86, 0.97]) k.bar("metal #c5c7c5", [x - 1.1, y, 122.2 + (h - 122.2) * z], [x + 1.1, y, 122.2 + (h - 122.2) * z], 0.05); }

// ---- The podium ----

const R0 = 18, RIM = 18.4, PS = -23.5, PN = 32.8, W0 = -72.1, W1 = -39.3, E0 = 39, E1 = 72.1, WS = -32.75, COL = [-32.2, -23, -13.8, -4.6, 4.6, 13.8, 23, 32.2], UNDER = 16.45, wells = [-31.2, 32.6].flatMap((x) => [-9, 0, 9, 18].map((y) => [x, y]));
const circle = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * cos((i / n) * 2 * PI), y + r * sin((i / n) * 2 * PI)]);
k.roof(ROOF, [[W0, WS], [W1, WS], [W1, PS], [E0, PS], [E0, WS], [E1, WS], [E1, PN], [W0, PN]], R0, { holes: wells.map(([x, y]) => circle(x, y, 2.1)) });
for (const [x, y] of wells) { const c = circle(x, y, 2.1), e = circle(x, y, 2.45); k.sides(WALL, e, R0, 18.35); k.roof(WALL, e, 18.35, { holes: [c] }); c.forEach((a, i) => { const b = c[(i + 1) % c.length]; k.quad(SHADE, [...b, 6], [...a, 6], [...a, 18.35], [...b, 18.35]); }); k.roof("dull #4d6138", c, 6); k.shrub(x, y, 1.3, 4, { m: "paint #48683a" }); }
{ const rim = [[W0, WS], [W1, WS], [W1, PS], [E0, PS], [E0, WS], [E1, WS], [E1, PN], [W0, PN]], q = k.inset(rim, 0.55); k.roof(WALL, rim, RIM, { holes: [q] }); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; k.quad(WALL, [...b, R0], [...a, R0], [...a, RIM], [...b, RIM]); }); }
for (const [x, y, w, d, h] of [[-45.5, -5.6, 7.5, 3.4, 1.6], [46, 3.2, 5.6, 3.6, 1.5], [51, 9, 2, 2, 1]]) k.box("metal #a7a9a6", x, y, w, d, R0, R0 + h);
/** The open front between the wings: a deep porch behind tall thin piers. */
function porch(a, b, y, back, foot, { panel = false } = {}) {
  const w = k.wall(WALL, a, b, foot, RIM), L = w.long, d = (y > 0 ? -1 : 1) * (back - y), D = -abs(d), u = (x) => (y > 0 ? a[0] - x : x - a[0]);
  k.paneOn(w, WALL, 0, L, UNDER, RIM); for (const x of [...COL]) k.paneOn(w, LINE, u(x) - 0.03, u(x) + 0.03, UNDER, RIM, 0.025); k.paneOn(w, LINE, 0, L, RIM - 0.13, RIM - 0.08, 0.025);
  k.quad(SOFFIT, w.p(0, UNDER, D), w.p(L, UNDER, D), w.p(L, UNDER, 0), w.p(0, UNDER, 0)); for (let x = 2.3; x < L; x += 2.3) k.quad(LINE, w.p(x - 0.05, UNDER - 0.02, D), w.p(x + 0.05, UNDER - 0.02, D), w.p(x + 0.05, UNDER - 0.02, -0.4), w.p(x - 0.05, UNDER - 0.02, -0.4)); for (let o = 2; o < -D; o += 2) k.quad(LINE, w.p(0, UNDER - 0.02, -o - 0.05), w.p(L, UNDER - 0.02, -o - 0.05), w.p(L, UNDER - 0.02, -o + 0.05), w.p(0, UNDER - 0.02, -o + 0.05));
  for (const x of COL) { const c = u(x); k.slabOn(w, FIN, c - 0.52, c + 0.52, LOW, UNDER, -0.08, -2.5, "tb"); k.quad(FIN, w.p(c + 0.52, LOW, -2.5), w.p(c - 0.52, LOW, -2.5), w.p(c - 0.52, UNDER, -2.5), w.p(c + 0.52, UNDER, -2.5)); for (const z of [5.6, 11]) k.slabOn(w, LINE, c - 0.53, c + 0.53, z, z + 0.05, -0.065, -2.5, ""); }
  // The dark glass wall at the back, four floors of it.
  const g = k.wall(GLASS, ...(y > 0 ? [[a[0], back], [b[0], back]] : [[a[0], back], [b[0], back]]), foot, UNDER), H = (UNDER - foot) / 4;
  for (let j = 0; j < 4; j++) { const z = foot + j * H; k.paneOn(g, GLASS, 0, L, z, z + H - 1); k.slabOn(g, SPAN, 0, L, z + H - 1, z + H, 0.1, 0, "lr"); } const n = round(L / 1.53); for (let j = 0; j <= n; j++) { const c = (L * j) / n; k.slabOn(g, DARK, max(0, c - 0.06), min(L, c + 0.06), foot - 1, UNDER, 0.25, 0, "tb"); }
  k.quad(SHADE, w.p(0, foot, 0), w.p(L, foot, 0), w.p(L, foot, D), w.p(0, foot, D)); k.quad(SHADE, w.p(0, LOW, 0), w.p(L, LOW, 0), w.p(L, foot, 0), w.p(0, foot, 0));
  if (panel) {
    // A plain wall with the name, beside the doors.
    const c = L / 2; k.slabOn(g, WALL, c - 5, c + 5, foot, UNDER, 2.4, 0, "tb"); for (let i = 1; i < 8; i++) k.paneOn(g, LINE, c - 5 + i * 1.25 - 0.025, c - 5 + i * 1.25 + 0.025, foot, UNDER, 2.42); for (const z of [foot + 5.4, foot + 11.6]) k.paneOn(g, LINE, c - 5, c + 5, z, z + 0.05, 2.42);
    const put = (z) => (x, y, o) => g.p(c + x, z + y, 2.4 + o); for (const [t, h, z] of [["THE CHURCH OF", 0.34, 10.6], ["JESUS CHRIST", 0.62, 9.6], ["OF LATTER-DAY SAINTS", 0.34, 8.95], ["OFFICE BUILDING", 0.3, 7.9]]) k.text(DARK, t, h, put(z), { deep: 0.08, thick: 0.14 });
    for (const x of [-7.4, 7.4]) for (const v of [-0.95, 0.95]) { k.slabOn(g, DARK, c + x + v - 0.9, c + x + v + 0.9, foot, foot + 2.7, 0.35, 0, "b"); k.paneOn(g, GLASS, c + x + v - 0.78, c + x + v + 0.78, foot + 0.1, foot + 2.58, 0.37); }
  }
}
porch([W1, PS], [E0, PS], PS, -15.6, -0.25); porch([E0, PN], [W1, PN], PN, 26.4, 0.95, { panel: true });
{
  // The name on the front, spread out from the second pier to the seventh.
  const words = "THE CHURCH OF JESUS CHRIST OF LATTER-DAY SAINTS   OFFICE BUILDING"; let gap = 0.2; while (widthOf(words, 0.66, { gap, thick: 0.17 }) < 45.4) gap += 0.005;
  k.text(DARK, words, 0.66, (x, y, o) => [x - 0.2, PS - 0.01 - o, 17.1 + y], { gap, thick: 0.17, deep: 0.07 });
}

// ---- The wings ----

/** The land of the world in one oval, seen from over the middle of it: outlines and the edges that are coast. */
function world(middle) {
  const A = 9.6, B = 5, ky = 0.0945, put = (lon, lat) => { const d = lon - middle; return [d * (0.0702 - 3.4e-7 * d * d) * (1 - 0.13 * (lat / 60) ** 2), (lat - 16) * ky + lat * ky * 0.16 * (d / 130) ** 2]; }, oval = Array.from({ length: 72 }, (_, i) => [A * cos((i / 72) * 2 * PI), B * sin((i / 72) * 2 * PI)]);
  const land = [], count = new Map(), key = (p) => p.map((v) => v.toFixed(3)).join(), edge = (a, b) => (key(a) < key(b) ? key(a) + key(b) : key(b) + key(a)), rim = (p) => hypot(p[0] / A, p[1] / B) > 0.9945;
  for (const c of JSON.parse(readFileSync(new URL("../../public/globe.json", import.meta.url), "utf8"))) for (const line of c) {
    let x = 0, y = 0, r = []; for (let i = 0; i < line.length; i += 2) { x += line[i]; y += line[i + 1]; const p = [round(x / 20 / 0.5) * 0.5, round(y / 20 / 0.5) * 0.5]; if (!r.length || r.at(-1)[0] !== p[0] || r.at(-1)[1] !== p[1]) r.push(p); }
    if (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop(); if (r.length < 3 || min(...r.map((p) => p[1])) < -62) continue;
    // Going around the world is no reason for a country to be cut in two.
    for (let i = 1; i < r.length; i++) { while (r[i][0] - r[i - 1][0] > 180) r[i][0] -= 360; while (r[i][0] - r[i - 1][0] < -180) r[i][0] += 360; } const m = r.reduce((t, p) => t + p[0] / r.length, 0), by = Math.round((middle - m) / 360) * 360; r = r.map(([a, b]) => put(a + by, b));
    // Cut it along the oval.
    for (let i = 0; i < 72 && r.length; i++) { const a = oval[i], b = oval[(i + 1) % 72], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), next = []; r.forEach((p, j) => { const q = r[(j + 1) % r.length], s = side(p), t = side(q); if (s >= 0) next.push(p); if (s * t < 0) next.push([0, 1].map((v) => p[v] + ((q[v] - p[v]) * s) / (s - t))); }); r = next; }
    r = r.filter((p, i) => { const q = r[(i + r.length - 1) % r.length]; return hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; }); let area = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; area += (p[0] * q[1] - q[0] * p[1]) / 2; }); if (r.length < 3 || abs(area) < 0.0012) continue; if (area < 0) r.reverse();
    land.push(r); r.forEach((p, i) => { const e = edge(p, r[(i + 1) % r.length]); count.set(e, (count.get(e) ?? 0) + 1); });
  }
  return { A, B, oval, put, middle, land, coast: land.flatMap((r) => r.map((p, i) => [p, r[(i + 1) % r.length]]).filter(([a, b]) => count.get(edge(a, b)) === 1 && !(rim(a) && rim(b)))) };
}
const west = world(-84), east = world(62);
/** The end of a wing: a great slab of stone over a dark glass floor, with a map of half the world sunk into it. */
function mapWall(a, b, map, foot) {
  const w = k.wall(WALL, a, b, foot, RIM), L = w.long, LO = 4.95, c = L / 2, m = 11.5, at = (o) => (x, z) => w.p(c + x, m + z, o), IN = -0.42, UP = -0.12;
  k.sheet(WALL, [[-c, LO - m], [c, LO - m], [c, RIM - m], [-c, RIM - m]], [map.oval], at(0)); k.sheet(SEA, map.oval, [], at(IN));
  map.oval.forEach((p, i) => { const q = map.oval[(i + 1) % map.oval.length]; k.quad(WALL, at(IN)(...q), at(IN)(...p), at(0)(...p), at(0)(...q)); });
  { const e = (f, d) => map.oval.map(([x, y]) => [x + (d * x) / map.A, y + (d * y) / map.B]).concat([[map.A + d, 0]]); k.ribbon(LINE, e(0, 0.12), 0.09, 0.02, (x, y, o) => at(0)(x, y).map((v, i) => v + w.n.concat(0)[i] * o)); }
  // The lines of longitude and latitude, every 20 degrees.
  const line = (f) => { let run = []; const flush = () => { if (run.length > 1) k.ribbon(LINE, run, 0.05, 0.012, (x, y, o) => w.p(c + x, m + y, IN + o)); run = []; }; for (let t = -1; t <= 1.0001; t += 0.05) { const p = map.put(...f(t)); if (hypot(p[0] / map.A, p[1] / map.B) < 0.995) run.push(p); else flush(); } flush(); };
  for (let g = -140; g <= 140; g += 20) line((t) => [map.middle + g, t * 80]); for (let g = -40; g <= 80; g += 20) line((t) => [map.middle + t * 160, g]);
  for (const r of map.land) k.sheet(LAND, r, [], at(UP)); for (const [p, q] of map.coast) k.quad(LAND, at(IN)(...p), at(IN)(...q), at(UP)(...q), at(UP)(...p));
  for (const u of [4.1, 8.2, 12.3, 16.4, 20.5, 24.6, 28.7]) { const x = u - c, h = abs(x) < map.A ? map.B * Math.sqrt(1 - (x / map.A) ** 2) + 0.15 : 0; for (const [z0, z1] of h ? [[LO, m - h], [m + h, RIM]] : [[LO, RIM]]) k.paneOn(w, LINE, u - 0.03, u + 0.03, z0, z1, 0.025); }
  for (const z of [9.4, 13.9]) { const h = map.A * Math.sqrt(1 - ((z - m) / map.B) ** 2) + 0.15; for (const [u0, u1] of [[0, c - h], [c + h, L]]) k.paneOn(w, LINE, u0, u1, z - 0.03, z + 0.03, 0.025); }
  // Under it, set back.
  const D = -3; k.quad(SOFFIT, w.p(0, LO, D), w.p(L, LO, D), w.p(L, LO, 0), w.p(0, LO, 0)); const n = round(L / 2.05); k.paneOn(w, GLASS, 0, L, foot, LO, D); for (let j = 0; j <= n; j++) k.slabOn(w, DARK, max(0, (L * j) / n - 0.06), min(L, (L * j) / n + 0.06), foot, LO, D + 0.15, D, "tb"); k.slabOn(w, DARK, 0, L, foot + 2.7, foot + 2.85, D + 0.12, D, "lr");
  for (const u of [0.45, 8.3, 16.4, 24.5, L - 0.45]) { k.slabOn(w, FIN, u - 0.45, u + 0.45, LOW, LO, -0.3, -1.3, "tb"); k.quad(FIN, w.p(u + 0.45, LOW, -1.3), w.p(u - 0.45, LOW, -1.3), w.p(u - 0.45, LO, -1.3), w.p(u + 0.45, LO, -1.3)); }
  k.quad(SHADE, w.p(0, foot, 0), w.p(L, foot, 0), w.p(L, foot, D), w.p(0, foot, D)); k.quad(SHADE, w.p(0, LOW, 0), w.p(L, LOW, 0), w.p(L, foot, 0), w.p(0, foot, 0));
}
/** The long side of a wing: tall slots between fins, two floors of windows in each. `open0` and `open1` are how much stays open below at each end. */
function slots(a, b, many, foot, open0, open1) {
  const w = k.wall(WALL, a, b, foot, RIM), L = w.long, pitch = L / (many + 0.5), at = (i) => pitch * (i + 0.75), LO = 4.95, hi = 16.1, lo = foot + 1.1, wide = 0.66, deep = 0.7; k.paneOn(w, FIN, 0, L, hi, RIM);
  for (let i = 0; i < many; i++) { const u0 = at(i) - wide / 2, u1 = at(i) + wide / 2, z0 = u0 < open0 || u1 > L - open1 ? LO + 0.9 : lo; for (const [p, q, m] of [[z0, 5.2, GLASS], [5.2, 7, SPAN], [7, 10.1, GLASS], [10.1, 11.9, SPAN], [11.9, hi, GLASS]]) if (q > z0) k.paneOn(w, m, u0, u1, max(p, z0), q, -deep); k.quad(WALL, w.p(u0, hi, -deep), w.p(u1, hi, -deep), w.p(u1, hi, 0), w.p(u0, hi, 0)); k.quad(WALL, w.p(u0, z0, 0), w.p(u1, z0, 0), w.p(u1, z0, -deep), w.p(u0, z0, -deep)); k.paneOn(w, WALL, u0, u1, z0 > LO ? LO : LOW, z0); k.quad(FIN, w.p(u0, z0, 0), w.p(u0, z0, -deep), w.p(u0, hi, -deep), w.p(u0, hi, 0)); k.quad(FIN, w.p(u1, z0, -deep), w.p(u1, z0, 0), w.p(u1, hi, 0), w.p(u1, hi, -deep)); }
  for (let i = 0; i <= many; i++) { const u0 = i ? at(i - 1) + wide / 2 : 0, u1 = i < many ? at(i) - wide / 2 : L, up = u1 <= open0 + 0.3 || u0 >= L - open1 - 0.3; k.paneOn(w, FIN, u0, u1, up ? LO : LOW, 10.95); k.paneOn(w, LINE, u0, u1, 10.95, 11.02, -0.02); k.paneOn(w, FIN, u0, u1, 11.02, hi); }
  // The end of the wall where the ground floor steps back.
  k.paneOn(w, WALL, open0, L - open1, LOW, LO, -0.05); if (open0) k.paneOn(w, SHADE, 0, open0, LOW, -0.4); if (open1) k.paneOn(w, SHADE, L - open1, L, LOW, foot > 0 && L > 20 ? foot : foot < 0 ? -0.4 : foot);
  for (const [u, f] of [[open0, 1], [L - open1, 0]]) if (f ? open0 : open1) { const q = [w.p(u, LOW, -1), w.p(u, LOW, 0), w.p(u, LO, 0), w.p(u, LO, -1)]; k.quad(FIN, ...(f ? q : q.reverse())); }
}
for (const [x0, x1, s, low] of [[W0, W1, -1, -0.6], [E0, E1, 1, 0]]) {
  mapWall([x0, WS], [x1, WS], s < 0 ? west : east, -0.4); mapWall([x1, PN], [x0, PN], s < 0 ? west : east, s < 0 ? -0.5 : 0.7);
  if (s < 0) { slots([x0, PN], [x0, WS], 38, low, 2.9, 2.9); slots([x1, WS], [x1, PS], 5, -0.3, 2.9, 0); } else { slots([x1, WS], [x1, PN], 38, low, 2.9, 2.9); slots([x0, PS], [x0, WS], 5, -0.3, 0, 2.9); }
  // The sides of the porches.
  k.box(FIN, s < 0 ? x1 - 0.3 : x0 + 0.3, 29.5, 0.6, 6.4, LOW, UNDER);
  for (const [y0, y1, z] of [[PS, -15.6, -0.25], [26.4, PN, 0.95]]) { const x = s < 0 ? x1 : x0, q = [[x, y0, z], [x, y1, z], [x, y1, UNDER], [x, y0, UNDER]]; k.quad(FIN, ...(s < 0 ? q : q.reverse())); }
}
// Heights above were measured from the middle of the ground around it. The map's own ground at its spot is 0.5 m higher.
k.lift(-0.5).save(out);
