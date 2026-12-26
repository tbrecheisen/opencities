// The Assembly Hall on Temple Square in Salt Lake City: a small Gothic hall of rough granite with white trim, a lantern tower in the middle and twenty-four white pinnacles.
// Its plan comes from OpenStreetMap, and the height of its roofs, ledges and pinnacles from the public 2013 laser scan. Windows, trim and the tower follow openly licensed photos on Wikimedia Commons.
//   node site/scripts/art/salt-lake-assembly-hall.mjs OUT.glb
import { archOf, gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, max, min, sin, round, hypot } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/salt-lake-assembly-hall.mjs OUT.glb");
const k = kit(), WALL = "flood #b0ab9e", BASE = "flood #a7a295", STEP = "stone #c9bda9", TRIM = "flood #f0eee8", SUNK = "flood #d6d4ce", TOWER = "flood #f0eee8", DOME = "copper #e3e4e3", ROOF = "slate #837567", RIDGE = "slate #75685b", GLASS = "glass #434a4e", FRAME = "paint #e9e5d9", OAK = "paint #a5733a", LOW = -4;

/** A straight bar whose sides face outward. */
k.bar = (m, a, b, w, h = w) => {
  const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, u = d.map((v) => v / l), s = abs(u[2]) > 0.95 ? [1, 0, 0] : [u[1] / hypot(u[0], u[1]), -u[0] / hypot(u[0], u[1]), 0], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], at = (p, i, j) => p.map((v, q) => v + (s[q] * i * w + t[q] * j * h) / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  c.forEach(([i, j], n) => { const [x, y] = c[(n + 1) % 4]; k.quad(m, at(a, i, j), at(b, i, j), at(b, x, y), at(a, x, y)); }); k.quad(m, ...c.map(([i, j]) => at(a, i, j))); k.quad(m, ...[...c].reverse().map(([i, j]) => at(b, i, j)));
};

// ---- The plan: a hall with a gabled front in the middle of each side ----

const X0 = -18.35, X1 = 18.3, Y0 = -11, Y1 = 10, CY = -0.5, CX = 2.85, EAVE = 10.45, FLAT = 11.35, HALF = 4.55, APEX = 18.9, EAST = 21.1, WEST = -21.25, NORTH = 12.7, SOUTH = -13.75;

/** A band that follows a list of points on a wall, `wide` meters deep and `out` in front of it. */
const strap = (w, m, pts, wide, o, back = 0) => {
  const list = pts.filter((q, i) => !i || hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 0.004), d = list.slice(1).map((b, i) => { const a = list[i], l = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), p = w.p;
  const far = list.map((q, i) => { const e = d[max(0, i - 1)], f = d[min(d.length - 1, i)], g = max(0.5, 1 + e[0] * f[0] + e[1] * f[1]); return [q[0] + ((e[0] + f[0]) * wide) / g, q[1] + ((e[1] + f[1]) * wide) / g]; });
  for (let i = 0; i + 1 < list.length; i++) { const [a, b, A, B] = [list[i], list[i + 1], far[i], far[i + 1]]; k.quad(m, p(...a, o), p(...b, o), p(...B, o), p(...A, o)); k.quad(m, p(...A, o), p(...B, o), p(...B, back), p(...A, back)); k.quad(m, p(...a, back), p(...b, back), p(...b, o), p(...a, o)); if (back < -0.05) k.quad(m, p(...b, back), p(...a, back), p(...A, back), p(...B, back)); }
  for (const [i, f] of [[0, 1], [list.length - 1, 0]]) { const q = [p(...list[i], back), p(...list[i], o), p(...far[i], o), p(...far[i], back)]; k.quad(m, ...(f ? q : q.reverse())); }
};
/** A white label over a window: it follows the arch, and turns out at its feet. */
const label = (w, u, spring, wide, rise, { arch = "round", m = TRIM, thick = 0.21, o = 0.22, drop = 0.28, ear = 0.17 } = {}) => {
  const c = archOf(arch, 14).map(([x, y]) => [u + x * (wide + 0.16), spring + 0.03 + y * rise * (wide + 0.16)]);
  strap(w, m, [[c[0][0], spring - drop], ...c, [c.at(-1)[0], spring - drop]], thick, o);
  for (const s of [-1, 1]) w.block(m, u + s * (wide / 2 + 0.08 + thick / 2) - (thick / 2 + (s < 0 ? ear : 0)), u + s * (wide / 2 + 0.08 + thick / 2) + (thick / 2 + (s > 0 ? ear : 0)), spring - drop - 0.17, spring - drop, o);
};
/** A hood in the shape of an onion: round at the sides, then bent the other way up to a point `up` meters over its round top. */
const ogee = (w, u, z, R, up, { m = TRIM, thick = 0.2, o = 0.2, from = PI, squash = 1 } = {}) => {
  const pts = [], n = 18; for (let i = 0; i <= n; i++) { const t = i / n, a = from * (1 - t) + (PI / 2) * t, x = R * cos(a), q = max(0, 1 - abs(x) / (R * 0.62)); pts.push([x, R * sin(a) * squash + up * q ** 2.1]); }
  strap(w, m, pts.map(([x, y]) => [u + x, z + y]), thick, o); strap(w, m, [...pts].reverse().map(([x, y]) => [u - x, z + y]), thick, o);
};
/** Two lights of leaded glass under one flat arch, as on the sides. */
const pair = (w, u, z0, spring, wide = 1.5) => {
  w.window(u, z0, spring, wide, { arch: "round", rise: 0.36, deep: 0.42, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.11 });
  const o = -0.3; w.block(FRAME, u - 0.11, u + 0.11, z0, spring + wide * 0.17, o, { back: -0.42 });
  for (const s of [-1, 1]) { const c = u + s * wide * 0.27, h = wide * 0.19; for (const q of [-1, 1]) w.block(FRAME, c + q * h - 0.04, c + q * h + 0.04, z0, spring, o - 0.03, { back: -0.42 }); w.block(FRAME, c - h, c + h, spring - 0.06, spring + 0.02, o - 0.03, { back: -0.42 }); const many = 2; for (let i = 1; i < many; i++) w.block(FRAME, c - h, c + h, z0 + ((spring - z0) * i) / many - 0.03, z0 + ((spring - z0) * i) / many + 0.03, o - 0.05, { back: -0.42 }); }
  w.block(FRAME, u - wide / 2, u + wide / 2, z0, z0 + 0.12, o, { back: -0.42 });
  label(w, u, spring, wide, 0.36);
  w.block(TRIM, u - wide / 2 - 0.3, u + wide / 2 + 0.3, z0 - 0.26, z0, 0.2);
};
/** The ledge under the roof, its small brackets, and the pierced railing on top. */
const crown = (w, u0, u1) => {
  w.course(TRIM, u0, u1, [[0.02, EAVE - 1.15], [0.12, EAVE - 1.1], [0.12, EAVE - 0.55], [0.06, EAVE - 0.5], [0.06, EAVE - 0.16], [0.34, EAVE - 0.02], [0.4, EAVE + 0.14], [0.4, EAVE + 0.24], [0, EAVE + 0.3]]);
  const n = max(2, round((u1 - u0) / 0.42)); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) / n) * (u1 - u0); w.block(TRIM, u - 0.09, u + 0.09, EAVE - 0.48, EAVE - 0.08, 0.24); }
  // The railing: a rail below and above, and crosses with a small ring between posts.
  const a = EAVE + 0.3, b = FLAT + 0.05, m = max(2, round((u1 - u0) / 0.78)), step = (u1 - u0) / m, bk = { back: -0.06 }; k.quad("dull #6a6660", w.p(u0, a - 0.02, -0.2), w.p(u1, a - 0.02, -0.2), w.p(u1, a - 0.02, -0.7), w.p(u0, a - 0.02, -0.7));
  w.block(TRIM, u0, u1, a - 0.05, a + 0.13, 0.16, bk); w.block(TRIM, u0, u1, b - 0.14, b, 0.2, { back: -0.1 });
  for (let i = 0; i <= m; i++) { const u = u0 + i * step; if (i && i < m) w.block(TRIM, u - 0.05, u + 0.05, a, b - 0.1, 0.13, bk); if (i === m) break; const p = (x, z) => w.p(x, z, 0.05); k.bar(TRIM, p(u, a + 0.1), p(u + step, b - 0.12), 0.11, 0.12); k.bar(TRIM, p(u + step, a + 0.1), p(u, b - 0.12), 0.11, 0.12); const c = [u + step / 2, (a + b) / 2]; for (let q = 0; q < 8; q++) { const [e, f] = [q, q + 1].map((v) => (v / 8) * 2 * PI); k.bar(TRIM, p(c[0] + 0.17 * cos(e), c[1] + 0.17 * sin(e)), p(c[0] + 0.17 * cos(f), c[1] + 0.17 * sin(f)), 0.07, 0.13); } }
};

