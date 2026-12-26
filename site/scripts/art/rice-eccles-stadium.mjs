// Rice-Eccles Stadium at the University of Utah: a bowl of benches and red seats around a sunken field, a glass press tower between two towers of red sandstone, the south end that closed the bowl in 2021, and the cauldron of the 2002 Winter Olympics.
// The plan is OpenStreetMap's. The stands, towers and field come from the public 2013 laser scan. The south end and the cauldron's new spot are newer than the scan, so they follow OpenStreetMap's levels and openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/rice-eccles-stadium.mjs OUT.glb
import { slcKit } from "./slc-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, atan2, cos, floor, hypot, max, min, round, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/rice-eccles-stadium.mjs OUT.glb");
const k = slcKit(), STEP = "concrete #bdb9b0", AISLE = "concrete #d3d0c8", BENCH = "metal #c3c4c1", RED = "paint #b3212c", DARKRED = "paint #8d1823", WHITE = "metal #e6e8e8", UNDER = "metal #d5d6d3", RAIL = "metal #b9bdbf", WALL = "concrete #b5b0a5", ROCK = "ashlar #a8573f", ROCK2 = "ashlar #ad5b43", BASE = "ashlar #b9b2a4", GLASS = "glass #3d6c74", BAND = "glass #4f8790", NIGHT = "glass #2a3338", PANEL = "metal #c9cccc", DARK = "metal #3b3e40", TURF = ["dull #3f6b35", "dull #447239"], LINE = "paint #f1f1ec", FIELD = -3.4, LOW = -7;

// ---- The bowl: every row runs around the field at one distance from its wall ----

