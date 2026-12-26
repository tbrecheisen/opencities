// The Walker Center in Salt Lake City: a brick and stone office tower from 1912 with a deep bracketed cornice, and on its roof the steel weather tower that spells WALKER CENTER in lights.
// The plan is OpenStreetMap's and the heights come from the public 2013 laser scan. Windows, stonework, letters and the canopy follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/walker-center.mjs OUT.glb
import { gon } from "./temple-kit.mjs";
import { slcKit } from "./slc-parts.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, hypot, max, min, round, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/walker-center.mjs OUT.glb");
const k = slcKit(), BRICK = "brick #8c7b68", PIER = "brick #94836f", TRIM = "stone #a99a84", ORN = "stone #9b8b75", DEEP = "stone #7d6f5e", GRAY = "ashlar #b4aea3", PALE = "ashlar #b9b1a3", CAP = "stone #bdb6aa", GLASS = "glass #363f45", SASH = "paint #2a2827", GILT = "gold #b8953c", BRONZE = "metal #3b332d", ROOF = "dull #b5b2a8", STEEL = "metal #33383c", EDGE = "metal #c3c9d2", LETTER = "neon #e8eefc", LOW = -4;
const X0 = -22.8, X1 = 2.9, X2 = 22.8, Y0 = -13.1, Y1 = 13.1, C0 = -9, D0 = 0.7;
// Floors: the two tall ones at the street, a stone one with round lamps, ten of brick, one between two ledges, and two with carved piers.
const BASE = 9.3, SECOND = 12.75, F = 3.108, CROWN = SECOND + 13 * F, TOP = 56.2, fl = (i) => SECOND + i * F;

/** A sash window: one pane over another, in a dark frame. */
const sash = (w, u, z0, z1, wide, { deep = 0.32, m = BRICK } = {}) => { w.window(u, z0, z1, wide, { deep, glass: GLASS, frame: SASH, jamb: m, bars: 1, bar: 0.075, parts: 2 }); k.slabOn({ p: (a, b, o) => w.p(a, b, o - deep) }, SASH, u - wide / 2, u + wide / 2, (z0 + z1) / 2 - 0.06, (z0 + z1) / 2 + 0.05, 0.1, 0, "lr"); };
/** A frame of stone around a window, with a sill on small brackets. */
const surround = (w, m, u, z0, z1, wide) => { const h = wide / 2, t = 0.24; for (const [a, b, c, d, o] of [[-h - t, -h, z0 - 0.02, z1 + t, 0.1], [h, h + t, z0 - 0.02, z1 + t, 0.1], [-h, h, z1, z1 + t, 0.1], [-h - t - 0.08, h + t + 0.08, z1 + t, z1 + t + 0.1, 0.2], [-h - t - 0.1, h + t + 0.1, z0 - 0.2, z0 - 0.02, 0.24], [-h - t, -h, z0 - 0.36, z0 - 0.2, 0.14], [h, h + t, z0 - 0.36, z0 - 0.2, 0.14]]) k.slabOn(w, m, u + a, u + b, c, d, o); };
/** A ledge along a wall, from its foot up: [out, up] steps. It is closed at both ends, or cut slantwise where it goes on around a corner. */
const TURNS = [], ledge = (w, m, u0, u1, z, line) => {
  const turns = (u) => { const q = w.p(u, 0); return (u < 0.01 || u > w.long - 0.01) && TURNS.some(([x, y]) => hypot(q[0] - x, q[1] - y) < 0.02); }, a = turns(u0) ? 1 : 0, b = turns(u1) ? 1 : 0, L = (o) => u0 - a * o, R = (o) => u1 + b * o;
  for (let i = 0; i + 1 < line.length; i++) { const [o0, h0] = line[i], [o1, h1] = line[i + 1]; k.quad(m, w.p(L(o0), z + h0, o0), w.p(R(o0), z + h0, o0), w.p(R(o1), z + h1, o1), w.p(L(o1), z + h1, o1)); }
  for (const [u, on, f] of [[u0, a, 0], [u1, b, 1]]) if (!on) for (let i = 0; i + 1 < line.length; i++) { const t = [w.p(u, z + line.at(-1)[1], 0), w.p(u, z + line[i][1], line[i][0]), w.p(u, z + line[i + 1][1], line[i + 1][0])]; k.tri(m, ...(f ? t : t.reverse())); }
};
const LEDGE = [[0, 0], [0.1, 0.02], [0.14, 0.14], [0.34, 0.24], [0.38, 0.3], [0.38, 0.42], [0, 0.5]];
/** A leafy carving: rows of small raised leaves in two shades. */
const carving = (w, u0, u1, z0, z1, o) => { const h = 0.24, n = max(1, round((z1 - z0) / h)), H = (z1 - z0) / n, c = (u0 + u1) / 2, r = (u1 - u0) / 2; for (let i = 0; i < n; i++) { const z = z0 + i * H, mid = z + H / 2, P = w.p, q = i % 2 ? 0.95 : 0.7; for (const s of [-1, 1]) { const t = [P(c, z + 0.02, o), P(c + s * r * q, mid, o + 0.02), P(c, z + H - 0.02, o + 0.1)]; k.tri(ORN, ...(s > 0 ? t : t.reverse())); } } };