// ---- Pinnacles ----

/** The white top of a pier: a molded foot, a shaft with a lancet sunk in each side, a steep gable over every lancet, and a slender spire. `n` is 4 or 8 sides. */
function top(x, y, r, low, tip, n = 4) {
  const s = (q) => (n === 4 ? rect(x, y, q * 2, q * 2) : gon(x, y, q / cos(PI / 8), 8)), H = tip - low, body = low + H * (n === 4 ? 0.3 : 0.31), half = n === 4 ? 1 : Math.tan(PI / 8), R = r * 0.86;
  k.skin(TRIM, [[s(r * 1.04), low - 0.05], [s(r * 1.26), low + 0.1], [s(r * 1.26), low + 0.24], [s(r * 1.1), low + 0.34], [s(r * 0.98), low + 0.62], [s(R), low + 0.7]], { base: true, cap: false });
  const ring = s(R), rise = n === 4 ? r * 2.1 : r * 1.25;
  for (let i = 0; i < n; i++) {
    const w = k.wall(TRIM, ring[i], ring[(i + 1) % n], low + 0.65, body + 0.05), L = w.long, c = L / 2, W = L * (n === 4 ? 0.5 : 0.52), P = w.p, g = body + rise, e = n === 4 ? 0.13 : 0.03, o = n === 4 ? 0.2 : 0.16;
    w.window(c, low + 0.86, body - W * 0.55, W, { arch: "pointed", deep: 0.13, glass: SUNK, frame: TRIM, bars: 1, bar: 0.02, parts: 8 }); w.done();
    // The gable: two raked boards in front of a flat field, going back into the spire.
    k.tri(TRIM, P(0, body, 0.02), P(L, body, 0.02), P(c, g - 0.2, 0.02));
    for (const q of [[[-e, body - 0.12], [c, g]], [[c, g], [L + e, body - 0.12]]]) strap(w, TRIM, q, n === 4 ? 0.17 : 0.1, o);
    k.quad(TRIM, P(c, g + 0.12, 0), P(L + e, body, 0), P(L, body, -0.1), P(c, g + 0.05, -L * (n === 4 ? 0.42 : 0.7))); k.quad(TRIM, P(-e, body, 0), P(c, g + 0.12, 0), P(c, g + 0.05, -L * (n === 4 ? 0.42 : 0.7)), P(0, body, -0.1)); if (n === 4) for (const [a, b] of [[-e, 0], [L, L + e]]) k.quad(TRIM, P(a, body - 0.14, -0.05), P(b, body - 0.14, -0.05), P(b, body - 0.14, o), P(a, body - 0.14, o));
    w.block(TRIM, -e, 0.12, body - 0.3, body - 0.08, o); w.block(TRIM, L - 0.12, L + e, body - 0.3, body - 0.08, o);
  }
  void half;
  k.skin(TRIM, [[s(R * 0.99), body - 0.05], [s(R * (n === 4 ? 0.72 : 0.84)), body + rise * 0.8], [s(0.05), tip - 0.42]]);
  k.lathe(TRIM, x, y, [[0.05, tip - 0.5], [0.13, tip - 0.4], [0.13, tip - 0.34], [0.05, tip - 0.27], [0.1, tip - 0.17], [0.01, tip]], 8);
}
/** A square pier of granite. A corner pier is thicker at its foot. It carries a pointed white hood at the ledge, with a turned drop on it, and ends in a pinnacle. `faces` are the sides you see. */
function pier(x, y, w, tip, { low = LOW, head = 12.45, faces = [0, 1, 2, 3], wide = 0 } = {}) {
  const s = (q) => rect(x, y, q, q);
  if (wide) { k.skin(WALL, [[s(w + wide), low], [s(w + wide), 4.35]], { cap: false }); k.skin(STEP, [[s(w + wide + 0.03), 4.35], [s(w + wide + 0.03), 4.5], [s(w), 4.95]], { cap: false }); } k.skin(WALL, [[s(w), wide ? 4.9 : low], [s(w), head]]);
  const ring = s(w);
  for (const i of faces) {
    const v = k.wall(TRIM, ring[i], ring[(i + 1) % 4], 0, 1), L = v.long, c = L / 2, foot = EAVE - 0.75, peak = EAVE + 0.5;
    strap(v, TRIM, [[-0.22, foot], [c, peak], [c + 0.001, peak]], 0.3, 0.34); strap(v, TRIM, [[c, peak], [L + 0.22, foot]], 0.3, 0.34); v.block(TRIM, -0.22, 0.02, foot - 0.12, foot + 0.12, 0.34); v.block(TRIM, L - 0.02, L + 0.22, foot - 0.12, foot + 0.12, 0.34);
    k.lathe(TRIM, ...v.p(c, 0, 0.36).slice(0, 2), [[0.01, peak - 0.95], [0.09, peak - 0.8], [0.05, peak - 0.68], [0.12, peak - 0.5], [0.12, peak - 0.1], [0.07, peak + 0.05], [0.13, peak + 0.42], [0.08, peak + 0.6], [0.1, peak + 0.72], [0.01, peak + 0.95]], 8);
  }
  top(x, y, w * 0.52, head, tip);
}
/** An eight-sided turret beside a big gable, with narrow niches near its top. */
function turret(x, y, r, tip) {
  const g = (q) => gon(x, y, q / cos(PI / 8), 8), head = 14.35;
  k.skin(WALL, [[g(r + 0.05), LOW], [g(r + 0.05), 10.7], [g(r + 0.13), 10.82], [g(r + 0.13), 10.98], [g(r), 11.12]], { cap: false }); k.skin(WALL, [[g(r), 13.1], [g(r + 0.1), 13.22], [g(r + 0.1), 13.36], [g(r - 0.02), 13.46], [g(r - 0.02), head]]);
  const ring = g(r); for (let i = 0; i < 8; i++) { const w = k.wall(WALL, ring[i], ring[(i + 1) % 8], 11.1, 13.12), L = w.long; w.window(L / 2, 11.3, 12.95, L * 0.42, { deep: 0.2, glass: "ashlar #7f796f", frame: WALL, bars: 1, bar: 0.02 }); w.done(); }
  top(x, y, r * 0.86, head, tip, 8);
}