const R0 = 12, XE = 21, XW = -30, YN = 50, YS = -57;
/** The height of the stands at a distance from the field's wall, measured in the scan. The north side is a little flatter. */
const rise = (d, a) => { const n = max(0, sin(a)), e = d * (1 - 0.1 * n * n); return -1.5 + 0.462 * min(e, 28) + 0.572 * max(0, e - 28); };
/** Stops around the bowl, counterclockwise from above: a middle, a direction, and how far the rows reach there. */
const stops = []; {
  const add = (x, y, a, tag) => stops.push({ x, y, a: (a * PI) / 180, tag }), line = (x0, y0, x1, y1, a, n, tag) => { for (let i = 0; i <= n; i++) add(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, a, `${tag}${i}`); }, turn = (x, y, a0, a1, n, tag) => { for (let i = 1; i < n; i++) add(x, y, a0 + ((a1 - a0) * i) / n, `${tag}${i}`); };
  turn(XE, YS, -90, -70, 2, "sse"); add(XE, YS, -70, "se0"); turn(XE, YS, -70, -52, 2, "se"); add(XE, YS, -52, "sf0"); turn(XE, YS, -52, -34, 2, "sf"); add(XE, YS, -34, "e0"); turn(XE, YS, -34, 0, 4, "e"); line(XE, YS, XE, YN, 0, 10, "E"); turn(XE, YN, 0, 35, 4, "ne"); add(XE, YN, 35, "nf0"); turn(XE, YN, 35, 63, 3, "nf"); add(XE, YN, 63, "ng0"); turn(XE, YN, 63, 90, 3, "ng"); line(XE, YN, XW, YN, 90, 5, "N"); turn(XW, YN, 90, 117, 3, "nw"); add(XW, YN, 117, "nh0"); turn(XW, YN, 117, 145, 3, "nh"); add(XW, YN, 145, "w0"); turn(XW, YN, 145, 180, 4, "w"); line(XW, YN, XW, YS, 180, 10, "W"); turn(XW, YS, 180, 214, 4, "x"); add(XW, YS, 214, "sg0"); turn(XW, YS, 214, 232, 2, "sg"); add(XW, YS, 232, "sh0"); turn(XW, YS, 232, 250, 2, "sh"); add(XW, YS, 250, "sw0"); turn(XW, YS, 250, 270, 2, "sw"); line(XW, YS, XE, YS, 270, 5, "S");
}
const spot = (s, d, z) => [s.x + cos(s.a) * (R0 + d), s.y + sin(s.a) * (R0 + d), z], deg = (s) => (s.a * 180) / PI;
/** How far the rows go between two stops, as [from, to] in meters from the wall. The south end has only an upper deck, over an open concourse. */
function reach(a, b) {
  const m = (deg(a) + deg(b)) / 2, flat = abs(deg(a) - deg(b)) < 0.1; if (flat && (m < 1 || abs(m - 180) < 1)) return [[0, 54]]; if (flat && abs(m - 90) < 1) return [[0, 32]]; if (flat) return [[19.5, 34]];
  const q = m > 90 && m < 270 ? 180 - m : m > 180 ? m - 360 : m, u = m >= 180 && m < 270 ? -(m - 180) : q; if (u > 63) return [[0, 32]]; if (u > 35) return [[0, 40]]; if (u > -34) return [[0, 54]]; if (u > -52) return [[19.5, 34], [36, 54]]; if (u > -70) return [[19.5, 34], [36, 46.5]]; return [[19.5, 34]];
}
const TREAD = 0.84, tops = [];
for (let i = 0; i < stops.length; i++) {
  const a = stops[i], b = stops[(i + 1) % stops.length]; if (hypot(a.x - b.x, a.y - b.y) + abs(a.a - b.a) < 1e-6) continue; if (i === stops.length - 1 && abs(deg(b) + 90) > 25) continue;
  const mid = (a.a + b.a) / 2, straight = abs(a.a - b.a) < 1e-6, my = (a.y + b.y) / 2, east = straight && abs(cos(a.a) - 1) < 0.01, west = straight && abs(cos(a.a) + 1) < 0.01, south = sin(mid) < -0.55, bent = b.a < a.a - PI ? { ...b, a: b.a + 2 * PI } : b;
  // On long rows an aisle runs up between two blocks. `P(t, d, z)` goes across a block.
  const P = (t, d, z) => { const p = spot(a, d, z), q = spot(bent, d, z); return p.map((v, j) => v + (q[j] - v) * t); };
  for (const [d0, d1] of reach(a, bent)) {
    const n = round((d1 - d0) / TREAD), D = (j) => d0 + ((d1 - d0) * j) / n, Z = (j) => rise(D(j + 0.5), mid);
    for (let j = 0; j < n; j++) {
      const z = Z(j), zp = j ? Z(j - 1) : z - (d0 ? 1.1 : 0.4), e0 = D(j), e1 = D(j + 1), w = (R0 + e0) * (straight ? 0 : abs(bent.a - a.a)) + (straight ? hypot(a.x - b.x, a.y - b.y) : 0), g = min(0.3, 0.65 / max(1, w));
      k.quad(STEP, P(1, e0, zp), P(0, e0, zp), P(0, e0, z), P(1, e0, z)); k.quad(STEP, P(0, e0, z), P(0, e1, z), P(1, e1, z), P(1, e0, z));
      // The aisle's own half steps.
      for (const [t0, t1] of [[0, g], [1 - g, 1]]) { k.quad(AISLE, P(t0, e0 - 0.02, zp), P(t0, e0 - 0.02, z + 0.02), P(t1, e0 - 0.02, z + 0.02), P(t1, e0 - 0.02, zp)); k.quad(AISLE, P(t0, e0, z + 0.03), P(t0, e0 + 0.45, z + 0.03), P(t1, e0 + 0.45, z + 0.03), P(t1, e0, z + 0.03)); }
      const walk = abs(e0 - 15) < 1.1 && !south, front = d0 === 0 && j === 0; if (walk || front) continue;
      const seat = south ? (d0 < 30 ? RED : BENCH) : west ? (abs(my + 3) < 44 ? RED : BENCH) : east ? ((e0 < 27 && abs(my + 3) < 50) || abs(my + 3) < 22 ? RED : BENCH) : BENCH, s0 = e0 + 0.3, s1 = e0 + 0.66, h = z + 0.43;
      if (seat === RED) { k.quad(RED, P(g, s0, h), P(g, s1, h), P(1 - g, s1, h), P(1 - g, s0, h)); k.quad(RED, P(1 - g, s0 + 0.32, h), P(g, s0 + 0.32, h), P(g, s1 + 0.06, h + 0.46), P(1 - g, s1 + 0.06, h + 0.46)); k.quad(DARKRED, P(1 - g, s0, h - 0.14), P(g, s0, h - 0.14), P(g, s0, h), P(1 - g, s0, h)); k.quad(DARKRED, P(g, s1 + 0.07, h - 0.05), P(1 - g, s1 + 0.07, h - 0.05), P(1 - g, s1 + 0.07, h + 0.46), P(g, s1 + 0.07, h + 0.46)); }
      else { k.quad(BENCH, P(g, s0, h), P(g, s1, h), P(1 - g, s1, h), P(1 - g, s0, h)); k.quad("metal #a5a7a5", P(1 - g, s0, h - 0.09), P(g, s0, h - 0.09), P(g, s0, h), P(1 - g, s0, h)); }
    }
    // The ways in: a low wall around a dark doorway, at the walk halfway up and higher.
    if (!south && i % 2 === 0) for (const d of d1 > 45 ? [16.4, 34] : d1 > 30 ? [16.4] : []) { const w = 1.7 / max(3, (R0 + d) * (straight ? 1 : abs(bent.a - a.a)) + (straight ? hypot(a.x - b.x, a.y - b.y) - R0 - d : 0)), z = rise(d, mid), f = z - 0.35, t = f + 2.7, dt = d + 4.4; for (const [t0, t1] of [[0.5 - w, 0.5 - w + 0.022], [0.5 + w - 0.022, 0.5 + w]]) { k.quad(WALL, P(t0, d, f - 0.3), P(t0, d, t), P(t1, d, t), P(t1, d, f - 0.3)); k.quad(WALL, P(t0, d, f - 0.3), P(t0, dt, f), P(t0, dt, t), P(t0, d, t)); k.quad(WALL, P(t1, dt, f), P(t1, d, f - 0.3), P(t1, d, t), P(t1, dt, t)); k.quad(WALL, P(t0, d, t), P(t0, dt, t), P(t1, dt, t), P(t1, d, t)); } k.quad(NIGHT, P(0.5 + w, d + 1.5, f - 0.2), P(0.5 - w, d + 1.5, f - 0.2), P(0.5 - w, d + 1.5, t - 0.05), P(0.5 + w, d + 1.5, t - 0.05)); k.quad(WALL, P(0.5 - w, d + 1.2, t), P(0.5 - w, dt, t), P(0.5 + w, dt, t), P(0.5 + w, d + 1.2, t)); k.quad(WALL, P(0.5 + w, d + 1.2, t - 0.35), P(0.5 - w, d + 1.2, t - 0.35), P(0.5 - w, d + 1.2, t), P(0.5 + w, d + 1.2, t)); }
    // The edge at the top, and the white underside on slanting beams.
    const zt = Z(n - 1), zb = zt - 1.1; tops.push([a, bent, d1, zt]); k.quad(WHITE, P(0, d1, zb), P(1, d1, zb), P(1, d1, zt + 0.05), P(0, d1, zt + 0.05)); const under = (d) => rise(d, mid) - 1.25, u0 = d0 || (cos(mid) > 0.5 ? 20 : 8), parts = 5; for (let j = 0; j < parts; j++) { const e = u0 + ((d1 - u0) * j) / parts, f = u0 + ((d1 - u0) * (j + 1)) / parts; k.quad(j % 2 ? UNDER : "metal #cbccc9", P(1, e, under(e)), P(1, f, under(f)), P(0, f, under(f)), P(0, e, under(e))); }
    if (d0) k.quad(WHITE, P(1, d0, under(d0)), P(0, d0, under(d0)), P(0, d0, Z(0) - 1), P(1, d0, Z(0) - 1));
    for (const t of straight ? [0, 0.5] : [0]) { k.bar(WHITE, P(t, u0, under(u0) - 0.35), P(t, d1, under(d1) - 0.35), 0.35, 0.8); if (d0 && d0 < 30) { k.bar(WHITE, P(t, 24, LOW), P(t, 24, under(24)), 0.45); k.bar(WHITE, P(t, 33, LOW), P(t, 33, under(33)), 0.45); continue; } const outer = d1 - 2.2, inner = d1 - (d1 > 45 ? 17 : 12), zo = under(outer) - 0.6, zi = under(inner) - 0.6; k.bar(WHITE, P(t, outer, LOW), P(t, outer, zo), 0.5); k.bar(WHITE, P(t, inner, LOW), P(t, inner, zi), 0.5); if (!straight || t) { k.bar(WHITE, P(t, inner, max(zi - 9, -1)), P(t, outer, zo - 1), 0.3); } }
    // A wall under the lower rows, where people walk behind it.
    if (!d0) { const w = min(d1 - 14, cos(mid) > 0.5 ? 34 : 26); k.quad(WALL, P(0, w, LOW), P(1, w, LOW), P(1, w, under(w)), P(0, w, under(w))); }
  }
}
// The sides where a stand stops: a stepped end wall, with a railing down its edge.
for (const [tag, d0, d1, turn] of [["e0", 0, 19.5, -1], ["nf0", 40, 54, 1], ["ng0", 32, 40, 1], ["nh0", 32, 40, -1], ["w0", 40, 54, -1], ["sg0", 0, 19.5, 1], ["se0", 36, 46.5, -1], ["sw0", 36, 46.5, 1], ["sf0", 46.5, 54, -1], ["sh0", 46.5, 54, 1]]) {
  const s = stops.find((q) => q.tag === tag), n = 12, Q = (d, z) => spot(s, d, z), low = tag === "e0" || tag === "sg0" ? () => LOW : (d) => rise(d, s.a) - 1.3; for (let j = 0; j < n; j++) { const a = d0 + ((d1 - d0) * j) / n, b = d0 + ((d1 - d0) * (j + 1)) / n, q = [Q(a, low(a)), Q(b, low(b)), Q(b, rise(b, s.a) + 0.25), Q(a, rise(a, s.a) + 0.25)]; k.quad(d0 ? WHITE : WALL, ...(turn < 0 ? q : q.reverse())); for (const h of [0.6, 1.1, 1.5]) k.bar(RAIL, Q(a, rise(a, s.a) + h), Q(b, rise(b, s.a) + h), 0.05); k.bar(RAIL, Q(a, rise(a, s.a)), Q(a, rise(a, s.a) + 1.5), 0.06); }
}
// A railing of mesh along the top.
for (const [a, b, d, z] of tops) { const P = (t, h) => { const p = spot(a, d - 0.1, z + h), q = spot(b, d - 0.1, z + h); return p.map((v, j) => v + (q[j] - v) * t); }, n = max(1, round(hypot(P(0, 0)[0] - P(1, 0)[0], P(0, 0)[1] - P(1, 0)[1]) / 2)); for (const h of [0.15, 0.55, 0.95, 1.35]) k.bar(WHITE, P(0, h), P(1, h), h > 1 ? 0.08 : 0.04); for (let i = 0; i < n; i++) k.bar(WHITE, P(i / n, 0), P(i / n, 1.35), 0.07); }