/** The main street fronts. `cols` holds [where, how wide, kind] for each column of windows: "pair" or "mid". */
function front(a, b, cols, { floors = 13, ends = [1, 1] } = {}) {
  const w = k.wall(BRICK, a, b, SECOND, floors === 13 ? CROWN : fl(floors)), L = w.long, tall = 1.86, sill = 0.72;
  const gaps = cols.slice(0, -1).map((c, i) => [c[0] + c[1] / 2, cols[i + 1][0] - cols[i + 1][1] / 2, c[2], cols[i + 1][2]]), edges = [[0, cols[0][0] - cols[0][1] / 2], [cols.at(-1)[0] + cols.at(-1)[1] / 2, L]];
  for (const [u, wide, kind] of cols) for (let i = 0; i < floors; i++) {
    const z = fl(i) + sill; sash(w, u, z, z + tall, wide); if (i < 10 && kind === "pair") surround(w, TRIM, u, z, z + tall, wide); else k.slabOn(w, TRIM, u - wide / 2 - 0.08, u + wide / 2 + 0.08, z - 0.13, z, 0.12);
  }
  w.done(); if (floors < 13) { k.slabOn(w, TRIM, 0, L, fl(floors) - 0.35, fl(floors) + 0.05, 0.3); for (const [u0, u1, p, q] of gaps) if (p === "mid" && q === "mid") k.slabOn(w, PIER, u0 + 0.1, u1 - 0.1, SECOND + 0.35, fl(floors) - 0.35, 0.2, 0, "tb"); return w; }
  // Flat piers between the middle windows, with a shell for a capital.
  const mids = [...gaps.filter((g) => g[2] === "mid" || g[3] === "mid")].map(([u0, u1, p, q]) => (p === q ? [u0 + 0.1, u1 - 0.1] : p === "mid" ? [u0 + 0.1, u0 + 0.75] : [u1 - 0.75, u1 - 0.1]));
  for (const [u0, u1] of [...mids, [0.05, 0.75], [L - 0.75, L - 0.05]]) { const z = fl(10) - 0.75, c = (u0 + u1) / 2, r = (u1 - u0) / 2 + 0.03; k.slabOn(w, PIER, u0, u1, SECOND + 0.35, z + 0.7, 0.2, 0, "tb"); k.slabOn(w, TRIM, u0 - 0.05, u1 + 0.05, z, z + 0.09, 0.27); for (let i = 0; i < 5; i++) { const [f, e] = [i, i + 1].map((v) => (v / 5) * PI); k.tri(TRIM, w.p(c, z + 0.12, 0.24), w.p(c + r * cos(f), z + 0.12 + r * 1.15 * sin(f), 0.36), w.p(c + r * cos(e), z + 0.12 + r * 1.15 * sin(e), 0.36)); } for (const s of [-1, 1]) k.slabOn(w, ORN, c + s * r * 0.75 - 0.1, c + s * r * 0.75 + 0.1, z + 0.46, z + 0.66, 0.42); }
  ledge(w, TRIM, 0, L, SECOND - 0.1, [[0, 0], [0.42, 0.04], [0.42, 0.2], [0.3, 0.28], [0.2, 0.42], [0, 0.46]]); ledge(w, TRIM, 0, L, fl(10) - 0.02, LEDGE); ledge(w, TRIM, 0, L, fl(11) - 0.02, LEDGE);
  // The floor between the ledges has plain grooved piers.
  for (const [u0, u1] of [...gaps, edges[0], edges[1]]) for (const s of [u0 + 0.12, u1 - 0.2]) k.slabOn(w, DEEP, s, s + 0.08, fl(10) + 0.5, fl(11) - 0.05, 0.03, 0, "tb");
  // The two floors at the top: carved piers in frames, with a plain block halfway up, and a band of carving between the floors.
  for (const [u0, u1] of [...gaps, edges[0], edges[1]]) {
    const wide = min(u1 - u0 - 0.24, 1.15), c = u0 === 0 ? u1 - 0.12 - wide / 2 : u1 === L ? u0 + 0.12 + wide / 2 : (u0 + u1) / 2, z0 = fl(11) + 0.5, z1 = CROWN - 0.15, m = (z0 + z1) / 2; k.slabOn(w, TRIM, c - wide / 2, c + wide / 2, z0, z1, 0.1, 0, "tb");
    for (const s of [-1, 1]) k.slabOn(w, TRIM, s < 0 ? c - wide / 2 : c + wide / 2 - 0.1, s < 0 ? c - wide / 2 + 0.1 : c + wide / 2, z0, z1, 0.2, 0.1, "tb"); carving(w, c - wide / 2 + 0.13, c + wide / 2 - 0.13, z0, m - 0.4, 0.11); carving(w, c - wide / 2 + 0.13, c + wide / 2 - 0.13, m + 0.4, z1, 0.11);
    if (wide < 1) for (let i = 0; i < 8; i++) { const [f, e] = [i, i + 1].map((v) => (v / 8) * 2 * PI); k.tri(TRIM, w.p(c, m, 0.24), w.p(c + 0.24 * cos(f), m + 0.24 * sin(f), 0.14), w.p(c + 0.24 * cos(e), m + 0.24 * sin(e), 0.14)); } else k.slabOn(w, TRIM, c - wide / 2 + 0.14, c + wide / 2 - 0.14, m - 0.36, m + 0.36, 0.16, 0.1);
  }
  for (const [u, wide] of cols) { const z = fl(11) + sill + tall, z1 = fl(12) + sill; k.slabOn(w, TRIM, u - wide / 2, u + wide / 2, z + 0.02, z1 - 0.14, 0.06); for (let i = 0; i < 4; i++) { const x = u - wide / 2 + ((i + 0.5) * wide) / 4; k.slabOn(w, ORN, x - wide / 9, x + wide / 9, z + 0.4, z + 0.85, 0.12, 0.06); } }
  // The cornice: a molded band, round arches with shells between scrolled brackets, and a deep roof edge.
  const z = CROWN; ledge(w, TRIM, 0, L, z - 0.15, [[0, 0], [0.16, 0.03], [0.16, 0.3], [0.26, 0.36], [0.26, 0.5], [0, 0.55]]); k.paneOn(w, DEEP, 0, L, z, TOP - 0.7);
  const spots = [0.62, ...gaps.map(([u0, u1]) => (u0 + u1) / 2), L - 0.62];
  for (const [i, u] of spots.entries()) {
    const h = i === 0 || i === spots.length - 1 ? 0.42 : 0.3, S = (o, y) => [o, z + y], side = [S(0, 0.42), S(0.34, 0.44), S(0.42, 0.62), S(0.36, 0.8), S(0.55, 1.05), S(1, 1.42), S(1.12, 1.65), S(1.08, 1.9), S(0, 1.95)];
    for (let j = 0; j + 1 < side.length; j++) k.quad(TRIM, w.p(u - h, side[j][1], side[j][0]), w.p(u + h, side[j][1], side[j][0]), w.p(u + h, side[j + 1][1], side[j + 1][0]), w.p(u - h, side[j + 1][1], side[j + 1][0])); for (const s of [-1, 1]) for (let j = 0; j + 1 < side.length; j++) { const t = [w.p(u + s * h, z + 1.2, 0), w.p(u + s * h, side[j][1], side[j][0]), w.p(u + s * h, side[j + 1][1], side[j + 1][0])]; k.tri(TRIM, ...(s < 0 ? t : t.reverse())); }
    k.slabOn(w, ORN, u - h * 0.45, u + h * 0.45, z + 0.66, z + 1.0, 0.62, 0.3);
    if (i + 1 < spots.length) { const v = spots[i + 1], c = (u + v) / 2, r = min(0.95, (v - u) / 2 - 0.34); for (let j = 0; j < 8; j++) { const [f, e] = [j, j + 1].map((n) => (n / 8) * PI), q = (g, a, o) => w.p(c + g * cos(a), z + 0.5 + g * 1.05 * sin(a), o); k.quad(TRIM, q(r * 0.82, f, 0.26), q(r, f, 0.26), q(r, e, 0.26), q(r * 0.82, e, 0.26)); k.quad(TRIM, q(r, f, 0.26), q(r, f, 0), q(r, e, 0), q(r, e, 0.26)); k.quad(TRIM, q(r * 0.82, e, 0.26), q(r * 0.82, e, 0), q(r * 0.82, f, 0), q(r * 0.82, f, 0.26)); if (j % 2) k.tri(ORN, q(0.05, PI / 2, 0.06), q(r * 0.74, f, 0.16), q(r * 0.74, e, 0.16)); } }
  }
  return w;
}
/** The roof edge that hangs over, all around an outline. */
const crown = (ring) => k.molding(TRIM, ring, [[0, TOP - 0.86], [1.12, TOP - 0.82], [1.18, TOP - 0.7], [1.18, TOP - 0.52], [1.26, TOP - 0.46], [1.4, TOP - 0.18], [1.4, TOP - 0.06], [1.3, TOP], [-0.4, TOP + 0.02]]);
/** A plain brick side with rows of ordinary windows. */
function plain(a, b, low, us, wide = 1.15, high = TOP - 0.8) { const w = k.wall(BRICK, a, b, low, high); for (let i = 0; i < 13; i++) { const z = fl(i) + 0.72; if (z < low + 0.3) continue; for (const u of us) { sash(w, u, z, z + 1.86, wide); k.slabOn(w, TRIM, u - wide / 2 - 0.06, u + wide / 2 + 0.06, z - 0.12, z, 0.1); } } w.done(); return w; }