// ---- The four sides ----

const BAYS = [], bay = (a, b) => BAYS.push([a, b]), NX = [-18.35, -13.05, -7.3, -1.8], NX2 = [7.5, 12.9, 18.3];
for (const list of [NX, NX2]) for (let i = 0; i + 1 < list.length; i++) { bay([list[i], Y0], [list[i + 1], Y0]); bay([list[i + 1], Y1], [list[i], Y1]); }
const arm = CY + HALF, foot = CY - HALF; bay([X1, Y0], [X1, foot]); bay([X1, arm], [X1, Y1]); bay([X0, foot], [X0, Y0]); bay([X0, Y1], [X0, arm]);
for (const [a, b] of BAYS) {
  const w = k.wall(WALL, a, b, LOW, EAVE + 0.35), u = w.long / 2;
  pair(w, u, 1.15, 2.75, 1.6); pair(w, u, 4.95, 7.7, 1.6);
  w.course(BASE, 0, w.long, [[0.14, LOW], [0.14, 0.55], [0, 0.68]]); w.course(BASE, 0, w.long, [[0, 4.28], [0.07, 4.34], [0.07, 4.5], [0, 4.6]]);
  k.lathe(TRIM, ...w.p(w.long - 0.42, 0, 0.12).slice(0, 2), [[0.06, 0], [0.06, EAVE - 0.7]], 6);
  crown(w, 0.3, w.long - 0.3); w.done();
}
for (const x of [-13.05, -7.3, 12.9]) for (const s of [-1, 1]) pier(x, s < 0 ? Y0 - 0.1 : Y1 + 0.1, 1.25, abs(x) < 8 ? 20.2 : 19.4, { faces: [s < 0 ? 0 : 2] });
for (const x of [X0, X1]) for (const y of [Y0, Y1]) pier(x + (x > 0 ? 0.05 : -0.05), y + (y > 0 ? 0.05 : -0.05), 1.45, 19.4, { faces: [y < 0 ? 0 : 2, x > 0 ? 1 : 3], wide: 0.42 });

