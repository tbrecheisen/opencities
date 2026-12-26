// The Taylorsville Utah Temple: pale stone walls with piers, gables, round arches and art glass, a low ring of rooms around its foot, and a white wooden tower under a slate spire.
// It is newer than the public laser scan. The plan follows OpenStreetMap, and the height of the spire is the published 216 feet 9 1/4 inches.
// Every ledge, gable, window and stage of the tower was then measured in three openly licensed photos on Wikimedia Commons, after solving where each camera stood.
//   node site/scripts/art/taylorsville-temple.mjs OUT.glb
import { archOf, gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, hypot, max, min, sin } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/taylorsville-temple.mjs OUT.glb");
const k = kit(), WALL = "flood #dfd2bd", TRIM = "flood #e6dcca", DEEP = "flood #cbbfa9", WHITE = "flood #f3f3f1", SLATE = "slate #4b5156", EDGE = "metal #34383b", LEAD = "paint #3f4a40", SOFFIT = "paint #ece7dc", GREEN = "glass #93ad9e", AMBER = "glass #dccb86", ROSE = "glass #b98a5c", IRON = "metal #2b2e30", GLOW = "lamp #ffdca0", GOLD = "gold #c79a45", LOW = -4;

// The shared bar draws its sides facing inward, which gives them the wrong light, so turn them around here.
{ const bar = k.bar; k.bar = (m, ...more) => { const from = k.s.sets.get(m)?.length ?? 0; bar(m, ...more); const p = k.s.sets.get(m); for (let i = from; i < p.length; i += 9) for (let j = 3; j < 6; j++) [p[i + j], p[i + j + 3]] = [p[i + j + 3], p[i + j]]; }; }

// ---- Sides, and thin work on them ----

/** One side of the temple. `n` is the way it looks. Spots on it are [across, out from the middle], with across growing to the right as seen from outside. */
const side = (n) => { const d = [-n[1], n[0]], at = (u, o) => [n[0] * o + d[0] * u, n[1] * o + d[1] * u]; return { n, d, at, wall: (m, u0, u1, o, low, high, more) => { const w = k.wall(m, at(u0, o), at(u1, o), low, high, more); return { ...w, u: (v) => v - u0 }; }, box: (m, u, o, w, deep, z0, z1) => { const [x, y] = at(u, o); k.box(m, x, y, n[0] ? deep : w, n[0] ? w : deep, z0, z1); } }; };
/** A flat strip on a wall, for the leads of a window, letters and fine carving. */
const strip = (w, m, [u0, z0], [u1, z1], wide, out) => { const l = hypot(u1 - u0, z1 - z0) || 1, a = (-(z1 - z0) / l) * wide * 0.5, b = ((u1 - u0) / l) * wide * 0.5; k.quad(m, w.p(u0 - a, z0 - b, out), w.p(u1 - a, z1 - b, out), w.p(u1 + a, z1 + b, out), w.p(u0 + a, z0 + b, out)); };
/** A raised line on a wall, with sides, for carving that throws a shadow. */
const rib = (w, m, a, b, wide, out, foot = 0) => k.bar(m, w.p(...a, (out + foot) / 2), w.p(...b, (out + foot) / 2), wide, out - foot);
const ring = (w, m, u, z, r, wide, out, n = 16, from = 0, to = 2 * PI, foot = 0) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => from + ((to - from) * j) / n); rib(w, m, [u + r * cos(a), z + r * sin(a)], [u + r * cos(b), z + r * sin(b)], wide, out, foot); } };
const LEDGE = (z, o = 0.16, h = 0.34) => [[0, z - h * 0.6], [o * 0.5, z - h * 0.35], [o, z - h * 0.1], [o, z + h * 0.2], [o * 0.3, z + h * 0.4], [0, z + h * 0.42]];
/** A band that climbs a gable's edge from one spot to another. `line` is a list of [out, up]. */
const rake = (w, m, [u0, z0], [u1, z1], line) => { for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, d]] = [line[i], line[i + 1]]; k.quad(m, w.p(u0, z0 + b, a), w.p(u1, z1 + b, a), w.p(u1, z1 + d, c), w.p(u0, z0 + d, c)); } };