// ---- The field ----
{
  const wall = stops.map((s) => spot(s, 0, 0).slice(0, 2)), cx = -3.95, cy = -2.75, yd = 0.9144, W = 24.38, H = 50 * yd, flat = (m, x0, y0, x1, y1, h) => k.quad(m, [x0, y0, FIELD + h], [x1, y0, FIELD + h], [x1, y1, FIELD + h], [x0, y1, FIELD + h]);
  // Turf from wall to wall, and out to the lower stands in the south.
  k.roof(TURF[0], [[32.6, -57], [32.6, 50], [29, 58.5], [21, 61.6], [-30, 61.6], [-38, 58.5], [-41.6, 50], [-41.6, -57], [-47, -73], [-28, -74], [21, -74], [38, -73]], FIELD); for (let i = 0; i < 20; i += 2) flat(TURF[1], cx - W, cy - H + i * 5 * yd, cx + W, cy - H + (i + 1) * 5 * yd, 0.03);
  // The red ends, and a border that is red by the ends and white in the middle.
  for (const s of [-1, 1]) { const y0 = cy + s * H, y1 = cy + s * (H + 10 * yd); flat("paint #b01f2b", cx - W, min(y0, y1), cx + W, max(y0, y1), 0.05); flat("paint #b01f2b", cx - W - 2.2, min(y1, y1 + s * 2.2), cx + W + 2.2, max(y1, y1 + s * 2.2), 0.05); flat(LINE, cx - W, min(y1, y1 - s * 0.25), cx + W, max(y1, y1 - s * 0.25), 0.09); for (const q of [-1, 1]) { const a = cx + q * W, b = cx + q * (W + 2.2), e = cy + s * 27 * yd; flat("paint #b01f2b", min(a, b), min(e, y1), max(a, b), max(e, y1), 0.05); } }
  for (const q of [-1, 1]) { const a = cx + q * W, b = cx + q * (W + 2.2); flat(LINE, min(a, b), cy - 27 * yd, max(a, b), cy + 27 * yd, 0.06); flat(LINE, a - 0.1, cy - H - 10 * yd, a + 0.1, cy + H + 10 * yd, 0.1); }
  for (let i = 0; i <= 20; i++) flat(LINE, cx - W, cy - H + i * 5 * yd - 0.07, cx + W, cy - H + i * 5 * yd + 0.07, 0.09); for (let i = 1; i < 100; i++) if (i % 5) for (const x of [-W + 0.4, -6.1, 5.5, W - 1]) flat(LINE, cx + x, cy - H + i * yd - 0.05, cx + x + 0.6, cy - H + i * yd + 0.05, 0.09);
  // Numbers every ten yards, that read from both sides, and the names in the ends.
  for (let i = 1; i < 10; i++) for (const s of [-1, 1]) { const y = cy - H + i * 10 * yd, n = String(min(i, 10 - i) * 10); [...n].forEach((c, j) => k.text(LINE, c, 1.85, (u, v, o) => [cx + s * (W - 8 + 1.85) - s * v, y + s * ((j ? 0.95 : -0.95) + u), FIELD + 0.09 + o], { deep: 0.012, thick: 0.17 })); }
  for (const [t, s] of [["UTES", 1], ["UTAH", -1]]) k.text(LINE, t, 6, (u, v, o) => [cx + s * -u, cy + s * (H + 5 * yd + 3) - s * v, FIELD + 0.09 + o], { deep: 0.012, thick: 0.24, gap: 0.42, squeeze: 1.35 });
  // A plain block letter at midfield.
  k.text(LINE, "U", 9.4, (u, v, o) => [cx - 4.7 + v, cy - u, FIELD + 0.075 + o], { deep: 0.012, thick: 0.4, squeeze: 1.1 }); k.text("paint #b01f2b", "U", 8.4, (u, v, o) => [cx - 4.2 + v, cy - u, FIELD + 0.1 + o], { deep: 0.012, thick: 0.32, squeeze: 1.1 });
  // Goalposts.
  for (const s of [-1, 1]) { const y = cy + s * (H + 10 * yd + 1.8), g = cy + s * (H + 10 * yd); k.lathe(DARKRED, cx, y, [[0.28, FIELD], [0.28, FIELD + 1.9]], 10); k.bar(WHITE, [cx, y, FIELD + 1.8], [cx, y, FIELD + 2.6], 0.16); k.bar(WHITE, [cx, y, FIELD + 2.6], [cx, g, FIELD + 3.05], 0.16); k.bar(WHITE, [cx - 2.82, g, FIELD + 3.05], [cx + 2.82, g, FIELD + 3.05], 0.14); for (const q of [-1, 1]) k.bar(WHITE, [cx + q * 2.82, g, FIELD + 3], [cx + q * 2.82, g, FIELD + 13.7], 0.11); }
  // The wall around the field, with red banners.
  for (let i = 0; i < wall.length; i++) { const s = stops[i], q = stops[(i + 1) % stops.length], d = deg(s), e = deg(q); if ((d < -34.5 || d > 213.5) && !(s.tag === "e0")) continue; if (e > 214.5 || (e < -34 && i > 5)) continue; const [a, b] = [wall[i], wall[(i + 1) % wall.length]], f = (p, h) => [...p, h], along = abs(cos(s.a)) > 0.98 && s.a === q.a; k.quad(along ? DARKRED : WALL, f(b, LOW), f(a, LOW), f(a, -1.45), f(b, -1.45)); if (along) { const t = (u, h) => { const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; p[0] -= cos(s.a) * 0.04; return [...p, h]; }; for (const [u0, u1] of [[0.06, 0.1], [0.12, 0.16], [0.84, 0.88], [0.9, 0.94]]) k.quad(LINE, t(u1, FIELD + 0.4), t(u0, FIELD + 0.4), t(u0, -1.65), t(u1, -1.65)); } for (const h of [-0.95, -0.5]) k.bar(RAIL, f(a, h), f(b, h), 0.05); }
}
// The lower stands in the south, on their own block.
{
  const x0 = -27.2, x1 = 19.9, y0 = -73.8, n = 17; for (let j = 0; j < n; j++) { const y = y0 - j * 0.86, z = -1.6 + j * 0.45, zp = j ? z - 0.45 : FIELD; k.quad(j ? STEP : DARKRED, [x1, y, zp], [x0, y, zp], [x0, y, z], [x1, y, z]); k.quad(STEP, [x0, y - 0.86, z], [x1, y - 0.86, z], [x1, y, z], [x0, y, z]); for (let i = 0; i < 6; i++) { if (j < 5 && i > 1 && i < 4) continue; const a = x0 + (i * (x1 - x0)) / 6 + 0.6, b = a + (x1 - x0) / 6 - 1.2; k.quad(BENCH, [a, y - 0.66, z + 0.43], [b, y - 0.66, z + 0.43], [b, y - 0.3, z + 0.43], [a, y - 0.3, z + 0.43]); k.quad("metal #a5a7a5", [b, y - 0.3, z + 0.34], [a, y - 0.3, z + 0.34], [a, y - 0.3, z + 0.43], [b, y - 0.3, z + 0.43]); } }
  for (const [x, f] of [[x0, 1], [x1, 0]]) { const q = [[x, y0, LOW], [x, y0 - n * 0.86, LOW], [x, y0 - n * 0.86, -1.6 + (n - 1) * 0.45], [x, y0, -1.6]]; k.quad(WALL, ...(f ? q.reverse().reverse().map((v) => v) : q.reverse())); } k.box(DARKRED, -3.7, -74.4, 14, 1.6, -1.2, 0.9); k.box(NIGHT, -3.7, -73.95, 9, 1, FIELD, -1.3);
  // The open concourse behind and beside them, with a floor, glass boxes and a ribbon of lights over it.
  k.roof(WALL, [[-27.2, -88.2], [19.9, -88.2], [34, -86], [46, -78], [58, -88], [44, -106], [20, -112], [-30, -112], [-54, -106], [-68, -88], [-55, -78], [-42, -86]], 5.6); k.sides(WALL, [[-27.2, -88.2], [-42, -86], [-55, -78], [-68, -88], [-54, -106], [-30, -112], [20, -112], [44, -106], [58, -88], [46, -78], [34, -86], [19.9, -88.2]], LOW, 5.6);
  const front = stops.filter((s) => deg(s) <= -34 || deg(s) >= 214), ring = [...front.filter((s) => deg(s) > 200), ...front.filter((s) => deg(s) < 0)]; for (let i = 0; i + 1 < ring.length; i++) { const f = (s, d, z) => spot(s, d, z), [a, b] = [ring[i], ring[i + 1]]; k.quad("neon #d2222f", f(b, 19.35, 6.1), f(a, 19.35, 6.1), f(a, 19.35, 7.2), f(b, 19.35, 7.2)); for (const h of [7.7, 8.2]) k.bar(RAIL, f(a, 19.4, h), f(b, 19.4, h), 0.05); }
}