/** A big gabled front with its door. `o` is the middle of its foot, `face` the way it looks: 0 east, 1 north, 2 west, 3 south. `back` is how far behind it the side walls go. */
function front(o, face0, back) {
  const a = (face0 * PI) / 2, F = [cos(a), sin(a)], S = [-sin(a), cos(a)], q = (s, f) => [o[0] + S[0] * s + F[0] * f, o[1] + S[1] * s + F[1] * f];
  const w = k.wall(WALL, q(-HALF, 0), q(HALF, 0), LOW, EAVE, { top: (u) => 11 + (APEX - 11) * (1 - abs(u - HALF) / HALF) }), u = w.long / 2, slope = (APEX - 11) / HALF;
  // The round window with a six-pointed star, and a narrow lancet on both sides of the porch.
  w.rose(u, 12.15, 1.12, { glass: "glass #565d5c", frame: TRIM, deep: 0.45, spokes: 0, hood: 0, n: 28, bar: 0.1 });
  { const c = (t, r = 0.98) => w.p(u + r * cos(t), 12.15 + r * sin(t), -0.36); for (const s of [0, 1]) for (let i = 0; i < 3; i++) k.bar(FRAME, c(PI / 2 + s * PI + (i / 3) * 2 * PI), c(PI / 2 + s * PI + ((i + 1) / 3) * 2 * PI), 0.09, 0.09); for (let i = 0; i < 12; i++) k.bar(FRAME, c((i / 12) * 2 * PI, 0.3), c(((i + 1) / 12) * 2 * PI, 0.3), 0.06, 0.07); }
  { // Its hood sweeps up to a point with a finial, and ends in two hanging drops. Around the window lies a ring of cut stone.
    const R = 1.5, c = 12.15; ogee(w, u, c, R, 0.75, { thick: 0.26, o: 0.3 });
    for (let i = 0; i < 22; i++) { const [e, f] = [i, i + 1].map((v) => (v / 22) * 2 * PI), t = (r, q) => w.p(u + r * cos(q), c + r * sin(q), 0.05); k.quad(BASE, t(1.12, e), t(1.56, e), t(1.56, f - 0.02), t(1.12, f - 0.02)); }
    for (const s of [-1, 1]) k.lathe(TRIM, ...w.p(u + s * (R + 0.13), 0, 0.2).slice(0, 2), [[0.02, c - 0.62], [0.13, c - 0.5], [0.16, c - 0.36], [0.1, c - 0.24], [0.2, c - 0.12], [0.24, c + 0.02], [0.16, c + 0.08]], 10);
    k.lathe(BASE, ...w.p(u, 0, 0.18).slice(0, 2), [[0.1, 14.3], [0.09, 14.55], [0.2, 14.68], [0.2, 14.78], [0.1, 14.88], [0.16, 15.1], [0.01, 15.4]], 8);
  }
  for (const s of [-1, 1]) { const v = u + s * 2.78; w.window(v, 5.5, 7.7, 0.62, { arch: "pointed", deep: 0.35, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, rows: 3, bar: 0.08 }); label(w, v, 7.7, 0.62, 1, { arch: "pointed", thick: 0.2, o: 0.16, ear: 0.2 }); w.block(TRIM, v - 0.5, v + 0.5, 5.28, 5.5, 0.18); }
  // The door of oak, a curved light over it and an onion-shaped hood, and a lancet above.
  w.window(u, 0.5, 3.3, 1.95, { arch: "round", rise: 0.34, deep: 0.4, glass: OAK, frame: FRAME, jamb: TRIM, bars: 1, bar: 0.1, parts: 14 });
  for (const s of [-1, 1]) { const v = u + s * 0.46; w.block(OAK, v - 0.42, v + 0.42, 0.53, 2.78, -0.33, { back: -0.42 }); for (const [z0, z1] of [[0.72, 1.62], [1.78, 2.62]]) { for (const z of [z0, z1]) w.block("paint #8f6230", v - 0.3, v + 0.3, z - 0.02, z + 0.02, -0.31, { back: -0.34 }); for (const e of [-0.3, 0.3]) w.block("paint #8f6230", v + e - 0.02, v + e + 0.02, z0, z1, -0.31, { back: -0.34 }); } k.bar("metal #3a3128", w.p(u + s * 0.09, 1.45, -0.28), w.p(u + s * 0.09, 1.85, -0.28), 0.05); }
  w.block(FRAME, u - 0.97, u + 0.97, 2.8, 2.95, -0.28, { back: -0.42 }); w.block("glass #4a4438", u - 0.86, u + 0.86, 2.95, 3.45, -0.36, { back: -0.42 }); for (const e of [-0.4, 0, 0.4]) w.block(FRAME, u + e - 0.02, u + e + 0.02, 2.95, 3.5, -0.34, { back: -0.42 });
  ogee(w, u, 3.42, 1.14, 0.95, { thick: 0.25, o: 0.24, squash: 0.45 }); for (const s of [-1, 1]) { w.block(TRIM, u + s * 1.26 - 0.13, u + s * 1.26 + 0.13, 2.95, 3.5, 0.24); w.block(TRIM, u + s * 1.36 - 0.22, u + s * 1.36 + 0.22, 2.78, 2.98, 0.27); } k.lathe(TRIM, ...w.p(u, 0, 0.16).slice(0, 2), [[0.1, 4.75], [0.18, 4.92], [0.18, 5], [0.08, 5.1], [0.01, 5.28]], 8);
  w.window(u, 5.55, 7.45, 0.95, { arch: "pointed", deep: 0.35, glass: GLASS, frame: FRAME, jamb: TRIM, bars: 1, rows: 1, bar: 0.09 }); label(w, u, 7.45, 0.95, 1, { arch: "pointed", thick: 0.2, o: 0.2, ear: 0.26 }); w.block(TRIM, u - 0.7, u + 0.7, 5.3, 5.55, 0.2);
  // The wide white boards along the gable: a smooth edge, and a row of pointed arches hanging from it.
  for (const [g, h] of [[[u - HALF + 0.3, 11 + slope * 0.3], [u, APEX]], [[u, APEX], [u + HALF - 0.3, 11 + slope * 0.3]]]) {
    const l = hypot(h[0] - g[0], h[1] - g[1]), d = [(h[0] - g[0]) / l, (h[1] - g[1]) / l], n = [-d[1], d[0]], at = (t, b) => [g[0] + d[0] * t + n[0] * b, g[1] + d[1] * t + n[1] * b], line = (b, wide, o, back = 0) => strap(w, TRIM, [at(0, b), at(l, b)], wide, o, back);
    strap(w, SUNK, [at(0, -0.98), at(l, -0.98)], 1.1, 0.2, -0.25); line(-0.36, 0.5, 0.42, -0.2); line(0.1, 0.16, 0.55, -0.4); line(-1.02, 0.1, 0.28);
    const many = round(l / 0.56), st = l / many; for (let i = 0; i <= many; i++) { const t = min(l - 0.09, max(0.09, i * st)), f = (a, b) => w.p(...at(a, b), 0.4), e = (a, b) => w.p(...at(a, b), 0.18); for (const [p, q] of [[-0.09, 0.09]]) { k.quad(TRIM, f(t + p, -0.78), f(t + q, -0.78), f(t + q, -0.34), f(t + p, -0.34)); k.quad(TRIM, e(t + p, -0.78), f(t + p, -0.78), f(t + p, -0.34), e(t + p, -0.34)); k.quad(TRIM, f(t + q, -0.78), e(t + q, -0.78), e(t + q, -0.34), f(t + q, -0.34)); k.quad(TRIM, e(t + p, -0.78), e(t + q, -0.78), f(t + q, -0.78), f(t + p, -0.78)); } if (i < many) for (const [a, b] of [[t + 0.09, t + st / 2], [t + st - 0.09, t + st / 2]]) { const tri = [f(a, -0.6), f(b, -0.36), f(a, -0.36)]; k.tri(TRIM, ...(a < b ? tri : tri.reverse())); const side = [f(a, -0.6), f(b, -0.36), e(b, -0.36), e(a, -0.6)]; k.quad(TRIM, ...(a < b ? side.reverse() : side)); } }
  }
  w.done();
  // Side walls behind the front, up to the hall, and the steep roof.
  for (const s of [-1, 1]) { const c = s < 0 ? [q(-HALF, -back), q(-HALF, 0)] : [q(HALF, 0), q(HALF, -back)], v = k.wall(WALL, ...c, LOW, EAVE + 0.35); v.course(TRIM, 0, v.long, [[0.02, EAVE - 1.15], [0.12, EAVE - 1.1], [0.12, EAVE - 0.5], [0.4, EAVE], [0.4, EAVE + 0.24], [0, EAVE + 0.35]]); v.done(); }
  const roof = (s, f, z) => [...q(s, f), z], R0 = 11.25, deep = face0 % 2 ? 9.5 : 11.8, H = APEX - 0.12;
  k.quad(ROOF, roof(HALF + 0.1, -deep, R0), roof(0, -deep, H), roof(0, -0.2, H), roof(HALF + 0.1, -0.2, R0)); k.quad(ROOF, roof(0, -deep, H), roof(-HALF - 0.1, -deep, R0), roof(-HALF - 0.1, -0.2, R0), roof(0, -0.2, H));
  k.tri(ROOF, roof(HALF + 0.1, -deep, R0), roof(-HALF - 0.1, -deep, R0), roof(0, -deep, H));
  k.bar(RIDGE, roof(0, 0.1, H + 0.04), roof(0, -deep + 2, H + 0.04), 0.3, 0.14);
  // Turrets at both sides, and a pinnacle that rides on the point of the gable.
  for (const s of [-1, 1]) turret(...q(s * (HALF + 0.25), -0.1), 0.78, 21.7);
  { const [x, y] = q(0, -0.05); k.box("stone #7d7062", x, y, 0.92, 0.92, APEX - 0.95, APEX + 0.62); top(x, y, 0.5, APEX + 0.62, 26.1, 8); }
  // The porch: a steep hood with a white scalloped edge and a white ceiling, on two piers of granite.
  const pf = 2.05, half = 2.98, eave = 4.6, peak = 9.85, l = hypot(half, peak - eave), E = [[0, 0.98], [0.035, 1.06], [0.07, 1.02], [0.1, 0.86], [0.13, 0.78], [0.16, 0.86], [0.19, 0.88], [0.215, 0.76], [0.24, 0.62], [0.3, 0.5], [0.4, 0.4], [0.52, 0.36], [0.66, 0.37], [0.8, 0.45], [0.92, 0.58], [1, 0.74]];
  for (const s of [-1, 1]) {
    // Spots on the slope: `t` from the eave to the peak, `d` straight in from its edge, `f` out from the wall.
    const at = (t, d, f) => { const c = (peak - eave) / l, e = half / l, x = half * (1 - t) - d * c, z = eave + (peak - eave) * t - d * e; return [...q(s * max(0, x), f), z]; }, face = (m, a, b, c, d) => k.quad(m, ...(s > 0 ? [a, b, c, d] : [d, c, b, a]));
    for (let i = 0; i + 1 < E.length; i++) { const [[t0, d0], [t1, d1]] = [E[i], E[i + 1]]; face(TRIM, at(t0, 0, pf), at(t1, 0, pf), at(t1, d1, pf), at(t0, d0, pf)); face(TRIM, at(t0, d0, pf), at(t1, d1, pf), at(t1, d1, pf - 0.24), at(t0, d0, pf - 0.24)); face(TRIM, at(t1, 0.1, pf - 0.24), at(t0, 0.1, pf - 0.24), at(t0, d0, pf - 0.24), at(t1, d1, pf - 0.24)); }
    face(TRIM, at(0, 0, pf), at(0, 0.98, pf), at(0, 0.98, 0), at(0, 0, 0));
    face(TRIM, at(0, 0.24, pf - 0.2), at(0.97, 0.24, pf - 0.2), at(0.97, 0.24, 0), at(0, 0.24, 0));
    // A raised edge on the front, the shingles, and a gutter with a pipe.
    for (const [d, g, o] of [[-0.02, 0.17, 0.09], [0.24, 0.05, 0.05]]) { face(TRIM, at(0, d, pf + o), at(1, d, pf + o), at(1, d + g, pf + o), at(0, d + g, pf + o)); face(TRIM, at(0, d + g, pf + o), at(1, d + g, pf + o), at(1, d + g, pf), at(0, d + g, pf)); face(TRIM, at(1, d, pf + o), at(0, d, pf + o), at(0, d, pf), at(1, d, pf)); }
    face(ROOF, at(-0.02, -0.07, 0), at(1, -0.07, 0), at(1, -0.07, pf + 0.06), at(-0.02, -0.07, pf + 0.06)); face("paint #cfc8ba", at(-0.02, -0.07, pf + 0.07), at(1, -0.07, pf + 0.07), at(1, 0, pf + 0.07), at(-0.02, 0, pf + 0.07)); k.bar(TRIM, at(-0.01, -0.02, 0), at(-0.01, -0.02, pf + 0.05), 0.16, 0.14); k.lathe(TRIM, ...q(s * 2.86, 0.9), [[0.055, 0], [0.055, eave - 0.05]], 6);
    const [x, y] = q(s * 2.12, 0.55), dd = face % 2 ? 0 : 0; void dd; k.prism(WALL, rect(x, y, 1.25, 0.95, face0 * 90), LOW, eave - 0.42, {}); k.prism(BASE, rect(x, y, 1.42, 1.1, face0 * 90), LOW, 0.62, {}); k.prism(TRIM, rect(x, y, 1.38, 1.08, face0 * 90), eave - 0.44, eave - 0.2, { base: true });
  }
  k.bar(RIDGE, [...q(0, 0), peak + 0.1], [...q(0, pf + 0.1), peak + 0.1], 0.2, 0.12); k.lathe(TRIM, ...q(0, pf + 0.02), [[0.02, peak - 1.35], [0.12, peak - 1.2], [0.12, peak - 0.9], [0.1, peak - 0.1], [0.13, peak + 0.1], [0.2, peak + 0.24], [0.2, peak + 0.36], [0.1, peak + 0.5], [0.13, peak + 0.62], [0.06, peak + 0.8], [0.01, peak + 1.7]], 8);
  // A long lantern hangs in the porch on a rod.
  { const [x, y] = q(0, 1.15), g = (r) => gon(x, y, r, 6); k.lathe("metal #6f6a5e", x, y, [[0.015, 6.3], [0.015, peak - 0.8]], 5); k.skin("metal #b9ae98", [[g(0.2), 5.02], [g(0.24), 5.1], [g(0.2), 5.16]], { base: true }); k.skin("lamp #ffe6b4", [[g(0.18), 5.16], [g(0.18), 6.02]]); k.skin("metal #b9ae98", [[g(0.2), 6.02], [g(0.24), 6.1], [g(0.16), 6.2], [g(0.03), 6.34]], { base: true }); for (const [a, b] of g(0.19)) k.bar("metal #b9ae98", [a, b, 5.12], [a, b, 6.05], 0.035); }
  // Broad steps of pale stone, with iron handrails.
  for (let i = 0; i < 3; i++) { const t = 0.4 * (2 - i); k.prism(STEP, rect(...q(0, (pf + 0.75 + t) / 2), pf + 0.75 + t, 3.1 + t * 2, face0 * 90), i ? i * 0.17 : LOW, (i + 1) * 0.17); }
  for (const s of [-1.35, 1.35]) { const r = (f, z) => [...q(s, f), z]; for (const [f, z] of [[1.5, 0.5], [2.6, 0.5], [3.5, 0]]) k.bar("metal #2b2d2e", r(f, z), r(f, z + 0.95), 0.045); k.bar("metal #2b2d2e", r(1.5, 1.45), r(2.6, 1.45), 0.05); k.bar("metal #2b2d2e", r(2.6, 1.45), r(3.5, 0.95), 0.05); }
}
front([EAST, CY], 0, EAST - X1); front([WEST, CY], 2, X0 - WEST); front([CX, NORTH], 1, NORTH - Y1); front([CX, SOUTH], 3, Y0 - SOUTH);