/** Art glass: a pane with an arched or flat top, a dark frame, leads in a grid, and scrolls at its head and foot. It lies on the wall at `at`. */
function art(w, u, z0, spring, wide, at, { arch = "round", glass = GREEN, frame = TRIM, lead = LEAD, rows = 5, edge = 0.09 } = {}) {
  const h = wide / 2, top = arch === "flat" ? [[h, spring], [-h, spring]] : [...archOf(arch, 12)].reverse().map(([x, y]) => [x * wide, spring + y * wide]), pts = [[-h, z0], [h, z0], ...top].map(([x, z]) => [u + x, z]), mid = [u, (z0 + spring) / 2];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; k.tri(glass, w.p(...mid, at), w.p(...p, at), w.p(...q, at)); rib(w, frame, p, q, edge, at + 0.07, at - 0.02); strip(w, lead, [u + (p[0] - u) * 0.82, mid[1] + (p[1] - mid[1]) * 0.955], [u + (q[0] - u) * 0.82, mid[1] + (q[1] - mid[1]) * 0.955], 0.022, at + 0.012); });
  const o = at + 0.012, high = spring + (arch === "flat" ? 0 : h);
  for (let i = 1; i <= rows; i++) { const z = z0 + ((spring - z0) * i) / (rows + (arch === "flat" ? 1 : 0)); strip(w, lead, [u - h * 0.8, z], [u + h * 0.8, z], 0.022, o); }
  for (const s of [-0.27, 0.27]) strip(w, lead, [u + wide * s, z0 + 0.1], [u + wide * s, spring], 0.022, o);
  for (const [z, f] of [[z0 + h * 0.75, 1], [high - h * 0.85, -1]]) { const q = h * 0.62; for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((j) => (j / 8) * 2 * PI); strip(w, lead, [u + q * 0.7 * cos(a), z + q * sin(a)], [u + q * 0.7 * cos(b), z + q * sin(b)], 0.05, o + 0.004); } strip(w, lead, [u - q * 0.5, z - q * f], [u, z + q * f], 0.05, o + 0.004); strip(w, lead, [u + q * 0.5, z - q * f], [u, z + q * f], 0.05, o + 0.004); }
}
/** A window under a round hood: a stepped stone frame set into the wall, a sill, and art glass inside. */
function hooded(w, u, z0, spring, wide, { frame = 0.24, hood = 0.13, glass = GREEN, flat = false, deep = 0.3, reach = 0.3 } = {}) {
  const W = wide + frame * 2, up = flat ? spring + 0.1 : spring;
  w.window(u, z0 - 0.12, up, W, { arch: "round", deep, glass: TRIM, frame: TRIM, jamb: TRIM, bars: 1, bar: 0.05, hood, hoodOf: TRIM, hoodWide: reach, parts: 14, steps: 2 });
  art(w, u, z0, flat ? spring - 0.02 : spring, wide, -deep + 0.03, { arch: flat ? "flat" : "round", glass });
  w.block(TRIM, u - W / 2 - 0.16, u + W / 2 + 0.16, z0 - 0.3, z0 - 0.1, 0.16);
  for (const s of [-1, 1]) w.block(TRIM, u + s * (W / 2 + reach / 2) - 0.17, u + s * (W / 2 + reach / 2) + 0.17, spring - 0.62, spring - 0.44, 0.19);
}
/** A plain window with a flat top in a stone frame. */
function plain(w, u, z0, z1, wide, glass = GREEN) { w.window(u, z0 - 0.05, z1 + 0.05, wide + 0.3, { deep: 0.24, glass: TRIM, frame: TRIM, jamb: TRIM, bars: 1, bar: 0.04 }); art(w, u, z0, z1, wide, -0.2, { arch: "flat", glass }); for (const s of [-1, 1]) w.block(TRIM, u + s * (wide / 2 + 0.26) - 0.1, u + s * (wide / 2 + 0.26) + 0.1, z0 - 0.1, z1 + 0.2, 0.05); w.block(TRIM, u - wide / 2 - 0.4, u + wide / 2 + 0.4, z1 + 0.12, z1 + 0.34, 0.09); w.block(TRIM, u - wide / 2 - 0.4, u + wide / 2 + 0.4, z0 - 0.24, z0 - 0.05, 0.12); }
/** A carved square: four petals and a diamond in a raised frame. */
function carved(w, u, z, wide, high, out = 0.07) {
  const [a, b] = [wide / 2, high / 2]; k.quad(TRIM, w.p(u - a, z - b, 0.02), w.p(u + a, z - b, 0.02), w.p(u + a, z + b, 0.02), w.p(u - a, z + b, 0.02));
  for (const [p, q] of [[[-a, -b], [a, -b]], [[a, -b], [a, b]], [[a, b], [-a, b]], [[-a, b], [-a, -b]]]) rib(w, TRIM, [u + p[0], z + p[1]], [u + q[0], z + q[1]], 0.11, out + 0.03);
  const r = min(a, b) * 0.36; for (const [x, y, t] of [[1, 0, 0], [0, 1, 1], [-1, 0, 2], [0, -1, 3]]) ring(w, DEEP, u + x * r * 1.12, z + y * r * 1.12, r * 0.86, 0.07, out, 7, (t * PI) / 2 - 2.1, (t * PI) / 2 + 2.1);
  for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) rib(w, DEEP, [u + x * r * 0.7, z + y * r * 0.7], [u + x * a * 0.86, z + y * b * 0.86], 0.07, out); ring(w, TRIM, u, z, r * 0.42, 0.09, out + 0.02, 8);
}
/** A square pier from the ground to a cap. `o` is how far its face stands from the temple's middle. */
function pier(f, u, o, wide, low, top, { finial = 0, band = 12.55, carve = false, cap = 0.75 } = {}) {
  const [x, y] = f.at(u, o - wide / 2), q = (g) => rect(x, y, wide + g * 2, wide + g * 2), h = wide / 2;
  const foot = low < 0; if (band) { k.prism(WALL, q(0.09), low, band - 0.12); k.molding(TRIM, q(0), [[0.09, band - 0.2], [0.17, band - 0.06], [0.2, band + 0.04], [0.2, band + 0.12], [0.02, band + 0.24]]); } k.prism(WALL, q(0), band || low, top); if (foot) k.skin(TRIM, [[q(0.2), low], [q(0.2), 0.42], [q(0.06), 0.62]], { cap: false });
  // A sunken panel with a small arch at its head, on the three sides you can see.
  for (const [i, g] of [[f, 0], [side([-f.d[0], -f.d[1]]), 1], [side(f.d), 1]]) { const c = i.n[0] * x + i.n[1] * y + h, v = i.d[0] * x + i.d[1] * y; for (const [z0, z1, e] of [...(band && band - low > 2 ? [[max(low, 0.4) + 0.4, band - 0.55, 0.09]] : []), [(band || max(low, 0.4)) + 0.5, top - (carve ? 1.7 : 0.5), 0]]) { if (z1 - z0 < 1) continue; const w = i.wall(WALL, v - h, v + h, c + e, 0, 0.01), a = h * 0.6; for (const s of [-1, 1]) rib(w, TRIM, [h + s * a, z0], [h + s * a, z1 - a], 0.09, 0.055); ring(w, TRIM, h, z1 - a, a, 0.09, 0.055, 6, 0, PI); } if (carve) { const w = i.wall(WALL, v - h, v + h, c, 0, 0.01); carved(w, h, top - 0.75, wide * 0.8, 1.05, 0.06); } }
  if (carve) k.molding(TRIM, q(0), LEDGE(top - 1.45, 0.12, 0.26));
  k.molding(TRIM, q(0), [[0, top - 0.3], [0.08, top - 0.22], [0.2, top - 0.04], [0.2, top + 0.1]]); const c = top + 0.1;
  if (!finial) k.skin(TRIM, [[q(0.2), c], [q(-wide * 0.12), c + cap * 0.35], [q(-wide * 0.28), c + cap * 0.62], [q(-wide * 0.47), c + cap]]);
  else { const s = finial; k.skin(TRIM, [[q(0.2), c], [q(-wide * 0.14), c + s * 0.17], [q(-wide * 0.24), c + s * 0.2], [q(-wide * 0.3), c + s * 0.44], [q(-wide * 0.38), c + s * 0.56]]); k.lathe(TRIM, x, y, [[wide * 0.1, c + s * 0.54], [wide * 0.2, c + s * 0.62], [wide * 0.22, c + s * 0.68], [wide * 0.1, c + s * 0.74], [wide * 0.13, c + s * 0.82], [wide * 0.09, c + s * 0.9], [0.01, c + s]], 10); }
}
/** The edge of a gable: a row of small arches under a sloping ledge, and the dark edge of the roof above it. */
function gable(w, u, half, foot, apex, { edge = true, step = 0.5, size = 1 } = {}) {
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [[u - half, foot], [u, apex]] : [[u, apex], [u + half, foot]];
    rake(w, TRIM, a, b, [[0, -0.98 * size], [0.05, -0.94 * size], [0.05, -0.86 * size], [0, -0.82 * size]]); rake(w, TRIM, a, b, [[0, -0.42 * size], [0.1, -0.36 * size], [0.22, -0.16 * size], [0.22, 0.02]]); if (edge) rake(w, EDGE, a, b, [[0.2, -0.02], [0.36, 0], [0.36, 0.16], [0.3, 0.2]]);
    const many = Math.round(hypot(half, apex - foot) / step); for (let i = 1; i < many; i++) { const t = i / many, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t - 0.62 * size; w.block(TRIM, x - 0.11 * size, x + 0.11 * size, z - 0.12 * size, z + 0.24 * size, 0.09); }
  }
}
/** Two slopes of a roof between a ridge and its eaves, along `n`, from `near` to `far` out from the middle. */
function ridge(f, half, eave, top, near, far) { const p = (u, o, z) => [...f.at(u, o), z]; for (const s of [-1, 1]) { const [a, b, c, d] = [p(s * half, near, eave), p(s * half, far, eave), p(0, far, top), p(0, near, top)]; s > 0 ? k.quad(SLATE, d, c, b, a) : k.quad(SLATE, a, b, c, d); const [e, g] = [p(s * half, far, eave - 0.2), p(0, far, top - 0.2)]; s < 0 ? k.quad(EDGE, e, g, c, b) : k.quad(EDGE, b, c, g, e); } k.bar(EDGE, p(0, near, top + 0.03), p(0, far, top + 0.03), 0.22, 0.1); }
const spout = (w, u, z1, z0) => { k.bar(IRON, w.p(u, z0, 0.13), w.p(u, z1, 0.13), 0.15, 0.13); w.block(IRON, u - 0.2, u + 0.2, z1 - 0.1, z1 + 0.42, 0.34, { lean: -0.06 }); w.block(IRON, u - 0.12, u + 0.12, z1 - 0.35, z1 - 0.1, 0.24); for (let z = z0 + 1.5; z < z1 - 1; z += 2.6) w.block(IRON, u - 0.12, u + 0.12, z, z + 0.07, 0.22); };