// ---- The south building, and the big screen ----
{
  const roofs = [[29.4, -120.2], [28.7, -112], [26, -106], [22, -103], [-30, -103], [-33.5, -107], [-34.5, -112.2], [-35.8, -120.9]], south = [[-28.7, -123.8], [-20.6, -125.9], [-12.3, -127.2], [-4, -127.6], [4.7, -127.1], [13.3, -125.8], [21.8, -123.5]], big = [...south, ...roofs], inner = k.inset(big, 2.2), mid = k.inset(big, 0.5);
  k.solid(BASE, inner, LOW, 7.4, { top: WALL }); k.solid(WHITE, mid, 7.4, 8.6, { base: true }); k.solid(NIGHT, inner, 8.6, 14.9, { top: WALL }); k.solid(WHITE, big, 14.9, 16.2, { top: "dull #dcdcd6", base: true });
  inner.forEach((a, i) => { const b = inner[(i + 1) % inner.length], w = k.wall(BASE, a, b, LOW, 7.4), n = max(1, round(w.long / 1.6)); if (a[1] > -104 && b[1] > -104) return; k.slabOn(w, NIGHT, 0.6, w.long - 0.6, 1, 6.2, 0.06); for (let j = 0; j <= n; j++) { const u = max(0.05, min(w.long - 0.05, (w.long * j) / n)); k.slabOn(w, "metal #8d9294", u - 0.05, u + 0.05, 8.6, 14.9, 0.14, 0, "tb"); } for (const z of [10.2, 13.2]) k.slabOn(w, "metal #8d9294", 0, w.long, z, z + 0.1, 0.12, 0, "lr"); }); mid.forEach((a, i) => { const b = mid[(i + 1) % mid.length]; if (a[1] > -104 && b[1] > -104) return; const n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (const h of [9.1, 9.7]) k.bar(RAIL, [...a, h], [...b, h], 0.05); for (let j = 0; j < n; j++) { const p = [0, 1].map((q) => a[q] + ((b[q] - a[q]) * j) / n); k.bar(RAIL, [...p, 8.6], [...p, 9.7], 0.05); } });
  // The long one-story wings beside it.
  for (const s of [-1, 1]) { const x = (v) => (s > 0 ? v : -9 - v), r = [[x(28), -119], [x(28), -110], [x(50), -101], [x(60), -92], [x(66), -97.5], [x(55), -108]], q = s > 0 ? [...r].reverse() : r; k.solid(BASE, q, LOW, 7, { top: WALL }); k.solid(WHITE, k.inset(q, -0.4), 7, 8, { base: true, top: WALL }); }
  // The screen: red frame, dark picture toward the field, a letter and the name toward the street.
  const X = -5, y0 = -106.6, y1 = -109.4, z0 = 18, z1 = 37.4, w = 38.2; for (const x of [-20, -10, 0, 10]) k.box(WHITE, x, -108, 0.9, 1.8, 15, z0); k.box("metal #a3a9ad", X, -108, w, 2.8, z0, z1); k.box(DARKRED, X, -108, w + 0.3, 3.1, z1 - 3, z1 + 0.4); const N = k.wall(WHITE, [X + w / 2, y0], [X - w / 2, y0], z0, z1), S = k.wall(WHITE, [X - w / 2, y1], [X + w / 2, y1], z0, z1);
  k.slabOn(N, DARKRED, 0, w, z0, z1 - 3, 0.12); k.slabOn(N, "neon #27435e", 4.6, w - 4.6, z0 + 1.7, z1 - 3.4, 0.25); k.text("neon #dfe6ee", "UTAH", 6.2, (x, y, o) => N.p(w / 2 + x, z0 + 5.6 + y, 0.26 + o), { thick: 0.22, deep: 0.05 }); k.text(LINE, "RICE-ECCLES STADIUM", 1.3, (x, y, o) => N.p(w / 2 + x, z1 - 2 + y, 0.18 + o), { deep: 0.1 }); k.text(LINE, "RICE-ECCLES STADIUM", 1.6, (x, y, o) => S.p(w / 2 + x, z1 - 2.1 + y, 0.18 + o), { deep: 0.12, gap: 0.34 });
  k.text("paint #262b33", "U", 13.4, (x, y, o) => S.p(w / 2 + x, z0 + 1 + y, o), { thick: 0.42, deep: 0.1, squeeze: 1.02 }); k.text(LINE, "U", 12.8, (x, y, o) => S.p(w / 2 + x, z0 + 1.3 + y, 0.1 + o), { thick: 0.38, deep: 0.06, squeeze: 1.02 }); k.text(DARKRED, "U", 12, (x, y, o) => S.p(w / 2 + x, z0 + 1.7 + y, 0.16 + o), { thick: 0.33, deep: 0.1, squeeze: 1.02 });
}

