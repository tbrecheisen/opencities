// Parts that the downtown landmarks of Salt Lake City share, on top of temple-kit.mjs: plain letters, flat shapes with corners that fold in, and walls of fins.
import { ShapeUtils, Vector2 } from "three";
import { kit } from "./temple-kit.mjs";

const { PI, abs, cos, hypot, max, min, sin } = Math;
const arc = (x, y, rx, ry, from, to, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * PI) / 180; return [x + rx * cos(a), y + ry * sin(a)]; });
/** A plain sans font of our own: [width, ...strokes], drawn along the middle of each stroke in a box that is 1 tall. */
const FONT = {
  A: [0.74, [[0, 0], [0.37, 1], [0.74, 0]], [[0.13, 0.32], [0.61, 0.32]]],
  B: [0.6, [[0, 0], [0, 1], [0.34, 1], ...arc(0.34, 0.76, 0.22, 0.24, 80, -90, 6), [0, 0.52]], [[0.34, 0.52], ...arc(0.36, 0.26, 0.24, 0.26, 80, -90, 6), [0, 0]]],
  C: [0.7, arc(0.38, 0.5, 0.38, 0.5, 48, 312, 14)],
  D: [0.66, [[0, 0], [0, 1], [0.26, 1], ...arc(0.26, 0.5, 0.4, 0.5, 80, -80, 9), [0.26, 0], [0, 0]]],
  E: [0.54, [[0.54, 1], [0, 1], [0, 0], [0.54, 0]], [[0, 0.52], [0.48, 0.52]]],
  F: [0.52, [[0.52, 1], [0, 1], [0, 0]], [[0, 0.5], [0.45, 0.5]]],
  G: [0.74, [...arc(0.38, 0.5, 0.38, 0.5, 48, 335, 14), [0.74, 0.46], [0.42, 0.46]]],
  H: [0.64, [[0, 0], [0, 1]], [[0.64, 0], [0.64, 1]], [[0, 0.52], [0.64, 0.52]]],
  I: [0.001, [[0, 0], [0, 1]]],
  J: [0.42, [[0.42, 1], [0.42, 0.24], ...arc(0.21, 0.22, 0.21, 0.22, 0, -170, 7)]],
  K: [0.62, [[0, 0], [0, 1]], [[0.6, 1], [0.02, 0.4]], [[0.2, 0.58], [0.62, 0]]],
  L: [0.5, [[0, 1], [0, 0], [0.5, 0]]],
  M: [0.8, [[0, 0], [0, 1], [0.4, 0.22], [0.8, 1], [0.8, 0]]],
  N: [0.66, [[0, 0], [0, 1], [0.66, 0], [0.66, 1]]],
  O: [0.8, arc(0.4, 0.5, 0.4, 0.5, 90, 450, 18)],
  P: [0.56, [[0, 0], [0, 1], [0.32, 1], ...arc(0.32, 0.74, 0.24, 0.26, 80, -90, 7), [0, 0.48]]],
  R: [0.6, [[0, 0], [0, 1], [0.32, 1], ...arc(0.32, 0.75, 0.24, 0.25, 80, -90, 7), [0, 0.5]], [[0.3, 0.5], [0.6, 0]]],
  S: [0.56, [...arc(0.29, 0.75, 0.26, 0.25, 35, 235, 8), ...arc(0.28, 0.25, 0.28, 0.27, 62, -145, 9)]],
  T: [0.62, [[0, 1], [0.62, 1]], [[0.31, 1], [0.31, 0]]],
  U: [0.64, [[0, 1], [0, 0.32], ...arc(0.32, 0.32, 0.32, 0.32, 190, 350, 9), [0.64, 0.32], [0.64, 1]]],
  V: [0.7, [[0, 1], [0.35, 0], [0.7, 1]]],
  W: [1, [[0, 1], [0.25, 0], [0.5, 0.94], [0.75, 0], [1, 1]]],
  X: [0.66, [[0, 0], [0.66, 1]], [[0, 1], [0.66, 0]]],
  Y: [0.66, [[0, 1], [0.33, 0.48], [0.66, 1]], [[0.33, 0.48], [0.33, 0]]],
  "-": [0.34, [[0, 0.45], [0.34, 0.45]]], "·": [0.05, [[0, 0.45], [0.06, 0.45]]], " ": [0.28],
  0: [0.56, arc(0.28, 0.5, 0.28, 0.5, 90, 450, 16)], 1: [0.24, [[0, 0.8], [0.24, 1], [0.24, 0]]],
  2: [0.54, [...arc(0.27, 0.72, 0.26, 0.28, 160, -35, 8), [0, 0], [0.54, 0]]], 3: [0.54, [...arc(0.26, 0.75, 0.24, 0.25, 150, -90, 8), ...arc(0.26, 0.25, 0.28, 0.25, 90, -150, 8)]],
  4: [0.6, [[0.44, 0], [0.44, 1], [0, 0.3], [0.6, 0.3]]], 5: [0.54, [[0.48, 1], [0.08, 1], [0.03, 0.55], ...arc(0.26, 0.32, 0.28, 0.32, 110, -150, 9)]],
};
export const widthOf = (text, high, { gap = 0.26, thick = 0.15 } = {}) => [...text].reduce((t, c) => t + (FONT[c][0] + (c === " " ? 0 : thick)) * high + gap * high, -gap * high);