/** Plain letters made of straight strokes on a grid of 4 by 6. */
const FONT = { A: "0026 2640 1232", B: "0006 0636 3645 4544 4433 0333 3342 4241 4130 3000", C: "4536 3616 1605 0501 0110 1030 3041", D: "0006 0626 2644 4442 4220 2000", E: "4000 0006 0646 0333", F: "0006 0646 0333", G: "4536 3616 1605 0501 0110 1030 3041 4143 4323", H: "0006 4046 0343", I: "2026", J: "4641 4130 3010 1001", K: "0006 0246 1340", L: "0600 0040", M: "0006 0623 2346 4640", N: "0006 0640 4046", O: "1030 3041 4145 4536 3616 1605 0501 0110", P: "0006 0636 3645 4544 4433 3303", R: "0006 0636 3645 4544 4433 3303 2340", S: "4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001", T: "2026 0646", U: "0601 0110 1030 3041 4146", V: "0620 2046", W: "0610 1024 2430 3046", Y: "0623 2346 2320", "-": "1333", 0: "1030 3041 4145 4536 3616 1605 0501 0110", 2: "0516 1636 3645 4544 4400 0040", 3: "0516 1636 3645 4544 4433 3342 4241 4130 3010 1001", 4: "3036 3602 0242", 6: "4536 3616 1605 0501 0110 1030 3041 4142 4233 3303", 7: "0646 4610" };
export function letters(w, m, text, u, z, high, out, { gap = 1.35 } = {}) { const s = high / 6, wide = [...text].reduce((t, c) => t + (c === " " ? 3.2 : c === "I" ? 2.2 : 4 + gap), 0) - gap; let x = u - (wide * s) / 2; for (const c of text) { if (c === " ") { x += 3.2 * s; continue; } const shift = c === "I" ? -1.5 : 0; for (const q of (FONT[c] ?? "").split(" ").filter(Boolean)) { const [a, b, d, e] = [...q].map(Number); strip(w, m, [x + (a + shift) * s, z + b * s], [x + (d + shift) * s, z + e * s], high * 0.13, out); } x += (c === "I" ? 2.2 : 4 + gap) * s; } }

const W = side([-1, 0]), E = side([1, 0]), N = side([0, 1]), S = side([0, -1]);

// ---- The upper hall: a square block with four gables and a hipped roof ----

const EAVE = 20.2, BAND = 12.55, CX = 18.33, CY = 18.67, FOOT = 5.6;
/** The frieze and gutter under a level eave. */
const eaves = (w, u0, u1) => { w.course(TRIM, u0, u1, LEDGE(18.95, 0.08, 0.2)); w.course(TRIM, u0, u1, [[0, 19.5], [0.12, 19.6], [0.3, 19.86], [0.3, 19.98]]); const many = Math.round((u1 - u0) / 0.5); for (let i = 0; i < many; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / many; w.block(TRIM, u - 0.1, u + 0.1, 19.08, 19.42, 0.09); } };
/** A window up and a window down with a carved square between them. */
const bay = (w, u) => { hooded(w, u, 13.17, 16.4, 0.9); carved(w, u, 11.4, 1.5, 1.85); plain(w, u, 6.9, 9.75, 0.95); };
const strips = (w, us) => { for (const u of us) for (const [z0, z1] of [[FOOT, BAND - 0.2], [BAND + 0.2, 18.8]]) for (const s of [-0.22, 0.22]) rib(w, TRIM, [u + s, z0], [u + s, z1], 0.13, 0.08); };