// ---- The press tower between two towers of red stone ----

const curve = [[-95.2, 43], [-102.1, 43.6], [-103.2, 39.2], [-104.3, 34.2], [-105.2, 29.3], [-106.1, 24.4], [-107, 18.3], [-107.5, 12.3], [-107.9, 6.3], [-108.1, -2.5], [-107.9, -11.2], [-107.5, -17.3], [-107, -23.5], [-106.3, -29.3], [-105.3, -36], [-103.7, -44.5], [-102.1, -50.4], [-95.2, -49.6]], P0 = 29.3, P1 = 43.3;
{
  const back = [[-85.6, -45.6], [-85.6, 39.4], [-90.3, 39.4], [-90.3, 46.3], [-95.2, 46.3]], all = [...curve, [-95.2, -52.8], [-90.6, -52.8], [-90.6, -45.6], ...back]; k.roof("dull #e4e5e1", all, P1); k.roof(WHITE, all, P0, { flip: true });
  // The street side: five bands of glass between white rails, on a slow curve.
  for (let i = 0; i + 1 < curve.length; i++) {
    const w = k.wall(GLASS, curve[i], curve[i + 1], P0, P1), L = w.long, n = max(1, round(L / 1.5)); k.slabOn(w, WHITE, -0.05, L + 0.05, P0, P0 + 1.1, 0.35); k.slabOn(w, WHITE, -0.05, L + 0.05, P1 - 0.7, P1 + 0.25, 0.5); k.quad(WHITE, w.p(0, P0, 0.35), w.p(0, P0, -1), w.p(L, P0, -1), w.p(L, P0, 0.35));
    for (let r = 0; r < 8; r++) { const z = P0 + 1.1 + (r * (P1 - P0 - 1.8)) / 8, h = (P1 - P0 - 1.8) / 8; k.paneOn(w, r % 2 ? BAND : GLASS, 0, L, z, z + h, 0); k.slabOn(w, WHITE, 0, L, z - 0.06, z + 0.06, r % 2 ? 0.1 : 0.24, 0, "lr"); } for (let j = 0; j <= n; j++) k.slabOn(w, "metal #56686c", max(0, (L * j) / n - 0.05), min(L, (L * j) / n + 0.05), P0 + 1.1, P1 - 0.7, 0.09, 0, "tb");
  }
  // The side toward the field: strips of windows, white panels, two names, and a balcony with seats.
  const f = k.wall(PANEL, [-85.6, -45.6], [-85.6, 39.4], P0, P1), L = f.long; k.paneOn(f, PANEL, 0, L, P0, P1); for (const [z0, z1] of [[31.4, 33.1], [34.7, 36.4], [39.6, 41.6]]) { k.slabOn(f, NIGHT, 0.6, L - 0.6, z0, z1, 0.05); for (let j = 1; j < 42; j++) k.slabOn(f, PANEL, (L * j) / 42 - 0.07, (L * j) / 42 + 0.07, z0, z1, 0.12, 0.05, "tb"); k.slabOn(f, WHITE, 0, L, z1, z1 + 0.18, 0.3); }
  k.slabOn(f, PANEL, 33, 48, 36.7, 39.5, 0.35); k.text(DARKRED, "RICE-ECCLES STADIUM", 1.15, (x, y, o) => f.p(65 + x, 37.6 + y, 0.12 + o), { deep: 0.1 }); k.text(DARKRED, "THE UNIVERSITY OF UTAH", 1.15, (x, y, o) => f.p(15.5 + x, 37.6 + y, 0.12 + o), { deep: 0.1 }); k.slabOn(f, WHITE, 0, L, P1 - 0.8, P1 + 0.3, 0.25);
  for (let j = 0; j < 4; j++) { k.slabOn(f, STEP, 0, L, 27.2 + j * 0.45, 27.7 + j * 0.45, 4 - j * 0.9, 0); for (let i = 0; i < 12; i++) k.slabOn(f, RED, (L * i) / 12 + 0.5, (L * (i + 1)) / 12 - 0.5, 27.7 + j * 0.45, 28.5 + j * 0.45, 3.7 - j * 0.9, 3.3 - j * 0.9); } for (const h of [28.2, 28.8]) k.bar(RAIL, f.p(0, h, 4), f.p(L, h, 4), 0.06); k.slabOn(f, WHITE, 0, L, 26.4, 27.3, 4.1, 0);
  // Its two ends, with louvers.
  for (const [a, b, c] of [[[-90.6, -45.6], [-85.6, -45.6], 0], [[-90.6, -52.8], [-90.6, -45.6], 1], [[-95.2, -52.8], [-90.6, -52.8], 1], [[-85.6, 39.4], [-90.3, 39.4], 0], [[-90.3, 39.4], [-90.3, 46.3], 1], [[-90.3, 46.3], [-95.2, 46.3], 1]]) { const w = k.wall(PANEL, a, b, P0, P1); k.paneOn(w, PANEL, 0, w.long, P0 - (c ? 3 : 0), P1); for (let z = 30.2; z < 43; z += 0.75) k.slabOn(w, "metal #aeb2b3", 0, w.long, z, z + 0.05, 0.04, 0, "lr"); if (c) for (const z of [31.6, 34.6, 37.6, 40.6]) k.slabOn(w, "metal #7a8084", w.long * 0.55, w.long * 0.9, z, z + 1.9, 0.09); k.slabOn(w, WHITE, 0, w.long, P1 - 0.3, P1 + 0.3, 0.15); }
  // White steel under the glass: tall posts, beams across, and braces that spread like branches.
  const line = curve.slice(1, -1), at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const on = (t, into) => { const v = t * at.at(-1); let i = 1; while (i < line.length - 1 && at[i] < v) i++; const q = (v - at[i - 1]) / (at[i] - at[i - 1]), [a, b] = [line[i - 1], line[i]]; return [a[0] + (b[0] - a[0]) * q + into, a[1] + (b[1] - a[1]) * q]; };
  const n = 11, T = (i) => 0.035 + (0.93 * i) / n; for (const [into, r] of [[2, 0.55], [11, 0.5]]) { for (let i = 0; i <= n; i++) { k.bar(WHITE, [...on(T(i), into), LOW], [...on(T(i), into), P0], r); if (into > 5) k.bar(WHITE, [...on(T(i), 2), 20.5], [...on(T(i), into), 20.5], 0.35); if (into > 5) k.bar(WHITE, [...on(T(i), 2), 7.5], [...on(T(i), into), 20.5], 0.3); } for (const z of [7.4, 20.6, 28.4]) for (let i = 0; i < n; i++) k.bar(WHITE, [...on(T(i), into), z], [...on(T(i + 1), into), z], 0.42); for (let i = 0; i < n; i++) { const a = on(T(i), into), b = on(T(i + 1), into), up = i % 2, q = (p, r, z0, z1) => k.bar(WHITE, [...p, z0], [...r, z1], 0.36); if (i === 5 || into > 5) continue; q(up ? a : b, up ? b : a, 20.6, 28.4); q(up ? b : a, up ? a : b, 7.4, 20.6); q(up ? a : b, up ? b : a, 1.8, 7.4); } }
  for (let i = 0; i + 1 < line.length; i++) { const w = k.wall(WALL, line[i], line[i + 1], LOW, 1.8); if (abs(line[i][1] + 2.5) < 5) continue; k.slabOn(w, WALL, 0, w.long, LOW, 1.8, -1.2, -2.2); } k.quad(WALL, [-95, -49, LOW], [-95, -49, 20], [-95, 42, 20], [-95, 42, LOW]);
}
/** A tower of red stone with a pale foot, a letter toward the street and a column of dark windows in a groove on one end. */
function tower(ring, top, foot, groove, { letter = true, face = 0 } = {}) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], w = k.wall(ROCK, a, b, LOW, top), L = w.long; if (groove !== i) { k.paneOn(w, BASE, 0, L, LOW, foot); for (let z = foot; z < top; z += 3.1) k.paneOn(w, round(z / 3.1) % 3 ? ROCK : ROCK2, 0, L, z, min(top, z + 3.1)); }
    else { const u0 = L * 0.36, u1 = L * 0.74; for (const [p, q] of [[0, u0], [u1, L]]) { k.paneOn(w, BASE, p, q, LOW, foot); k.paneOn(w, ROCK, p, q, foot, top); } k.quad(ROCK2, w.p(u0, LOW, 0), w.p(u0, LOW, -0.9), w.p(u0, top, -0.9), w.p(u0, top, 0)); k.quad(ROCK2, w.p(u1, LOW, -0.9), w.p(u1, LOW, 0), w.p(u1, top, 0), w.p(u1, top, -0.9)); k.paneOn(w, ROCK2, u0, u1, LOW, top, -0.9); for (let z = foot - 3.4; z < top - 8; z += 5) { k.slabOn(w, NIGHT, u0 + 0.1, u1 - 0.1, z, z + 3.5, -0.8, -0.9); k.slabOn(w, "metal #8c5a48", u0 + 0.1, u1 - 0.1, z + 1.7, z + 1.85, -0.74, -0.8); } }
    k.slabOn(w, ROCK2, 0, L, top - 0.5, top + 0.02, 0.06, 0); if (letter && i === face) { k.text("metal #a9adb0", "U", 6, (x, y, o) => w.p(L / 2 + x, top - 10 + y, o), { thick: 0.36, deep: 0.5, squeeze: 1.08 }); }
  }); k.roof(ROCK2, ring, top);
}
tower([[-102.3, -50.2], [-99.1, -63.9], [-95, -63], [-95.2, -48.8]].map(([x, y], i) => (i === 0 ? [-102.5, -50.4] : i === 1 ? [-99.2, -64] : [x, y])), 53.4, 4.6, 1); tower([[-99.4, 57.3], [-102.5, 43.7], [-95.2, 42], [-95, 56.4]], 53.4, 4.6, 3); tower([[89.4, 52.2], [92.8, 50.9], [97.4, 63.6], [94, 64.9]], 34.9, 6.2, 0, { letter: false });
// The small landings between the glass and the stone.
for (const y of [-47.4, 41.4]) k.box(WHITE, -106.2, y, 5, 6, 26.2, 26.9);