export function slcKit(o) {
  const k = kit(o);
  /** A straight bar whose sides face outward. */
  k.bar = (m, a, b, w, h = w) => {
    const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, u = d.map((v) => v / l), flat = hypot(u[0], u[1]), s = abs(u[2]) > 0.95 ? [1, 0, 0] : [u[1] / flat, -u[0] / flat, 0], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], at = (p, i, j) => p.map((v, q) => v + (s[q] * i * w + t[q] * j * h) / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    c.forEach(([i, j], n) => { const [x, y] = c[(n + 1) % 4]; k.quad(m, at(a, i, j), at(b, i, j), at(b, x, y), at(a, x, y)); }); k.quad(m, ...c.map(([i, j]) => at(a, i, j))); k.quad(m, ...[...c].reverse().map(([i, j]) => at(b, i, j)));
  };
  /** Triangles of any outline, with holes. `place(x, y)` says where a spot goes, and a counterclockwise outline faces the viewer. */
  k.sheet = (m, ring, holes, place, { flip = false } = {}) => {
    const v = (r, want) => { const l = r.map(([x, y]) => new Vector2(x, y)); if (ShapeUtils.area(l) > 0 !== want) l.reverse(); return l; }, out = v(ring, true), h = holes.map((r) => v(r, false)), all = [out, ...h].flat();
    for (const t of ShapeUtils.triangulateShape(out, h)) { const q = t.map((i) => place(all[i].x, all[i].y)); k.tri(m, ...(flip ? q.reverse() : q)); }
  };
  /** A level roof or floor, or a ceiling with `flip`. `z` may be a height or a function of the spot. */
  k.roof = (m, ring, z, { holes = [], flip = false } = {}) => k.sheet(m, ring, holes, (x, y) => [x, y, typeof z === "function" ? z(x, y) : z], { flip });
  /** Straight walls around any outline, without a lid. The outline runs counterclockwise from above. */
  k.sides = (m, ring, low, high) => { const f = (v, p) => (typeof v === "function" ? v(...p) : v); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; k.quad(m, [...a, f(low, a)], [...b, f(low, b)], [...b, f(high, b)], [...a, f(high, a)]); }); };
  /** A solid from any outline, also one that folds in. */
  k.solid = (m, ring, low, high, { top = m, base = false } = {}) => { const r = ShapeUtils.area(ring.map((p) => new Vector2(...p))) > 0 ? ring : [...ring].reverse(); k.sides(m, r, low, high); k.roof(top, r, high); if (base) k.roof(m, r, low, { flip: true }); };
  /** A block on a wall without its back. `cut` leaves out sides nobody sees: any of l, r, t, b. A `B` adds the back. */
  k.slabOn = (w, m, u0, u1, z0, z1, o, from = 0, cut = "") => {
    const p = w.p; k.quad(m, p(u0, z0, o), p(u1, z0, o), p(u1, z1, o), p(u0, z1, o)); if (cut.includes("B")) k.quad(m, p(u1, z0, from), p(u0, z0, from), p(u0, z1, from), p(u1, z1, from));
    if (!cut.includes("l")) k.quad(m, p(u0, z0, from), p(u0, z0, o), p(u0, z1, o), p(u0, z1, from)); if (!cut.includes("r")) k.quad(m, p(u1, z0, o), p(u1, z0, from), p(u1, z1, from), p(u1, z1, o));
    if (!cut.includes("t")) k.quad(m, p(u0, z1, o), p(u1, z1, o), p(u1, z1, from), p(u0, z1, from)); if (!cut.includes("b")) k.quad(m, p(u0, z0, from), p(u1, z0, from), p(u1, z0, o), p(u0, z0, o));
  };
  k.paneOn = (w, m, u0, u1, z0, z1, o = 0) => k.quad(m, w.p(u0, z0, o), w.p(u1, z0, o), w.p(u1, z1, o), w.p(u0, z1, o));
  /** A line of a certain width drawn flat, as thick as `deep`. `place(x, y, out)`: right, up, toward the viewer. */
  k.ribbon = (m, line, wide, deep, place, { side = m, ends = true, back = false } = {}) => {
    const n = line.length, closed = hypot(line[0][0] - line[n - 1][0], line[0][1] - line[n - 1][1]) < 1e-6, dir = (i) => { const a = line[i], b = line[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = i ? dir(i - 1) : closed ? dir(n - 2) : dir(0), b = i < n - 1 ? dir(i) : closed ? dir(0) : dir(n - 2), g = max(0.35, 1 + a[0] * b[0] + a[1] * b[1]), x = (-(a[1] + b[1]) * wide) / 2 / g, y = ((a[0] + b[0]) * wide) / 2 / g, e = closed ? 0 : i === 0 ? -wide / 2 : i === n - 1 ? wide / 2 : 0;
      L.push([line[i][0] + x + (ends ? b[0] * e : 0), line[i][1] + y + (ends ? b[1] * e : 0)]); R.push([line[i][0] - x + (ends ? b[0] * e : 0), line[i][1] - y + (ends ? b[1] * e : 0)]);
    }
    for (let i = 0; i + 1 < n; i++) {
      k.quad(m, place(...R[i], deep), place(...R[i + 1], deep), place(...L[i + 1], deep), place(...L[i], deep)); if (back) k.quad(m, place(...L[i], 0), place(...L[i + 1], 0), place(...R[i + 1], 0), place(...R[i], 0));
      if (deep > 0.015) { k.quad(side, place(...R[i], 0), place(...R[i + 1], 0), place(...R[i + 1], deep), place(...R[i], deep)); k.quad(side, place(...L[i + 1], 0), place(...L[i], 0), place(...L[i], deep), place(...L[i + 1], deep)); }
    }
    if (!closed && deep > 0.015) for (const [i, f] of [[0, 0], [n - 1, 1]]) { const q = [place(...L[i], 0), place(...R[i], 0), place(...R[i], deep), place(...L[i], deep)]; k.quad(side, ...(f ? q.reverse() : q)); }
  };
  /** A line of text. Its middle is at `place(0, 0)`, its foot at height 0. `align`: 0 middle, -1 starts there. */
  k.text = (m, text, high, place, { thick = 0.15, gap = 0.26, deep = 0.12, side = m, back = false, align = 0, squeeze = 1, each } = {}) => {
    let x = align ? 0 : -widthOf(text, high, { gap, thick }) / 2; const t = thick * high;
    for (const c of text) { const [wide, ...lines] = FONT[c]; if (c === " ") { x += (wide + gap) * high; continue; } for (const l of lines) k.ribbon(typeof each === "function" ? each(c, x) : m, l.map(([a, b]) => [x + t / 2 + a * high, t / 2 + b * (high - t)]), t, deep, (u, v, o) => place(u * squeeze, v, o), { side, back }); x += (wide + thick + gap) * high; }
  };
  /** Raises the whole model. The map puts height 0 on its own ground at the model's spot, which can be higher or lower than the ground these heights were measured from. */
  k.lift = (by) => { for (const p of k.s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += by; return k; };
  return k;
}