for (const f of [W, E]) {
  // The two corner blocks of this side.
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-CY, -8] : [8, CY], w = f.wall(WALL, a, b, CX, FOOT, EAVE); for (const u of [11.76, 16.17]) bay(w, w.u(s * u)); w.done(); eaves(w, 0, w.long); w.course(TRIM, 0, w.long, LEDGE(BAND)); strips(w, [w.u(s * (CY - 0.4))]); spout(w, w.u(s * 9.95), 18.6, 6.1); }
  // The middle, with the great window under its gable.
  const w = f.wall(WALL, -5.2, 5.2, 20.4, FOOT, 26.1, { top: (u) => 26.1 - abs(u - 5.2) * 1.12 }), c = 5.2;
  w.window(c, 12.95, 17.1, 4.05, { arch: "round", deep: 0.75, steps: 3, jamb: TRIM, frame: TRIM, glass: TRIM, bars: 1, hood: 0.3, hoodOf: TRIM, hoodWide: 0.52, parts: 18 }); w.done();
  { // Three lights with pointed heads, the middle one taller, a gallery of leads, and a crossbar.
    const at = -0.72, line = (a, b, t = 0.12) => rib(w, TRIM, a, b, t, at + 0.14, at - 0.02), arc = (u, z, wide) => { const p = archOf("pointed", 10).map(([x, y]) => [u + x * wide, z + y * wide * 1.05]); p.slice(1).forEach((q, i) => line(p[i], q, 0.11)); };
    for (const s of [-1, 1]) { art(w, c + s * 1.12, 13.1, 16.45, 0.78, at, { arch: "pointed", glass: AMBER, rows: 12, edge: 0.1 }); line([c + s * 0.71, 12.95], [c + s * 0.71, 17.2], 0.16); arc(c + s * 1.12, 16.45, 0.9); for (const z of [14.7, 15.7]) ring(w, "paint #6f7a4a", c + s * 1.12, z, 0.2, 0.05, at + 0.05, 9, 0, 2 * PI, at); ring(w, TRIM, c + s * 0.98, 17.68, 0.2, 0.07, at + 0.12, 9, 0, 2 * PI, at); }
    art(w, c, 13.1, 17.05, 1.28, at, { arch: "pointed", glass: AMBER, rows: 15, edge: 0.1 }); arc(c, 17.05, 1.42); line([c - 1.6, 14.4], [c + 1.6, 14.4], 0.14); for (const u of [-0.45, -0.16, 0.16, 0.45]) strip(w, LEAD, [c + u, 13.25], [c + u, 17.4], 0.02, at + 0.02);
    for (const s of [-1, 1]) { w.block(TRIM, c + s * 2.42 - 0.36, c + s * 2.42 + 0.36, 16.35, 16.6, 0.42); w.block(TRIM, c + s * 2.42 - 0.24, c + s * 2.42 + 0.24, 16.15, 16.35, 0.34); }
    w.block(TRIM, c - 2.5, c + 2.5, 12.66, 12.95, 0.3);
    // The hood sweeps up to a point with a finial on it.
    const sweep = [[1.7, 18.95], [1.2, 19.35], [0.78, 19.72], [0.48, 20.12], [0.26, 20.62], [0.13, 21.25]]; for (const s of [-1, 1]) sweep.slice(1).forEach(([u, z], i) => rib(w, TRIM, [c + s * sweep[i][0], sweep[i][1]], [c + s * u, z], 0.24, 0.28)); sweep.slice(1).forEach(([u, z], i) => k.quad(TRIM, w.p(c - sweep[i][0], sweep[i][1], 0.12), w.p(c + sweep[i][0], sweep[i][1], 0.12), w.p(c + u, z, 0.12), w.p(c - u, z, 0.12)));
    const [x, y] = w.p(c, 0, 0.16); k.lathe(TRIM, x, y, [[0.1, 21.1], [0.3, 21.3], [0.3, 21.42], [0.12, 21.52], [0.2, 21.78], [0.24, 21.9], [0.08, 22.05], [0.01, 22.3]], 10);
  }
  for (const s of [-1, 1]) carved(w, c + s * 1.5, 11.35, 2, 1.85); w.course(TRIM, 0, w.long, LEDGE(BAND)); gable(w, c, 5.05, 20.5, 26.05);
  ridge(f, 5.35, 20.2, 26.35, 8, 20.75);
  for (const s of [-1, 1]) {
    pier(f, s * 5.65, 20.95, 1.35, FOOT, 22.1, { finial: 1.75, carve: true }); pier(f, s * 8.75, 20.95, 1.3, FOOT, 21.15);
    const v = f.wall(WALL, min(s * 6.2, s * 8.2), max(s * 6.2, s * 8.2), 20.4, FOOT, EAVE); v.done(); eaves(v, 0, v.long); v.course(TRIM, 0, v.long, LEDGE(BAND)); spout(v, 1, 18.6, 7);
    const t = side([s * f.d[0], s * f.d[1]]), ends = [CX - 0.1, 20.4].map((q) => q * (t.d[0] * f.n[0] + t.d[1] * f.n[1])), r = t.wall(WALL, min(...ends), max(...ends), 8.4, FOOT, EAVE); r.done();
  }
}
for (const f of [N, S]) {
  // The end gables: two narrow windows under one great arch, a round carving, and a window on each side, up and down.
  const H = 11.7, w = f.wall(WALL, -H, H, 22.36, FOOT, 28.1, { top: (u) => 28.05 - abs(u - H) * 0.6 }), c = H;
  w.window(c, 13, 16.35, 6.5, { arch: "round", deep: 0.28, steps: 2, jamb: TRIM, glass: WALL, frame: TRIM, bars: 1, bar: 0.08, hood: 0.2, hoodOf: TRIM, hoodWide: 0.42, parts: 22 });
  for (const s of [-1, 1]) { const x = c + s * 1.85, back = { ...w, p: (u, z, o = 0) => w.p(u, z, o - 0.2) }; for (let i = 0; i < 2; i++) { const r = 0.75 - i * 0.12, z = 15.9; for (const q of [-1, 1]) rib(back, TRIM, [x + q * r, 13.15], [x + q * r, z], 0.12, 0.14 - i * 0.06); ring(back, TRIM, x, z, r, 0.12, 0.14 - i * 0.06, 10, 0, PI); } art(back, x, 13.35, 15.95, 0.95, 0.04); back.block(TRIM, x - 0.95, x + 0.95, 13.05, 13.25, 0.2); for (const u of [6.4]) hooded(w, c + s * u, 13.41, 16.3, 0.95); }
  { const back = { ...w, p: (u, z, o = 0) => w.p(u, z, o - 0.2) }; ring(back, TRIM, c, 15.9, 0.72, 0.12, 0.12, 10, 0, PI); for (const q of [-1, 1]) rib(back, TRIM, [c + q * 0.72, 13.15], [c + q * 0.72, 15.9], 0.12, 0.12); ring(back, TRIM, c, 17.95, 0.86, 0.13, 0.14, 22); ring(back, DEEP, c, 17.95, 0.62, 0.08, 0.1, 18); for (let i = 0; i < 4; i++) ring(back, DEEP, c + 0.3 * cos((i * PI) / 2), 17.95 + 0.3 * sin((i * PI) / 2), 0.24, 0.07, 0.1, 8); }
  for (const s of [-1, 1]) plain(w, c + s * 6.4, 6.75, 9.45, 1);
  w.done();
  ring(w, TRIM, c, 23, 1.32, 0.2, 0.16, 26); ring(w, DEEP, c, 23, 1.05, 0.1, 0.1, 24); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; ring(w, DEEP, c + 0.55 * cos(a), 23 + 0.55 * sin(a), 0.3, 0.07, 0.09, 9); } ring(w, TRIM, c, 23, 0.26, 0.12, 0.12, 10); ring(w, TRIM, c, 23.15, 1.75, 0.2, 0.22, 14, 0.15, PI - 0.15); w.block(TRIM, c - 0.14, c + 0.14, 24.85, 25.35, 0.2);
  for (const s of [-1, 1]) { const u = c + s * 4.4; w.block(WALL, u - 0.45, u + 0.45, FOOT, 24.2, 0.12); for (const q of [-0.34, 0.34]) rib(w, TRIM, [u + q, FOOT], [u + q, 23.1], 0.1, 0.18, 0.1); carved({ ...w, p: (a, z, o = 0) => w.p(a, z, o + 0.12) }, u, 23.75, 0.86, 1.05); }
  w.course(TRIM, 0, w.long, LEDGE(BAND)); gable(w, c, H, 21.1, 28.05);
  // Tall panels below the middle, which the lower roof hides in part.
  for (const s of [-1, 1]) carved(w, c + s * 2.9, 11.3, 1.4, 1.7);
  ridge(f, 12.75, 20.65, 28.35, 5, 22.72);
  for (const s of [-1, 1]) {
    pier(f, s * 12.12, 22.8, 1.35, FOOT, 21.35, { cap: 0.85 });
    // The side of the gable's wing, and the short wall of the corner block with a window up and down.
    const t = s * f.d[0] > 0 ? E : W, y0 = f.n[1] > 0 ? 1 : -1, ends = [t.d[1] * y0 * CY, t.d[1] * y0 * 22.3], q = t.wall(WALL, min(...ends), max(...ends), 12.3, FOOT, 20.6); q.done(); q.course(TRIM, 0, q.long, LEDGE(BAND)); spout(q, q.u(ends[0] + (ends[1] - ends[0]) * 0.52), 18.4, 6.1);
    const v = f.wall(WALL, min(s * 12.3, s * CX), max(s * 12.3, s * CX), CY, FOOT, EAVE); bay(v, v.u(s * 15.1)); v.done(); eaves(v, 0, v.long); v.course(TRIM, 0, v.long, LEDGE(BAND)); strips(v, [v.u(s * (CX - 0.4))]);
  }
}
// The hipped roof, with a white underside, a dark gutter, lines along its hips and snow guards.
{ const o = rect(0, 0, (CX + 0.76) * 2, (CY + 0.76) * 2), w = rect(0, 0, CX * 2, CY * 2), t = rect(0, 0, 10.9, 10.9); k.skin(SOFFIT, [[w, EAVE - 0.25], [o, EAVE - 0.16]], { cap: false }); k.skin(EDGE, [[o, EAVE - 0.18], [k.inset(o, -0.12), EAVE - 0.1], [k.inset(o, -0.12), EAVE + 0.06], [o, EAVE + 0.06]], { cap: false }); k.skin(SLATE, [[o, EAVE], [t, 29.25]]); o.forEach((p, i) => k.bar(EDGE, [...p, EAVE + 0.06], [...t[i], 29.3], 0.2, 0.1));
  for (let i = 0; i < 4; i++) { const [a, b] = [o[i], o[(i + 1) % 4]], [c, d] = [t[i], t[(i + 1) % 4]]; for (const h of [0.05, 0.09]) for (let j = 1; j < 48; j++) { const u = (j + (h > 0.06 ? 0.5 : 0)) / 48, p = [0, 1].map((q) => (a[q] + (b[q] - a[q]) * u) * (1 - h) + (c[q] + (d[q] - c[q]) * u) * h), z = EAVE + 9.05 * h; k.box(EDGE, ...p, 0.07, 0.07, z, z + 0.16); } } }