// ---- Lights ----

/** A rack of floodlights on two posts. `face` is the way it shines, 1 for east. */
const rack = (x, y, foot, z, face) => { for (const s of [-1, 1]) { k.bar(WHITE, [x, y + s * 2.6, foot], [x + face * 0.8, y + s * 4, z + 0.6], 0.32); k.bar(WHITE, [x - face * 2.2, y + s * 2.6, foot], [x + face * 0.8, y + s * 4, z + 0.6], 0.22); } for (let r = 0; r < 4; r++) { k.bar(WHITE, [x + face * 0.8, y - 5.6, z + r * 0.95], [x + face * 0.8, y + 5.6, z + r * 0.95], 0.18); for (let i = 0; i < 12; i++) { const Y = y - 5.2 + i * 0.945, Z = z + 0.2 + r * 0.95; k.box("metal #c9cdce", x + face * 0.95, Y, 0.4, 0.72, Z, Z + 0.66); const X = x + face * 1.17, q = [[X, Y - 0.3, Z + 0.06], [X, Y + 0.3, Z + 0.06], [X, Y + 0.3, Z + 0.6], [X, Y - 0.3, Z + 0.6]]; k.quad("lamp #fff8e6", ...(face > 0 ? q : q.reverse())); } } };
for (const y of [-42, -4, 35]) { rack(-88.5, y, P1, 46.6, 1); rack(81, y, 21.4, 29.2, -1); }
/** A tall white mast at the rim, with a pair of lamps. */
const mast = (x, y, top) => { k.lathe(WHITE, x, y, [[0.34, LOW], [0.3, 12], [0.2, top]], 8); for (const [z, w] of [[top - 0.3, 1.5], [top - 3.2, 1]]) { k.box("metal #d5d8d8", x, y, w, 1.1, z, z + 0.55); k.box("lamp #fff4dc", x, y, w * 0.8, 0.9, z - 0.08, z); } };
for (const [cx, cy, d, list, top] of [[XE, YS, 55, [-33, -17], 41], [XE, YN, 55, [34, 17], 41], [XW, YN, 55, [146, 163], 41], [XW, YS, 55, [213, 197], 41], [XE, YS, 47.4, [-53, -69], 36], [XW, YS, 47.4, [233, 249], 36], [XE, YN, 41, [36.5, 61], 33], [XW, YN, 41, [143.5, 119], 33]]) for (const a of list) mast(cx + (R0 + d) * cos((a * PI) / 180), cy + (R0 + d) * sin((a * PI) / 180), top);