// ---- The tower ----

TURNS.push([X0, Y0]);
const P = 2.064, line = (L) => { const p = L / 12.45; return [[0.8 * p, 0.92, "pair"], [1.65 * p, 0.92, "pair"], ...Array.from({ length: 8 }, (_, i) => [(2.75 + i) * p, 1.2, "mid"]), [10.81 * p, 0.92, "pair"], [11.65 * p, 0.92, "pair"]]; };
front([X0, Y0], [X1, Y0], line(X1 - X0)); front([X0, Y1], [X0, Y0], line(Y1 - Y0)); front([X1, Y0], [X2, Y0], Array.from({ length: 9 }, (_, i) => [1.35 + i * 2.15, 1.2, "mid"]), { floors: 2 });
plain([C0, Y1], [X0, Y1], 12.4, [1.9, 4.2, 6.9, 9.6, 11.9]); plain([X1, Y0], [X1, D0], fl(2), [2, 4.6, 7.2, 9.8, 12.2]); plain([X1, D0], [C0, D0], 8.6, [1.6, 4.1, 6.6, 9.1, 10.9]); plain([C0, D0], [C0, Y1], 8.6, [2.2, 4.9, 7.6, 10.4]);
const plan = [[X0, Y0], [X1, Y0], [X1, D0], [C0, D0], [C0, Y1], [X0, Y1]]; crown(plan);
{ const q = k.inset(plan, 0.4); k.roof(ROOF, plan, TOP - 0.55); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; k.quad(TRIM, [...b, TOP - 0.55], [...a, TOP - 0.55], [...a, TOP + 0.02], [...b, TOP + 0.02]); }); }