// ---- The low rooms around its foot ----

const TOP = 6.53;
/** One stretch of the low outer wall, with a plinth, a ledge and a parapet. `windows` are spots along it. */
function low(f, u0, u1, o, { windows = [], top = TOP, flat = true } = {}) {
  const w = f.wall(WALL, u0, u1, o, LOW, top - 0.3); for (const u of windows) hooded(w, w.u(u), 0.72, 3.5, 1, { flat, frame: 0.26, deep: 0.34, reach: 0.3 }); w.done();
  w.course(TRIM, 0, w.long, [[0.14, LOW], [0.14, 0.38], [0.02, 0.56]]); w.course(TRIM, 0, w.long, LEDGE(top - 1.12, 0.15, 0.32)); w.course(TRIM, 0, w.long, [[0, top - 0.42], [0.08, top - 0.36], [0.2, top - 0.2], [0.2, top], [-0.3, top], [-0.3, top - 0.9]]); return w;
}
const roof = (f, u0, u1, o0, o1, z = 5.85) => f.box("stone #8f8b83", (u0 + u1) / 2, (o0 + o1) / 2, u1 - u0, o1 - o0, z - 0.3, z);
for (const f of [W, E]) {
  const west = f === W, mid = west ? 13.6 : 10.2, face = west ? 23.05 : 23.95;
  for (const s of [-1, 1]) { const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    low(f, ...o(mid - 0.3, 29.3), 20.45, { windows: (west ? [17.4, 21.65, 25.9] : [13, 17.4, 21.65, 25.9]).map((v) => v * s) }); pier(f, s * 28.75, 20.8, 1.2, LOW, 6.5, { band: 0, cap: 0.55 });
    if (west) { low(f, ...o(9, mid), face, { windows: [s * 11.95] }); pier(f, s * (mid - 0.5), face + 0.3, 1.15, LOW, 6.5, { band: 0, cap: 0.55 }); const at = side([0, f.d[1] * s]), x = [-face, -20.3].map((q) => q * at.d[0]); low(at, min(...x), max(...x), mid); }
    // The bay beside the porch, a little taller, with an art-glass window.
    const front = west ? 27.25 : 23.95, half = west ? 9.6 : 10.2; low(f, ...o(5.4, half), front, { windows: [s * 7.75], top: 7.2, flat: false }); pier(f, s * (half - 0.45), front + 0.35, 1.2, LOW, 7.55, { band: 0, cap: 0.6 });
    const at = side([0, f.d[1] * s]), x = [f.n[0] * front, f.n[0] * 20.3].map((q) => q * at.d[0]); low(at, min(...x), max(...x), half, { top: 7.2 });
  }
  roof(f, -10, 10, 18, west ? 27 : 23.7, 6.5); roof(f, -29, 29, 15, 20.2); if (west) roof(f, -13.4, 13.4, 18, 22.8);
  // The porch: a gable over a deep round arch, with doors of art glass inside.
  const o = 27.7, w = f.wall(WALL, -5.4, 5.4, o, LOW, 11.6, { top: (u) => 11.75 - abs(u - 5.4) * 0.87 }), c = 5.4;
  w.window(c, 0.12, 2.55, west ? 6 : 5, { arch: "round", deep: west ? 1.9 : 0.8, steps: 3, jamb: TRIM, glass: WALL, frame: TRIM, bars: 1, hood: 0.24, hoodOf: TRIM, hoodWide: 0.5, parts: 20 }); w.done(); const back = { ...w, p: (u, z, q = 0) => w.p(u, z, q - (west ? 1.86 : 0.76)) };
  if (west) {
    // Bronze doors under a half-round window, all in a lattice of gold.
    const r = 1.75, z = 2.55; art(back, c, 0.14, z, r * 2, 0.03, { glass: "glass #d8a860", frame: TRIM, edge: 0.2, rows: 0 }); for (const u of [-1.7, -0.86, 0, 0.86, 1.7]) rib(back, "paint #7c5a34", [c + u, 0.14], [c + u, z], u ? 0.1 : 0.16, 0.12); for (const q of [0.35, 1.2, z]) rib(back, "paint #7c5a34", [c - 1.7, q], [c + 1.7, q], 0.12, 0.12); for (let i = 1; i < 8; i++) { const a = (i / 8) * PI; rib(back, "paint #7c5a34", [c, z], [c + 1.6 * cos(a), z + 1.6 * sin(a)], 0.05, 0.09); } for (const q of [0.6, 1.1]) ring(back, "paint #7c5a34", c, z, q, 0.05, 0.09, 14, 0, PI); for (let i = -4; i < 4; i++) for (const s of [-1, 1]) strip(back, GOLD, [c + i * 0.42 + (s < 0 ? 0.42 : 0), 0.4], [c + i * 0.42 + (s < 0 ? 0 : 0.42), 2.5], 0.035, 0.07); for (const s of [-0.12, 0.12]) k.bar(GOLD, back.p(c + s, 0.95, 0.2), back.p(c + s, 1.6, 0.2), 0.05);
    // The words over the arch.
    w.block(TRIM, c - 1.45, c + 1.45, 6.98, 8.2, 0.14); w.block(TRIM, c - 1.6, c + 1.6, 6.86, 7, 0.2); w.block(TRIM, c - 1.6, c + 1.6, 8.16, 8.3, 0.2); letters(w, "paint #6b6357", "HOLINESS TO THE LORD", c, 7.71, 0.19, 0.155); letters(w, "paint #6b6357", "THE HOUSE OF THE LORD", c, 7.27, 0.19, 0.155); w.block(TRIM, c - 0.5, c + 0.5, 8.3, 8.46, 0.14); for (const s of [-1, 1]) rib(w, TRIM, [c + s * 0.42, 8.44], [c + s * 0.08, 9.1], 0.14, 0.14); w.block(TRIM, c - 0.12, c + 0.12, 9, 9.5, 0.2); w.block(TRIM, c - 0.22, c + 0.22, 9.14, 9.26, 0.26);
  } else for (const s of [-1, 0, 1]) { art(back, c + s * 1.25, 0.8, s ? 2.5 : 3, 0.9, 0.03); for (const q of [-1, 1]) rib(back, TRIM, [c + s * 1.25 + q * 0.6, 0.5], [c + s * 1.25 + q * 0.6, s ? 2.5 : 3], 0.14, 0.12); ring(back, TRIM, c + s * 1.25, s ? 2.5 : 3, 0.6, 0.14, 0.12, 10, 0, PI); }
  w.course(TRIM, 0, w.long, [[0.14, LOW], [0.14, 0.12]]); gable(w, c, 5.2, 7.25, 11.7); ridge(f, 5.65, 6.95, 12, 18, 28.05);
  for (const s of [-1, 1]) { pier(f, s * 5.9, 28.05, 1.15, LOW, 7.95, { finial: 1.75, band: 0 }); const at = side([0, f.d[1] * s]), x = [f.n[0] * 27.7, f.n[0] * (west ? 27.2 : 23.9)].map((q) => q * at.d[0]); low(at, min(...x), max(...x), west ? 5.9 : 6.3, { top: 7.2 });
    // A lantern on each pier.
    const [x0, y0] = f.at(s * 5.9, 28.42); k.lathe(IRON, x0, y0, [[0.02, 4.35], [0.1, 4.42], [0.14, 4.5]], 6); k.lathe(GLOW, x0, y0, [[0.13, 4.5], [0.17, 4.95]], 6); k.lathe(IRON, x0, y0, [[0.2, 4.95], [0.2, 5], [0.08, 5.16], [0.02, 5.3]], 6); k.bar(IRON, [...f.at(s * 5.9, 28.02), 5.1], [x0, y0, 5.1], 0.05); }
}
for (const f of [N, S]) {
  for (const s of [-1, 1]) { const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    low(f, ...o(9.2, 20.45), 29.3, { windows: [12.5, 16.9].map((v) => v * s) }); pier(f, s * 19.9, 29.62, 1.2, LOW, 6.5, { band: 0, cap: 0.55 });
    low(f, ...o(6, 9.7), 34.35, { windows: [s * 7.95], flat: true }); pier(f, s * 9.15, 34.75, 1.15, LOW, 6.9, { band: 0, cap: 0.6 });
    const at = side([s * f.d[0], 0]), y = [f.n[1] * 29.3, f.n[1] * 34.35].map((q) => q * at.d[1]); low(at, min(...y), max(...y), 9.7, { windows: [] }); }
  roof(f, -20, 20, 18, 29); roof(f, -9.4, 9.4, 28, 34.1);
  // The lower gable: two narrow windows in a great arch.
  const w = f.wall(WALL, -5.7, 5.7, 35.2, LOW, 10.9, { top: (u) => 10.8 - abs(u - 5.7) * 0.72 }), c = 5.7;
  w.window(c, 0.3, 2.75, 4.9, { arch: "round", deep: 0.35, steps: 3, jamb: TRIM, glass: WALL, frame: TRIM, bars: 1, hood: 0.2, hoodOf: TRIM, hoodWide: 0.42, parts: 20 }); w.done(); const back = { ...w, p: (u, z, q = 0) => w.p(u, z, q - 0.31) };
  for (const s of [-1, 1]) { const x = c + s * 1; art(back, x, 0.8, 3.45, 0.9, 0.03); for (const q of [-1, 1]) rib(back, TRIM, [x + q * 0.62, 0.5], [x + q * 0.62, 3.45], 0.14, 0.12); ring(back, TRIM, x, 3.45, 0.62, 0.14, 0.12, 10, 0, PI); } ring(back, TRIM, c, 4.55, 0.42, 0.1, 0.1, 14); w.course(TRIM, 0, w.long, [[0.14, LOW], [0.14, 0.38], [0.02, 0.56]]);
  // A pointed carving over the arch.
  for (const s of [-1, 1]) { rib(w, TRIM, [c + s * 1.2, 5.75], [c + s * 0.4, 6.6], 0.16, 0.18); rib(w, TRIM, [c + s * 0.4, 6.6], [c + s * 0.1, 7.5], 0.16, 0.18); } w.block(TRIM, c - 0.26, c + 0.26, 7.45, 7.6, 0.24); w.block(TRIM, c - 0.15, c + 0.15, 7.6, 8.1, 0.2);
  gable(w, c, 5.6, 6.8, 10.8); ridge(f, 5.95, 6.55, 11.15, 21, 35.5);
  for (const s of [-1, 1]) { pier(f, s * 6.2, 35.55, 1.1, LOW, 7.7, { finial: 1.7, band: 0 }); const at = side([s * f.d[0], 0]), y = [f.n[1] * 34.3, f.n[1] * 35.2].map((q) => q * at.d[1]); low(at, min(...y), max(...y), 6.5, { top: 7 }); f.box(TRIM, s * 6.2, 28.4, 0.35, 12.2, 5.8, 6.95); f.box(TRIM, s * 6.2, 28.4, 0.5, 12.2, 6.95, 7.07); }
}