// ---- The cauldron of 2002, on its new pedestal at the southwest corner ----
{
  const x = -106.5, y = -97, g = -2.2, H0 = g + 10.7, H1 = g + 32.6, turn = 0.62, tri = (z, r, a) => [0, 1, 2].map((i) => { const q = a + (i * 2 * PI) / 3; return [x + r * cos(q), y + r * sin(q), z]; }), ICE = ["glass #b9d8dc", "glass #9cc6d0", "glass #cfe6e8"];
  k.solid("stone #c4bfb3", [[x - 8, y - 8], [x + 8, y - 8], [x + 8, y + 8], [x - 8, y + 8]].map(([a, b]) => [x + (a - x) * 0.72 - (b - y) * 0.72, y + (a - x) * 0.72 + (b - y) * 0.72]), LOW, g + 0.35); const c = (r) => [0, 1, 2, 3].map((i) => { const a = turn + (i * PI) / 2 + PI / 4; return [x + r * cos(a), y + r * sin(a)]; }); k.skin("stone #3a3d41", [[c(4), g], [c(2.75), H0 - 3.2]], { cap: false }); k.skin("stone #24262b", [[c(2.78), H0 - 3.2], [c(2.5), H0]]); k.skin("metal #a9adb0", [[c(2.86), H0 - 3.32], [c(2.82), H0 - 3.12]], { cap: false });
  { const q = c(2.62), w = k.wall(LINE, q[1], q[2], H0 - 3, H0); for (const i of [0, 1, 2, 3]) { const v = k.wall(LINE, q[i], q[(i + 1) % 4], 0, 1); k.text(LINE, "SALT LAKE 2002", 0.34, (a, b, o) => v.p(v.long / 2 + a, H0 - 1.9 + b, 0.1 + o), { deep: 0.03, squeeze: 0.85 }); for (let r = 0; r < 5; r++) { const cx = v.long / 2 + (r - 2) * 0.24, cz = H0 - 2.35 - (r % 2) * 0.13; for (let j = 0; j < 10; j++) { const [f, e] = [j, j + 1].map((s) => (s / 10) * 2 * PI); k.bar(LINE, v.p(cx + 0.13 * cos(f), cz + 0.13 * sin(f), 0.13), v.p(cx + 0.13 * cos(e), cz + 0.13 * sin(e), 0.13), 0.03); } } } void w; }
  // Three dark pipes up the middle, and triangles of glass that wind around them.
  for (const p of tri(0, 0.55, 0.4)) k.bar(DARK, [p[0], p[1], H0], [p[0], p[1], H1 - 5], 0.3); for (let z = H0 + 1.2; z < H1 - 5; z += 1.9) { const t = tri(z, 0.55, 0.4); t.forEach((p, i) => k.bar(DARK, p, t[(i + 1) % 3], 0.12)); }
  const n = 9, rings = Array.from({ length: n + 1 }, (_, i) => tri(H0 + ((H1 - 4.6 - H0) * i) / n, i % 2 ? 1.95 : 1.15, i * (PI / 3) * 0.92)), two = (m, a, b, c) => { const o = [a, b, c], e = o.map(([p, q, r]) => [x + (p - x) * 0.985, y + (q - y) * 0.985, r]); k.tri(m, ...o); k.tri(m, ...e.reverse()); };
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = rings[i], b = rings[i + 1]; if ((i + j) % 3 !== 2) two(ICE[(i + j) % 3], a[j], a[(j + 1) % 3], b[j]); if ((i * 2 + j) % 3) two(ICE[(i * 2 + j) % 3], a[(j + 1) % 3], b[(j + 1) % 3], b[j]); k.bar("metal #c5cbcd", a[j], b[j], 0.09); k.bar("metal #c5cbcd", a[(j + 1) % 3], b[j], 0.09); k.bar("metal #c5cbcd", a[j], a[(j + 1) % 3], 0.07); }
  // The bowl for the flame: a glass pyramid upside down.
  const f0 = tri(H1 - 5.2, 0.7, 0.4), f1 = tri(H1, 3.1, 0.4); for (let j = 0; j < 3; j++) { const q = [f0[j], f0[(j + 1) % 3], f1[(j + 1) % 3], f1[j]]; two("glass #d5e3df", q[0], q[1], q[2]); two("glass #e3ebe4", q[0], q[2], q[3]); k.bar("metal #cfd4d5", f1[j], f1[(j + 1) % 3], 0.16); k.bar("metal #cfd4d5", f0[j], f1[j], 0.14); k.bar("metal #cfd4d5", f0[j], [0, 1, 2].map((v) => (f1[j][v] + f1[(j + 1) % 3][v]) / 2), 0.08); k.bar("metal #cfd4d5", f0[(j + 1) % 3], [0, 1, 2].map((v) => (f1[j][v] + f1[(j + 1) % 3][v]) / 2), 0.08); }
}
// Heights above were measured from the middle of the ground around it. The map's own ground at its spot, on the sunken field, is 3.8 m lower.
k.lift(3.8).save(out);