// ---- The stone floors at the street ----

/** A lion's head over a pier. */
const lion = (w, u, z) => { k.slabOn(w, CAP, u - 0.42, u + 0.42, z - 0.5, z + 0.45, 0.28, 0); const o = (x, y, r, d) => { for (let i = 0; i < 8; i++) { const [f, e] = [i, i + 1].map((v) => (v / 8) * 2 * PI); k.tri(CAP, w.p(u + x, z + y, 0.28 + d), w.p(u + x + r * cos(f), z + y + r * sin(f), 0.3), w.p(u + x + r * cos(e), z + y + r * sin(e), 0.3)); } }; o(0, 0.06, 0.38, 0.2); o(0, -0.12, 0.22, 0.38); for (const s of [-1, 1]) o(s * 0.3, 0.3, 0.11, 0.12); };
/** The two tall floors: big piers on capitals, a wide window above and one below in a gilt frame. `bays` holds [from, to, kind]. */
function street(a, b, bays, cols, lamps) {
  const w = k.wall(GRAY, a, b, 0, BASE), L = w.long;
  for (const [u0, u1, kind] of bays) {
    const c = (u0 + u1) / 2, wide = u1 - u0;
    w.window(c, 5.75, 8.05, wide, { deep: 0.62, glass: GLASS, frame: SASH, jamb: GRAY, bars: 1, bar: 0.12, parts: 2 }); if (wide > 2) for (const s of [-1, 1]) k.bar(SASH, w.p(c + s * wide * 0.27, 5.75, -0.55), w.p(c + s * wide * 0.27, 8.05, -0.55), 0.14, 0.16);
    ledge(w, CAP, u0 - 0.05, u1 + 0.05, 5.45, [[0, 0], [0.12, 0.04], [0.2, 0.18], [0.2, 0.28], [0, 0.32]]); k.slabOn(w, GRAY, u0 + 0.12, u1 - 0.12, 4.55, 4.62, 0.09); for (let i = 0; i < 5 && wide > 2; i++) k.slabOn(w, CAP, c - 0.42 + i * 0.18, c - 0.32 + i * 0.18, 4.66, 4.78, 0.1); k.slabOn(w, GRAY, u0 + 0.12, u1 - 0.12, 4.8, 4.86, 0.09);
    if (kind === "door") { w.window(c, 0.02, 3.85, wide, { deep: 1.5, glass: "glass #6b6249", frame: GILT, jamb: GRAY, bars: 3, rows: 1, bar: 0.12, parts: 2 }); k.lathe(GILT, ...w.p(c, 0, -0.55).slice(0, 2), [[1.12, 2.5], [1.12, 2.85], [1.02, 2.95]], 20); k.lathe("glass #5b5a4c", ...w.p(c, 0, -0.55).slice(0, 2), [[1.05, 0.05], [1.05, 2.5]], 20, { cap: false }); for (const q of [0.3, 1.9, 3.5, 5.1]) k.bar(GILT, w.p(c + 1.08 * cos(q), 0.02, -0.55 + 1.08 * sin(q)), w.p(c + 1.08 * cos(q), 2.6, -0.55 + 1.08 * sin(q)), 0.09); }
    else { w.window(c, kind === "slim" ? 0.55 : 0.85, 3.85, wide, { deep: 0.4, glass: "glass #3b4043", frame: GILT, jamb: GRAY, bars: 1, rows: kind === "slim" ? 1 : 0, bar: 0.1, parts: 2 }); k.slabOn(w, GILT, u0, u1, 3.62, 3.86, -0.24, -0.4); }
  }
  w.done(); const piers = [0, ...bays.flatMap((v) => [v[0], v[1]]), L];
  for (let i = 0; i < piers.length; i += 2) { const u0 = piers[i] + (i ? 0.06 : 0), u1 = piers[i + 1] - (i + 2 < piers.length ? 0.06 : 0); if (u1 - u0 < 0.2) continue; k.slabOn(w, GRAY, u0, u1, LOW, 8.05, 0.24, 0, "tb"); k.slabOn(w, CAP, u0 - 0.05, u1 + 0.05, 0, 0.55, 0.32); ledge(w, CAP, u0 - 0.06, u1 + 0.06, 8, [[0, 0], [0.24, 0.001], [0.3, 0.06], [0.3, 0.14], [0.44, 0.24], [0.44, 0.36], [0, 0.4]]); if (lamps[1].includes(i / 2)) lion(w, (u0 + u1) / 2, 8.95); for (const s of [0.02, u1 - u0 - 0.14]) if (i || s > 0.1) k.slabOn(w, CAP, u0 + s, u0 + s + 0.12, 4.15, 4.4, 0.32, 0.24); }
  k.paneOn(w, GRAY, 0, L, LOW, 0); ledge(w, CAP, 0, L, BASE - 0.12, [[0, 0], [0.22, 0.04], [0.3, 0.16], [0.44, 0.22], [0.44, 0.36], [0, 0.42]]);
  // The stone floor over it, with a round lamp on some piers.
  const v = k.wall(PALE, a, b, BASE, SECOND); for (const [u, wide] of cols) sash(v, u, 10.05, 12.1, min(1.18, wide + 0.18), { deep: 0.36, m: PALE }); v.done(); k.slabOn(v, CAP, 0, L, 12.3, 12.42, 0.12);
  for (let i = 0; i <= cols.length; i++) { const u0 = i ? cols[i - 1][0] + 0.66 : 0.1, u1 = i < cols.length ? cols[i][0] - 0.66 : L - 0.1; if (u1 - u0 > 0.4) k.slabOn(v, PALE, u0, u1, 10.05, 12.1, 0.09); }
  for (const u of lamps[0]) { const n = 12, r = 0.36, q = (i, j, m = 1) => { const f = (i / n) * 2 * PI, e = (j / 4) * (PI / 2); return v.p(u + r * m * cos(f) * cos(e), 11.3 + r * m * sin(f) * cos(e), 0.14 + r * m * 0.9 * sin(e)); }; for (let i = 0; i < n; i++) { for (let j = 0; j < 4; j++) k.quad("lamp #ffdca0", q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)); k.quad(BRONZE, q(i, 0, 1.18), q(i + 1, 0, 1.18), q(i + 1, 0, 1), q(i, 0, 1)); } }
  return w;
}
{
  const L = X2 - X0, B = L / 10, bays = Array.from({ length: 10 }, (_, i) => [i * B + (i ? 0.62 : 1.1), (i + 1) * B - (i < 9 ? 0.62 : 1.1)]), T = line(X1 - X0), cols = [...T, ...Array.from({ length: 9 }, (_, i) => [X1 - X0 + 1.35 + i * 2.15, 1.2])];
  street([X0, Y0], [X2, Y0], bays, cols, [[0.5, (T[1][0] + T[2][0]) / 2, (T[4][0] + T[5][0]) / 2, (T[9][0] + T[10][0]) / 2, 27.2, 33.5, 40, L - 0.5], [0, 1, 3, 5, 7, 9]]);
  const M = Y1 - Y0, W = line(M), w = street([X0, Y1], [X0, Y0], [[1.1, 4.1], [5.3, 8.3], [9.35, 10.35], [11.2, 15], [15.85, 16.85], [17.9, 20.9], [22.1, 25.1]].map(([p, q], i) => [p, q, i === 3 ? "door" : i === 2 || i === 4 ? "slim" : ""]), W, [[0.5, (W[1][0] + W[2][0]) / 2, (W[3][0] + W[4][0]) / 2, (W[6][0] + W[7][0]) / 2, (W[9][0] + W[10][0]) / 2, M - 0.5], [0, 2, 3, 5, 6]]);
  // The canopy over the door: a bronze frame with circles on it and a sloping glass roof, on two rods.
  const c = 13.1, R = 4.3, O = 3, z = 4.05; for (const [u0, u1, o0, o1] of [[c - R, c + R, O - 0.16, O], [c - R, c - R + 0.16, 0, O], [c + R - 0.16, c + R, 0, O]]) { k.slabOn(w, BRONZE, u0, u1, z, z + 0.75, o1, o0); k.quad(BRONZE, w.p(u1, z, o0), w.p(u0, z, o0), w.p(u0, z + 0.75, o0), w.p(u1, z + 0.75, o0)); } k.slabOn(w, BRONZE, c - R - 0.1, c + R + 0.1, z + 0.75, z + 0.9, O + 0.1, 0);
  for (let i = 0; i < 9; i++) { const u = c - R + 0.55 + (i * (2 * R - 1.1)) / 8; if (i % 2) k.slabOn(w, "metal #55493f", u - 0.34, u + 0.34, z + 0.22, z + 0.55, O + 0.04, O); else for (let j = 0; j < 10; j++) { const [f, e] = [j, j + 1].map((v) => (v / 10) * 2 * PI), q = (g, a) => w.p(u + g * cos(a), z + 0.38 + g * sin(a), O + 0.045); k.quad("metal #6a5b4d", q(0.13, f), q(0.22, f), q(0.22, e), q(0.13, e)); } }
  k.quad("glass #9fb4b4", w.p(c - R + 0.1, z + 0.9, O), w.p(c + R - 0.1, z + 0.9, O), w.p(c + R - 0.9, z + 1.45, 0.05), w.p(c - R + 0.9, z + 1.45, 0.05)); k.quad("lamp #fff0cf", w.p(c - R + 0.2, z + 0.3, 0.1), w.p(c + R - 0.2, z + 0.3, 0.1), w.p(c + R - 0.2, z + 0.3, O - 0.2), w.p(c - R + 0.2, z + 0.3, O - 0.2)); for (let i = 1; i < 12; i++) { const u = c - R + (i * 2 * R) / 12; k.bar(BRONZE, w.p(u, z + 0.28, 0.1), w.p(u, z + 0.28, O - 0.1), 0.09); k.bar(BRONZE, w.p(u, z + 0.93, O), w.p(c + (u - c) * 0.79, z + 1.48, 0.05), 0.06); }
  for (const s of [-1, 1]) { k.bar(BRONZE, w.p(c + s * (R - 0.4), z + 0.85, O - 0.3), w.p(c + s * (R - 0.4), 7.3, 0.25), 0.07); const u = c + s * 2.35; k.slabOn(w, GILT, u - 0.2, u + 0.2, 2.35, 3.35, 0.36, 0.24); k.slabOn(w, "lamp #ffedc4", u - 0.15, u + 0.15, 2.45, 3.25, 0.48, 0.36); }
  for (const u of [c - 3.2, c - 2.35, c + 2.35, c + 3.3]) { const [x, y] = w.p(u, 0, 1.2); k.lathe("stone #c9c6be", x, y, [[0.36, 0], [0.42, 0.75], [0.46, 0.8], [0.38, 0.8]], 4); k.lathe("paint #3d5a36", x, y, [[0.35, 0.78], [0.55, 1.2], [0.5, 1.7], [0.2, 2.05], [0.02, 2.15]], 8); }
}
// The other sides of the lower parts.
k.paneOn(k.wall(BRICK, [X1, Y1], [X0, Y1], LOW, 12.4), BRICK, 0, X1 - X0, LOW, 12.4); { const w = k.wall(BRICK, [X2, Y0], [X2, D0], LOW, fl(2)); for (let i = 0; i < 2; i++) for (const u of [2, 4.7, 7.4, 10.1, 12.4]) sash(w, u, fl(i) + 0.72, fl(i) + 2.58, 1.15); w.done(); } { const w = k.wall(BRICK, [X2, D0], [X1, D0], 8.8, fl(2)); for (let i = 0; i < 2; i++) for (let u = 2; u < 19; u += 2.6) sash(w, u, fl(i) + 0.72, fl(i) + 2.58, 1.15); w.done(); }
// The low rear parts and their roofs, with skylights.
k.solid(BRICK, [[C0, D0], [X1, D0], [X1, Y1], [C0, Y1]], LOW, 12.2, { top: ROOF }); k.solid(BRICK, [[X1, D0], [X2, D0], [X2, Y1], [X1, Y1]], LOW, 9.4, { top: ROOF }); for (const [x, y, w, d, z, h] of [[-3, 9, 4, 3, 12.2, 1.1], [8, 6.5, 6, 2.4, 9.4, 0.8], [16, 6.5, 6, 2.4, 9.4, 0.8], [11, 10.5, 3, 2, 9.4, 1.5]]) k.box("metal #a3a5a2", x, y, w, d, z, z + h);
// The newer glass floor on top of the east wing.
k.roof(ROOF, [[X1, Y0], [X2, Y0], [X2, D0], [X1, D0]], fl(2) - 0.05); {
  const r = [[X1, Y0 + 1], [X2 - 0.8, Y0 + 1], [X2 - 0.8, -5.2], [X1, -5.2]]; for (const [a, b] of [[r[0], r[1]], [r[1], r[2]], [r[2], r[3]]]) { const w = k.wall(GLASS, a, b, fl(2), 22.2); k.paneOn(w, "glass #5c7078", 0, w.long, fl(2), 22.2); const n = round(w.long / 1.25); for (let i = 0; i <= n; i++) k.slabOn(w, SASH, max(0, (i * w.long) / n - 0.05), min(w.long, (i * w.long) / n + 0.05) + (i % 3 ? 0 : 0.16), fl(2), 22.2, 0.12, 0, "tb"); k.slabOn(w, SASH, 0, w.long, 20.9, 21, 0.1, 0, "lr"); }
  k.box(BRONZE, (X1 + X2) / 2 - 0.1, -8.7, X2 - X1 + 0.2, 8.2, 22.2, 22.55); k.box("metal #a3a5a2", 12, -2.4, 8, 3, fl(2) - 0.05, 21.2);
}