// ---- The low main roof: four slopes up to a ridge ----

{ const z0 = 11.3, z1 = 18.1, A = [X0 + 0.35, Y0 + 0.35], B = [X1 - 0.35, Y1 - 0.35], r0 = -8.3, r1 = 7.6; const p = [[A[0], A[1], z0], [B[0], A[1], z0], [B[0], B[1], z0], [A[0], B[1], z0]], q = [[r0, CY, z1], [r1, CY, z1]];
  k.quad(ROOF, p[0], p[1], q[1], q[0]); k.tri(ROOF, p[1], p[2], q[1]); k.quad(ROOF, p[2], p[3], q[0], q[1]); k.tri(ROOF, p[3], p[0], q[0]);
  k.quad("dull #6a6660", [X0, Y0, z0 - 0.3], [X1, Y0, z0 - 0.3], [X1, Y1, z0 - 0.3], [X0, Y1, z0 - 0.3]);
  for (const [a, b] of [[p[0], q[0]], [p[3], q[0]], [p[1], q[1]], [p[2], q[1]], [q[0], q[1]]]) k.bar(RIDGE, a, b, 0.3, 0.12);
}

// ---- The tower ----

{ const x = CX + 0.05, y = CY - 0.35, cut = (h, c = h * 0.6) => [[x - c, y - h], [x + c, y - h], [x + h, y - c], [x + h, y + c], [x + c, y + h], [x - c, y + h], [x - h, y + c], [x - h, y - c]], g = (r) => gon(x, y, r / cos(PI / 8), 8);
  // White steps that spread over the four ridges, with a paneled base and scrolls on it.
  k.skin(ROOF, [[g(5.4), 16.6], [g(4.75), 19.7]]); k.skin(TOWER, [[g(4.7), 19.6], [g(4.75), 19.75], [g(4.4), 20.1], [g(4.4), 20.7], [g(4.5), 20.8], [g(4.5), 20.95], [g(4.05), 21.25], [g(4.05), 21.75], [g(4.15), 21.85], [g(4.15), 22], [g(3.6), 22.3]], { base: true });
  const h = 2.9, c = 1.72, z0 = 22.2, z1 = 28.35, base = cut(h + 0.32, c + 0.2);
  k.skin(TOWER, [[cut(h + 0.42, c + 0.26), z0], [cut(h + 0.42, c + 0.26), z0 + 0.22], [base, z0 + 0.32], [base, z0 + 1.35], [cut(h + 0.44, c + 0.27), z0 + 1.48], [cut(h + 0.44, c + 0.27), z0 + 1.62], [cut(h + 0.05, c + 0.03), z0 + 1.85]]);
  for (let i = 0; i < 8; i++) {
    const w = k.wall(TOWER, base[i], base[(i + 1) % 8], z0, z0 + 1), L = w.long, big = i % 2 === 0;
    // Sunk panels on the wide sides, and a scroll under each narrow one.
    if (big) for (const s of [-1, 1]) { const q = L / 2 + s * L * 0.24, e = L * 0.19; for (const z of [z0 + 0.45, z0 + 1.16]) w.block(TOWER, q - e, q + e, z, z + 0.07, 0.07); for (const v of [-1, 1]) w.block(TOWER, q + v * e - 0.035, q + v * e + 0.035, z0 + 0.45, z0 + 1.23, 0.07); }
    else for (const s of [-0.42, 0.42]) for (let j = 0; j < 14; j++) { const [e, f] = [j, j + 1].map((v) => { const t = v / 14, a = -0.6 + t * 5.4, r = 0.5 - t * 0.32; return [L / 2 + s, z0 + 0.62 + r * sin(a), 0.42 + r * cos(a)]; }); k.bar(TOWER, w.p(...e), w.p(...f), 0.26, 0.1); }
  }
  const ring = cut(h, c); for (let i = 0; i < 8; i++) {
    const w = k.wall(TOWER, ring[i], ring[(i + 1) % 8], z0 + 1.7, z1), L = w.long, u = L / 2, P = w.p, big = i % 2 === 0;
    if (big) {
      // A tall lancet with a hood, set in a raised frame between pilasters.
      w.window(u, z0 + 2.7, z1 - 1.05, 0.98, { arch: "pointed", deep: 0.45, glass: "glass #3d4346", frame: FRAME, jamb: TOWER, bars: 2, rows: 3, bar: 0.07, parts: 12 }); w.done();
      ogee(w, u, z1 - 1.0, 0.72, 0.75, { m: TOWER, thick: 0.17, o: 0.2, squash: 0.95 }); for (const s of [-1, 1]) { w.block(TOWER, u + s * 0.8 - 0.13, u + s * 0.8 + 0.13, z1 - 1.2, z1 - 0.98, 0.22); w.block(TOWER, u + s * 0.64 - 0.06, u + s * 0.64 + 0.06, z0 + 2.7, z1 - 1.1, 0.09); }
      w.block(TOWER, u - 0.85, u + 0.85, z0 + 2.5, z0 + 2.7, 0.2); for (const s of [-1, 1]) w.block(TOWER, u + s * (L / 2 - 0.24) - 0.2, u + s * (L / 2 - 0.24) + 0.2, z0 + 1.75, z1 - 0.1, 0.12);
      // The steep gable, with deep boards and a small pointed panel.
      const G = z1 + 4.35, foot = z1 - 0.25, o = 0.62; k.tri(TOWER, P(-0.1, foot, 0.12), P(L + 0.1, foot, 0.12), P(u, G - 0.3, 0.12)); for (const q of [[[-0.42, foot - 0.1], [u, G]], [[u, G], [L + 0.42, foot - 0.1]]]) { strap(w, TOWER, q, 0.3, o, -0.1); }
      for (const s of [-1, 1]) { const e = [P(u, G + 0.42, o - 0.05), P(u + s * (u + 0.5), foot, o - 0.05), P(u + s * (u + 0.5), foot, -0.8), P(u, G + 0.42, -2.6)]; k.quad(TOWER, ...(s > 0 ? e : [...e].reverse())); const f = [P(u, G - 0.02, o), P(u + s * (u + 0.42), foot - 0.1, o), P(u + s * (u + 0.42), foot - 0.1, 0.1), P(u, G - 0.02, 0.1)]; k.quad(TOWER, ...f); k.quad(TOWER, ...[...f].reverse()); const v = [P(u + s * (u + 0.42), foot - 0.14, o), P(u + s * (u + 0.42), foot + 0.25, o), P(u + s * (u + 0.42), foot + 0.25, -0.8), P(u + s * (u + 0.42), foot - 0.14, -0.8)]; k.quad(TOWER, ...v); k.quad(TOWER, ...[...v].reverse()); const b = [P(u, foot - 0.1, o), P(u + s * (u + 0.42), foot - 0.1, o), P(u + s * (u + 0.42), foot - 0.1, -0.4), P(u, foot - 0.1, -0.4)]; if (s < 0) b.reverse(); void b; }
      ogee(w, u, z1 + 0.75, 0.62, 1.1, { m: TOWER, thick: 0.12, o: 0.2 }); k.lathe(TOWER, ...P(u, 0, 0.5).slice(0, 2), [[0.01, G - 1.05], [0.1, G - 0.9], [0.06, G - 0.75], [0.1, G - 0.5], [0.06, G - 0.2]], 8);
      // The round eye over it, with twelve short rays.
      const Z = G + 0.72, O = -0.62; for (let j = 0; j < 20; j++) { const [e, f] = [j, j + 1].map((v) => (v / 20) * 2 * PI), t = (r, a, q) => P(u + r * cos(a), Z + r * sin(a), q); k.quad(TOWER, t(0.38, e, O), t(0.6, e, O), t(0.6, f, O), t(0.38, f, O)); k.quad(TOWER, t(0.6, e, O), t(0.6, e, -2.4), t(0.6, f, -2.4), t(0.6, f, O)); k.quad(TOWER, t(0.38, e, O - 0.2), t(0.38, e, O), t(0.38, f, O), t(0.38, f, O - 0.2)); k.tri("glass #6e6240", P(u, Z, O - 0.18), t(0.38, e, O - 0.18), t(0.38, f, O - 0.18)); } for (let j = 0; j < 12; j++) { const a = (j / 12) * 2 * PI, t = (r) => P(u + r * cos(a), Z + r * sin(a), O - 0.05); k.bar(TOWER, t(0.2), t(0.4), 0.05, 0.08); k.bar(TOWER, t(0.58), t(0.68), 0.12, 0.1); }
    } else {
      w.done(); for (const s of [-1, 1]) { const q = u + s * L * 0.25; k.prism(TOWER, rect(...P(q, 0, 0.16).slice(0, 2), 0.42, 0.42, 45 * i), z0 + 1.7, z1 - 0.7); k.skin(TOWER, [[rect(...P(q, 0, 0.16).slice(0, 2), 0.44, 0.44, 45 * i), z1 - 0.72], [rect(...P(q, 0, 0.16).slice(0, 2), 0.64, 0.64, 45 * i), z1 - 0.55], [rect(...P(q, 0, 0.16).slice(0, 2), 0.64, 0.64, 45 * i), z1 - 0.4], [rect(...P(q, 0, 0.16).slice(0, 2), 0.46, 0.46, 45 * i), z1 - 0.3], [rect(...P(q, 0, 0.16).slice(0, 2), 0.46, 0.46, 45 * i), z1]]); }
      w.course(TOWER, -0.1, L + 0.1, [[0, z1 - 0.2], [0.42, z1 - 0.05], [0.55, z1 + 0.12], [0.55, z1 + 0.3], [0, z1 + 0.42]]);
    }
  }
  // The dome swells over the gables, then bends inward to a small spire. Ribs run up its corners.
  const D = [[2.86, z1 + 0.1], [2.84, 29.6], [2.74, 30.8], [2.55, 31.9], [2.26, 32.9], [1.88, 33.75], [1.42, 34.45], [0.98, 34.9]], neck = [[1.08, 34.88], [1.08, 35.02], [0.82, 35.12], [0.56, 35.5], [0.38, 36.05], [0.26, 36.7], [0.2, 37.05]];
  k.skin(DOME, D.map(([r, z]) => [cut(r), z])); for (let i = 0; i < 8; i++) for (let j = 0; j + 1 < D.length; j++) k.bar(TOWER, [...cut(D[j][0])[i], D[j][1]], [...cut(D[j + 1][0])[i], D[j + 1][1]], 0.15, 0.13);
  k.skin(TOWER, neck.map(([r, z]) => [cut(r), z]));
  k.lathe(TOWER, x, y, [[0.18, 37], [0.4, 37.12], [0.4, 37.22], [0.16, 37.34], [0.12, 37.5], [0.27, 37.68], [0.27, 37.86], [0.1, 38.02], [0.08, 38.3], [0.17, 38.42], [0.06, 38.56], [0.035, 39.3], [0.01, 39.6]], 12); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2, e = (r, z) => [x + r * cos(a), y + r * sin(a), z]; k.bar(TOWER, e(0.1, 37.6), e(0.44, 37.95), 0.06); k.bar(TOWER, e(0.44, 37.95), e(0.12, 38.25), 0.06); }
}
void min;
k.save(out);