// ---- The tower, of white painted boards ----

/** A sunken panel in a frame. */
const panel = (w, u0, u1, z0, z1, m = WHITE, o = 0.09) => { for (const g of [0, 0.22]) { const e = g ? o * 0.6 : o; for (const [a, b] of [[[u0 + g, z0 + g], [u1 - g, z0 + g]], [[u1 - g, z0 + g], [u1 - g, z1 - g]], [[u1 - g, z1 - g], [u0 + g, z1 - g]], [[u0 + g, z1 - g], [u0 + g, z0 + g]]]) rib(w, m, a, b, g ? 0.06 : 0.12, e); } };
const boards = (w, z0, z1, step = 0.26) => { for (let z = z0; z < z1; z += step) k.quad("paint #dfe1e0", w.p(0, z, 0.012), w.p(w.long, z, 0.012), w.p(w.long, z + 0.03, 0.012), w.p(0, z + 0.03, 0.012)); };
const T = 5.54, BASE = rect(0, 0, T * 2, T * 2);
for (let i = 0; i < 4; i++) {
  const w = k.wall(WHITE, BASE[i], BASE[(i + 1) % 4], 26, 32.75), L = w.long; w.done(); boards(w, 29.5, 32.6);
  w.block(WHITE, 0, L, 28.6, 29.75, 0.12); for (const u of [0.32, L - 0.32]) w.block(WHITE, u - 0.32, u + 0.32, 29.6, 32.75, 0.08);
  panel(w, 1, 3.75, 30.15, 32.2); panel(w, L - 3.75, L - 1, 30.15, 32.2); w.block(WHITE, 4.05, L - 4.05, 29.95, 32.4, 0.08); k.quad("paint #6e7376", w.p(4.3, 30.15, 0.09), w.p(L - 4.3, 30.15, 0.09), w.p(L - 4.3, 32.2, 0.09), w.p(4.3, 32.2, 0.09)); for (let z = 30.2; z < 32.2; z += 0.17) k.quad("paint #c9cccc", w.p(4.3, z, 0.1), w.p(L - 4.3, z, 0.1), w.p(L - 4.3, z + 0.12, 0.19), w.p(4.3, z + 0.12, 0.19));
  // A railing of crosses in circles between posts.
  const at = { ...w, p: (u, z, o = 0) => w.p(u, z, o - 0.1) }, z0 = 33.12, posts = [0.05, 3.55, L - 3.55, L - 0.05]; for (const u of posts) { const [x, y] = at.p(u, 0, 0); if (u < L - 1) { k.box(WHITE, x, y, 0.62, 0.62, z0, 34.02); k.box(WHITE, x, y, 0.78, 0.78, 34.02, 34.14); } if (u < 1) k.lathe(WHITE, x, y, [[0.12, 34.12], [0.1, 34.26], [0.26, 34.42], [0.33, 34.58], [0.24, 34.74], [0.06, 34.86], [0.1, 34.95], [0.01, 35.08]], 12); else k.lathe(WHITE, x, y, [[0.1, 34.12], [0.17, 34.24], [0.1, 34.36], [0.01, 34.42]], 8); }
  for (let j = 0; j < 3; j++) { const [a, b] = [posts[j] + 0.3, posts[j + 1] - 0.3], many = 4, step = (b - a) / many; for (const z of [z0 + 0.06, z0 + 0.82]) k.bar(WHITE, at.p(a, z), at.p(b, z), 0.2, 0.12); for (let q = 0; q < many; q++) { const u = a + (q + 0.5) * step, z = z0 + 0.44, r = 0.31; for (const [x, y] of [[1, 1], [1, -1]]) k.bar(WHITE, at.p(u - x * r, z - y * r), at.p(u + x * r, z + y * r), 0.1, 0.1); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const e = [[u + x * 0.33 - y * 0.16, z + y * 0.33 - x * 0.16], [u + x * 0.2, z + y * 0.2], [u + x * 0.33 + y * 0.16, z + y * 0.33 + x * 0.16]]; k.bar(WHITE, at.p(...e[0]), at.p(...e[1]), 0.07, 0.08); k.bar(WHITE, at.p(...e[1]), at.p(...e[2]), 0.07, 0.08); } if (q) k.bar(WHITE, at.p(a + q * step, z0), at.p(a + q * step, z0 + 0.8), 0.07, 0.08); } }
}
k.molding(WHITE, BASE, [[0, 32.5], [0.1, 32.58], [0.42, 32.84], [0.5, 32.9], [0.5, 33.05], [0.1, 33.14]]); k.flat(WHITE, k.inset(BASE, -0.2), 33.1);
const oct = (flat, n = 0) => gon(0, 0, flat / cos(PI / 8) + n, 8);
k.skin(WHITE, [[oct(4.42), 33], [oct(4.42), 36.15]], { cap: false }); k.molding(WHITE, oct(4.42), [[0.09, 33], [0.09, 33.5], [0, 33.56]]); k.skin(WHITE, [[oct(4.42), 36.1], [oct(4.58), 36.22], [oct(4.58), 36.34], [oct(4.18), 36.7], [oct(4.18), 38.2]], { cap: false }); k.molding(WHITE, oct(4.18), [[0, 38.1], [0.12, 38.2], [0.2, 38.32], [0.2, 38.42], [-0.3, 38.55]]);
{ const a = oct(4.42), b = oct(4.18), c = oct(3.88); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8;
  boards(k.wall(WHITE, a[i], a[j], 33.6, 33.61), 33.75, 36.05); const m = k.wall(WHITE, b[i], b[j], 36.7, 36.71); panel(m, 0.45, m.long - 0.45, 36.95, 38);
  // The belfry: two narrow lights under a round arch on each of its eight sides, with flat posts at the corners.
  const w = k.wall(WHITE, c[i], c[j], 38.4, 43.55), u = w.long / 2; w.window(u, 38.62, 41.35, 2.15, { arch: "round", deep: 0.26, steps: 2, jamb: WHITE, glass: WHITE, frame: WHITE, bars: 1, bar: 0.05, hood: 0.12, hoodOf: WHITE, hoodWide: 0.2, parts: 14 }); w.done(); const back = { ...w, p: (x, z, o = 0) => w.p(x, z, o - 0.23) };
  for (const s of [-1, 1]) { art(back, u + s * 0.44, 38.8, 41.35, 0.6, 0.02, { arch: "pointed", glass: ROSE, frame: "paint #5d4636", lead: "paint #6a4a3a", rows: 7, edge: 0.06 }); w.block(WHITE, u + s * 1.42 - 0.17, u + s * 1.42 + 0.17, 38.4, 43.5, 0.1); w.block(WHITE, u + s * 1.42 - 0.22, u + s * 1.42 + 0.22, 41.2, 41.38, 0.17); w.block(WHITE, u + s * 1.42 - 0.22, u + s * 1.42 + 0.22, 38.4, 38.75, 0.15); }
  rib(back, WHITE, [u, 38.7], [u, 41.9], 0.16, 0.1); w.block(WHITE, u - 0.1, u + 0.1, 42.52, 42.8, 0.2); w.course(WHITE, 0, w.long, LEDGE(43, 0.08, 0.16));
} }
k.molding(WHITE, oct(3.88), [[0, 43.3], [0.1, 43.42], [0.16, 43.6], [0.42, 43.86], [0.55, 43.94], [0.55, 44.1], [0.12, 44.32], [-0.1, 44.34], [-0.1, 45.12], [-0.02, 45.16], [-0.02, 45.28], [-0.4, 45.28]]);
for (const [x, y] of oct(3.8)) { k.box(WHITE, x, y, 0.34, 0.34, 44.3, 45.42); k.lathe(WHITE, x, y, [[0.07, 45.4], [0.16, 45.56], [0.13, 45.7], [0.02, 45.78]], 8); }
// The spire: eight slate sides that flare a little at the foot, with a rolled edge on each corner, two bulbs, and a spike.
const rings = [[3.42, 45.1], [3.2, 45.9], [2.92, 47.2], [0.42, 60.45]]; k.skin(SLATE, rings.map(([r, z]) => [oct(r), z]), { cap: false }); for (let i = 0; i < 8; i++) for (let j = 0; j + 1 < rings.length; j++) k.bar(EDGE, [...oct(rings[j][0])[i], rings[j][1] + 0.02], [...oct(rings[j + 1][0])[i], rings[j + 1][1] + 0.02], 0.13);
k.lathe("metal #3a3d40", 0, 0, [[0.4, 60.3], [0.62, 60.5], [0.68, 60.65], [0.6, 60.8], [0.34, 60.92], [0.24, 61.2], [0.22, 61.8], [0.32, 62], [0.6, 62.16], [0.84, 62.42], [0.86, 62.52], [0.6, 62.78], [0.32, 62.92], [0.17, 63.1], [0.12, 63.9], [0.05, 65.1], [0.09, 65.18], [0.09, 65.26], [0.01, 65.57]], 20);
// The land falls about a meter from west to east under it. The temple stands half a meter above the middle, level with the paving at its west door.
for (const p of k.s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += 0.5;
k.save(out);