// ---- The roof, and the weather tower with the name ----

const K0 = 67.1, bx = [-20.1, -5.4, -8.9, 6.4], bc = [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2]; for (const x of [bx[0], bx[2]]) for (const y of [bx[1], bx[3]]) TURNS.push([x, y]);
for (const [a, b] of [[[bx[0], bx[1]], [bx[2], bx[1]]], [[bx[2], bx[1]], [bx[2], bx[3]]], [[bx[2], bx[3]], [bx[0], bx[3]]], [[bx[0], bx[3]], [bx[0], bx[1]]]]) {
  const w = k.wall(ORN, a, b, TOP - 0.5, K0), L = w.long; for (const z of [57.6, 61.4]) for (let i = 0; i < 4; i++) sash(w, (L * (i + 0.5)) / 4, z, z + 2, 1.3, { m: ORN }); w.done(); for (let i = 0; i <= 4; i++) k.slabOn(w, TRIM, max(0, (L * i) / 4 - 0.4), min(L, (L * i) / 4 + 0.4), TOP - 0.5, 65.6, 0.2, 0, "tb"); ledge(w, TRIM, 0, L, 65.5, [[0, 0], [0.3, 0.1], [0.5, 0.35], [0.5, 0.6], [0, 0.7]]); k.slabOn(w, TRIM, 0, L, 66.1, K0 + 0.35, 0.1, -0.3, "B"); for (const u of [0.9, 3.2, L - 3.2, L - 0.9]) { k.slabOn(w, TRIM, u - 0.45, u + 0.45, K0 + 0.3, K0 + 1, 0.12, -0.3, "B"); for (const s of [-0.32, -0.1, 0.12, 0.33]) k.slabOn(w, TRIM, u + s - 0.08, u + s + 0.08, K0 + 1, K0 + 1.75 - abs(s) * 0.7, 0.02, -0.16, "B"); }
  // CENTER, on every side, on a steel rack in front of the stone.
  const h = 2.55, z = K0 + 0.45; k.text(LETTER, "CENTER", h, (x, y, o) => w.p(L / 2 + x, z + y, 0.75 + o), { thick: 0.23, gap: 0.12, deep: 0.3, side: EDGE, back: true, squeeze: 0.88 }); for (const y of [0.35, h - 0.35]) k.bar(STEEL, w.p(-0.4, z + y, 0.68), w.p(L + 0.4, z + y, 0.68), 0.09); for (let i = 0; i <= 6; i++) { k.bar(STEEL, w.p((L * i) / 6, z - 0.6, 0.66), w.p((L * i) / 6, z + h, 0.66), 0.09); k.bar(STEEL, w.p((L * i) / 6, z + h * 0.8, 0.62), w.p((L * i) / 6, K0, -1.2), 0.07); }
}
k.roof(ROOF, [[bx[0], bx[1]], [bx[2], bx[1]], [bx[2], bx[3]], [bx[0], bx[3]]], K0);
{
  const Z0 = K0, Z1 = 86.4, r0 = 4.5, r1 = 1.95, corner = (i, z) => { const r = r0 + ((r1 - r0) * (z - Z0)) / (Z1 - Z0), a = (i * PI) / 2; return [bc[0] + r * cos(a), bc[1] + r * sin(a), z]; }, mid = (p, q, t = 0.5) => p.map((v, i) => v + (q[i] - v) * t), rows = 9, zs = Array.from({ length: rows + 1 }, (_, i) => Z0 + (Z1 - Z0) * (1 - (1 - i / rows) ** 1.15));
  for (let i = 0; i < 4; i++) {
    k.bar(STEEL, corner(i, Z0), corner(i, Z1), 0.24); for (let j = 0; j <= rows; j++) { const a = corner(i, zs[j]), b = corner(i + 1, zs[j]); k.bar(STEEL, a, b, 0.12); if (j < rows) { const c = corner(i, zs[j + 1]), d = corner(i + 1, zs[j + 1]), m = mid(a, b), n = mid(c, d); k.bar(STEEL, a, d, 0.09); k.bar(STEEL, b, c, 0.09); k.bar(STEEL, m, n, 0.08); for (const t of [0.25, 0.5, 0.75]) k.bar(STEEL, mid(a, c, t), mid(b, d, t), 0.055); } if (j && j < rows) k.bar(STEEL, a, corner(i + 2, zs[j]), 0.07); }
    // Small lamp housings up each leg. The map itself lights them for the weather.
    for (let z = Z0 + 1; z < Z1; z += 0.8) { const [x, y] = corner(i, z), a = (i * PI) / 2; k.lathe("metal #aab0b4", x + 0.17 * cos(a), y + 0.17 * sin(a), [[0.02, z - 0.09], [0.1, z], [0.02, z + 0.09]], 5); }
    // WALKER, from the top down, on every side.
    const a = (i * PI) / 2 + PI / 4, n = [cos(a), sin(a)], d = [-n[1], n[0]], h = 2.75, step = 3.12; [..."WALKER"].forEach((c, j) => { const top = 88.2 - j * step, foot = top - h, rAt = (z) => (r0 + ((r1 - r0) * (z - Z0)) / (Z1 - Z0)) * Math.SQRT1_2 + 0.3; k.text(LETTER, c, h, (x, y, o) => { const z = foot + y, q = rAt(foot) + (rAt(top) - rAt(foot)) * (y / h) + o; return [bc[0] + n[0] * q + d[0] * x, bc[1] + n[1] * q + d[1] * x, z]; }, { thick: 0.22, deep: 0.28, side: EDGE, back: true, squeeze: c === "W" ? 0.85 : 1 }); });
  }
  k.bar(STEEL, [...bc, Z1 - 0.2], [...bc, 88], 0.12);
}
// The flag at the corner of the two streets.
{
  const x = -20.9, y = -11.4, z1 = 69.5; k.lathe("paint #d7d9d8", x, y, [[0.13, TOP - 0.55], [0.09, 62], [0.05, z1 - 0.1]], 8); k.lathe("gold #d9b04a", x, y, [[0.01, z1 - 0.2], [0.13, z1 - 0.08], [0.01, z1 + 0.04]], 8);
  const W = 5.2, H = 2.75, n = 10, p = (u, v) => [x + 0.08 + u * W * 0.9, y - 0.25 * sin(u * 7) * u - u * 1.2, z1 - 0.35 - v * H - u * u * 0.9 - 0.12 * sin(u * 7)]; for (let i = 0; i < n; i++) for (let j = 0; j < 13; j++) { const m = j < 7 && i < 4 ? "paint #2c3564" : j % 2 ? "paint #efece6" : "paint #b3262f", q = [p(i / n, (j + 1) / 13), p((i + 1) / n, (j + 1) / 13), p((i + 1) / n, j / 13), p(i / n, j / 13)]; k.quad(m, ...q); k.quad(m, ...[...q].reverse().map(([a, b, c]) => [a, b + 0.012, c])); }
}
for (const [x, y, w, d, h] of [[-4, -4.5, 3.4, 2.6, 2.2], [-3, -9.5, 2.4, 2.4, 1.4], [-15.5, 9.6, 3.2, 2, 1.6]]) k.box("metal #a3a5a2", x, y, w, d, TOP - 0.55, TOP - 0.55 + h);
// Heights above were measured from the middle of the ground around it. The map's own ground at its spot is 0.1 m higher.
k.lift(-0.1).save(out);
