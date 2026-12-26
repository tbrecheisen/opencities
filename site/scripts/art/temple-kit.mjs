// Parts that the temples around Salt Lake City share: walls with real windows, buttresses, pinnacles, spires, the golden angel, and gardens.
// Everything is in meters. Spots are [east, north, up] from the middle of the model, and turned into the tools' own order at the end.
//   import { kit } from "./temple-kit.mjs"; const k = kit(); k.box("stone #ded9cf", 0, 0, 10, 20, 0, 5); k.save("OUT.glb");
import { writeFileSync } from "node:fs";
import { glb, shape } from "./tools.mjs";

const { PI, abs, atan2, ceil, cos, floor, hypot, max, min, sin, sqrt } = Math, TAU = 2 * PI;
/** The same number from 0 to 1 every time for one key. */
export const roll = (k) => { const v = sin(k * 12.9898 + 4.1) * 43758.5453; return v - floor(v); };
export const inside = ([x, y], r) => { let t = false; r.forEach(([ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length]; if (ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay)) t = !t; }); return t; };
/** A rectangle's corners, counterclockwise from above: its middle, how wide (east) and deep (north) it is, and its turn in degrees. */
export const rect = (x, y, w, d, turn = 0) => { const a = (turn * PI) / 180, c = cos(a), e = sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * w * c - j * d * e) / 2, y + (i * w * e + j * d * c) / 2]); };
/** A regular outline with `n` corners. A flat side faces east when `n` is even and `turn` is left out. */
export const gon = (x, y, r, n = 8, turn = 180 / n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + (turn * PI) / 180; return [x + r * cos(a), y + r * sin(a)]; });
/** Points along a smooth line through some spots. */
export function smooth(list, step = 1.5, closed = false) {
  const at = (i) => (closed ? list[(i + list.length) % list.length] : list[max(0, min(list.length - 1, i))]), out = [];
  for (let i = 0; i < list.length - (closed ? 0 : 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = max(1, ceil(hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < k; j++) { const t = j / k; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); }
  }
  if (!closed) out.push(list.at(-1));
  return out;
}
/** The curve of an arch over a width of 1: "round", "pointed" (Gothic) or "flat". Gives [across from -0.5 to 0.5, up] from the left spring to the right one. */
export function archOf(kind, parts = 10) {
  if (kind === "flat") return [[-0.5, 0], [0.5, 0]];
  if (kind === "round") return Array.from({ length: parts + 1 }, (_, i) => { const a = PI - (i / parts) * PI; return [0.5 * cos(a), 0.5 * sin(a)]; });
  // Two arcs, each drawn from the other side's foot.
  const half = Math.max(3, parts >> 1), left = Array.from({ length: half + 1 }, (_, i) => { const a = PI - (i / half) * (PI / 3); return [0.5 + cos(a), sin(a)]; });
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}

/** `ground(x, y)` gives the land's height at a spot, for gardens on a slope. */
export function kit({ ground = () => 0 } = {}) {
  const s = shape(), at = ([x, y, z]) => [x, z, -y], lamps = [], strings = [];
  const k = {
    s, ground, lamps, strings,
    tri: (m, a, b, c) => s.tri(m, at(a), at(b), at(c)),
    quad: (m, a, b, c, d) => s.quad(m, at(a), at(b), at(c), at(d)),
    bar: (m, a, b, w, h) => s.bar(m, at(a), at(b), w, h),
    /** Joins outlines at different heights: `rings` is a list of [outline, up]. */
    skin: (m, rings, o) => s.skin(m, rings.map(([r, z]) => r.map(([x, y]) => at([x, y, z]))), o),
    /** A solid with straight walls. */
    prism: (m, ring, low, high, o = {}) => k.skin(m, [[ring, low], [ring, high]], o),
    box: (m, x, y, w, d, low, high, turn = 0) => k.prism(m, rect(x, y, w, d, turn), low, high, { base: low > 0.05 }),
    /** Turned on a lathe: `line` is a list of [radius, up]. */
    lathe: (m, x, y, line, n = 24, o) => k.skin(m, line.map(([r, z]) => [gon(x, y, max(r, 0.002), n), z]), o),
    /** A flat shape at one height, for roofs and floors. The outline must not fold in on itself much. */
    flat(m, ring, z) { const c = ring.reduce((t, p) => [t[0] + p[0] / ring.length, t[1] + p[1] / ring.length], [0, 0]); ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; k.tri(m, [...c, z], [...p, z], [...q, z]); }); },
    /** A molding that runs around an outline and sticks out: `line` is a list of [out, up] from the bottom. */
    molding(m, ring, line) {
      const n = ring.length, dirs = ring.map((a, i) => { const b = ring[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
      const push = (out) => ring.map((p, i) => { const a = dirs[(i + n - 1) % n], b = dirs[i], g = max(0.3, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + ((a[0] + b[0]) * out) / g, p[1] + ((a[1] + b[1]) * out) / g]; });
      k.skin(m, line.map(([out, z]) => [push(out), z]), { cap: false });
    },
    /** An outline moved in (or out, when negative) by a distance. */
    inset(ring, by) { const n = ring.length, dirs = ring.map((a, i) => { const b = ring[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }); return ring.map((p, i) => { const a = dirs[(i + n - 1) % n], b = dirs[i], g = max(0.3, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] - ((a[0] + b[0]) * by) / g, p[1] - ((a[1] + b[1]) * by) / g]; }); },

    /**
     * A wall from spot `a` to spot `b`, seen from outside with `a` on the LEFT. Everything on it is placed by [u along from a, up], and `out` toward the viewer.
     * It is drawn with real holes: give the windows first and call `done()` last.
     */
    wall(m, a, b, low, high, { top } = {}) {
      const long = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], n = [d[1], -d[0]], p = (u, z, out = 0) => [a[0] + d[0] * u + n[0] * out, a[1] + d[1] * u + n[1] * out, z], holes = [];
      const w = {
        long, p, d, n,
        /** A block that stands out from the wall, from u0 to u1 and z0 to z1. `lean` pulls its top back by that much. */
        block(mm, u0, u1, z0, z1, out, { back = -0.05, lean = 0 } = {}) {
          const o1 = out - lean;
          k.quad(mm, p(u0, z0, out), p(u1, z0, out), p(u1, z1, o1), p(u0, z1, o1));
          k.quad(mm, p(u0, z0, back), p(u0, z0, out), p(u0, z1, o1), p(u0, z1, back)); k.quad(mm, p(u1, z0, out), p(u1, z0, back), p(u1, z1, back), p(u1, z1, o1));
          k.quad(mm, p(u0, z1, o1), p(u1, z1, o1), p(u1, z1, back), p(u0, z1, back)); k.quad(mm, p(u0, z0, back), p(u1, z0, back), p(u1, z0, out), p(u0, z0, out));
        },
        /** A band with a shaped edge along the wall: `line` is a list of [out, up]. */
        course(mm, u0, u1, line) { for (let i = 0; i + 1 < line.length; i++) { const [o0, z0] = line[i], [o1, z1] = line[i + 1]; k.quad(mm, p(u0, z0, o0), p(u1, z0, o0), p(u1, z1, o1), p(u0, z1, o1)); } for (const [u, f] of [[u0, 1], [u1, 0]]) for (let i = 1; i + 1 < line.length; i++) { const t = [p(u, line[0][1], line[0][0]), p(u, line[i][1], line[i][0]), p(u, line[i + 1][1], line[i + 1][0])]; k.tri(mm, ...(f ? t.reverse() : t)); } },
        /**
         * A window or a door set back in the wall. `z0` is its sill and `spring` where its arch starts. It is `wide` meters across.
         *   arch: "flat", "round" or "pointed". deep: how far the glass sits back. bars: panes across. rows: panes up. hood: a molding around it, how far it stands out.
         *   steps: how many times the jamb steps in, as a Gothic doorway does. tracery: true for two lights and a circle under the arch.
         */
        window(u, z0, spring, wide, { arch = "flat", deep = 0.45, glass = "glass #41525e", frame = "stone #e9e5dc", jamb = m, bars = 2, rows = 0, bar = 0.09, hood = 0, hoodOf = frame, hoodWide = 0.18, sill = 0, steps = 1, tracery = false, parts = 10, rise = 1 } = {}) {
          const curve = archOf(arch, parts).map(([x, y]) => [x, y * rise]), ring = (g, o) => [[u - wide / 2 + g, z0 + (o ?? 0)], ...[[0.5, 0], ...[...curve].reverse()].filter((_, i) => i > 0).reverse().map(([x, y]) => [u + x * (wide - 2 * g), spring + y * (wide - 2 * g)]), [u + wide / 2 - g, z0 + (o ?? 0)]];
          const outer = ring(0); holes.push({ u0: u - wide / 2, u1: u + wide / 2, z0, curve: curve.map(([x, y]) => [u + x * wide, spring + y * wide]) });
          // The jamb, in steps.
          const g = 0.14 * (steps > 1 ? 1.3 : 0); let from = outer, back = 0;
          for (let t = 1; t <= steps; t++) {
            const to = -(deep * t) / steps; for (let i = 0; i + 1 < from.length; i++) k.quad(jamb, p(...from[i], back), p(...from[i], to), p(...from[i + 1], to), p(...from[i + 1], back));
            k.quad(jamb, p(...from.at(-1), back), p(...from.at(-1), to), p(...from[0], to), p(...from[0], back));
            back = to; if (t < steps) { const next = ring(g * t); for (let i = 0; i + 1 < from.length; i++) k.quad(jamb, p(...from[i], to), p(...next[i], to), p(...next[i + 1], to), p(...from[i + 1], to)); from = next; }
          }
          const G = steps > 1 ? g * (steps - 1) : 0, W = wide - 2 * G, pane = ring(G), mid = [u, (z0 + spring) / 2];
          pane.forEach((q, i) => { const r = pane[(i + 1) % pane.length]; k.tri(glass, p(...mid, -deep), p(...r, -deep), p(...q, -deep)); });
          const heightAt = (x) => { const v = abs(x) / W; for (let i = 0; i + 1 < curve.length; i++) { const [x0, y0] = curve[i], [x1, y1] = curve[i + 1]; if (-v >= x0 && -v <= x1) return spring + W * (y0 + ((y1 - y0) * (-v - x0)) / (x1 - x0 || 1)); } return spring; };
          const o = -deep + bar * 0.6, line = (q, r, th = bar) => k.bar(frame, p(...q, o), p(...r, o), th, bar);
          pane.forEach((q, i) => line(q, pane[(i + 1) % pane.length], bar * 1.5));
          if (tracery && W > 0.8) {
            // Two narrow lights with arches of their own, and a circle over them.
            const sub = archOf(arch === "round" ? "round" : "pointed", 8), h = W / 2, r = W * (arch === "round" ? 0.17 : 0.2), c = spring + W * (arch === "round" ? 0.26 : 0.46);
            line([u, z0], [u, spring + W * 0.05]);
            for (const q of [-1, 1]) for (let i = 0; i + 1 < sub.length; i++) line([u + q * W * 0.25 + sub[i][0] * h, spring - h * 0.25 + sub[i][1] * h * 0.8], [u + q * W * 0.25 + sub[i + 1][0] * h, spring - h * 0.25 + sub[i + 1][1] * h * 0.8], bar * 0.8);
            for (let i = 0; i < 14; i++) { const [f, e] = [i, i + 1].map((v) => (v / 14) * TAU); line([u + r * cos(f), c + r * sin(f)], [u + r * cos(e), c + r * sin(e)], bar * 0.8); }
          } else for (let i = 1; i < bars; i++) { const x = -W / 2 + (W * i) / bars; line([u + x, z0], [u + x, heightAt(x)]); }
          for (let i = 1; i <= rows; i++) { const z = z0 + ((spring - z0) * i) / (rows + (arch === "flat" ? 1 : 0)); if (z < spring + 0.01) line([u - W / 2, z], [u + W / 2, z], bar * 0.75); }
          if (hood) {
            const a0 = curve.map(([x, y]) => [u + x * wide, spring + y * wide]), a1 = curve.map(([x, y]) => [u + x * (wide + 2 * hoodWide), spring + y * (wide + 2 * hoodWide)]), feet = spring - min(0.5, (spring - z0) * 0.3), A = [[a0[0][0], feet], ...a0, [a0.at(-1)[0], feet]], B = [[a1[0][0], feet], ...a1, [a1.at(-1)[0], feet]];
            for (let i = 0; i + 1 < A.length; i++) { k.quad(hoodOf, p(...A[i], hood), p(...A[i + 1], hood), p(...B[i + 1], hood), p(...B[i], hood)); k.quad(hoodOf, p(...B[i], hood), p(...B[i + 1], hood), p(...B[i + 1], 0), p(...B[i], 0)); k.quad(hoodOf, p(...A[i + 1], hood), p(...A[i], hood), p(...A[i], 0), p(...A[i + 1], 0)); }
          }
          if (sill) w.block(frame, u - wide / 2 - 0.12, u + wide / 2 + 0.12, z0 - 0.2, z0, sill);
          return w;
        },
        /** A round window. */
        rose(u, z, r, { deep = 0.35, glass = "glass #41525e", frame = "stone #e9e5dc", spokes = 6, hood = 0.12, bar = 0.09, n = 20 } = {}) {
          const c = (q, i) => [u + q * cos((i / n) * TAU), z + q * sin((i / n) * TAU)];
          holes.push({ round: true, u0: u - r, u1: u + r, z, r, n });
          for (let i = 0; i < n; i++) { k.quad(m, p(...c(r, i), 0), p(...c(r, i + 1), 0), p(...c(r, i + 1), -deep), p(...c(r, i), -deep)); k.tri(glass, p(u, z, -deep), p(...c(r, i), -deep), p(...c(r, i + 1), -deep)); k.bar(frame, p(...c(r, i), -deep + 0.05), p(...c(r, i + 1), -deep + 0.05), bar * 1.4, bar); if (hood) { k.quad(frame, p(...c(r, i), hood), p(...c(r, i + 1), hood), p(...c(r + 0.2, i + 1), hood), p(...c(r + 0.2, i), hood)); k.quad(frame, p(...c(r + 0.2, i), hood), p(...c(r + 0.2, i + 1), hood), p(...c(r + 0.2, i + 1), 0), p(...c(r + 0.2, i), 0)); } }
          for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU; k.bar(frame, p(u, z, -deep + 0.05), p(u + r * cos(a), z + r * sin(a), -deep + 0.05), bar, bar); }
          return w;
        },
        /** Fills what is left of the wall between its windows. `top(u)` may give another height for its upper edge, as on a gable. */
        done() {
          const cuts = [...new Set([0, long, ...holes.flatMap((h) => (h.round ? Array.from({ length: h.n / 2 + 1 }, (_, i) => h.u0 + (h.r * (1 - cos((i / (h.n / 2)) * PI)))) : [h.u0, h.u1, ...h.curve.map((q) => q[0])])), ...(top ? Array.from({ length: 13 }, (_, i) => (long * i) / 12) : [])].map((v) => Math.round(max(0, min(long, v)) * 1e4) / 1e4))].sort((x, y) => x - y);
          const T = (u) => (top ? top(u) : high), curveAt = (h, u) => { for (let i = 0; i + 1 < h.curve.length; i++) { const [x0, y0] = h.curve[i], [x1, y1] = h.curve[i + 1]; if (u >= x0 - 1e-3 && u <= x1 + 1e-3) return y0 + ((y1 - y0) * (u - x0)) / (x1 - x0 || 1); } return h.curve[0][1]; };
          for (let i = 0; i + 1 < cuts.length; i++) {
            const [u0, u1] = [cuts[i], cuts[i + 1]]; if (u1 - u0 < 2e-4) continue;
            const mid = (u0 + u1) / 2, here = holes.filter((h) => mid > h.u0 && mid < h.u1).map((h) => { const e = (u, q) => (h.round ? h.z + q * sqrt(max(0, h.r ** 2 - (u - (h.u0 + h.r)) ** 2)) : q < 0 ? h.z0 : curveAt(h, u)); return [e(u0, -1), e(u1, -1), e(u0, 1), e(u1, 1)]; }).sort((x, y) => x[0] - y[0]);
            let [a0, a1] = [low, low];
            for (const [b0, b1, c0, c1] of here) { if (b0 > a0 + 1e-3 || b1 > a1 + 1e-3) k.quad(m, p(u0, a0), p(u1, a1), p(u1, b1), p(u0, b0)); [a0, a1] = [c0, c1]; }
            if (T(u0) > a0 + 1e-3 || T(u1) > a1 + 1e-3) k.quad(m, p(u0, a0), p(u1, a1), p(u1, T(u1)), p(u0, T(u0)));
          }
          return w;
        },
        /** Battlements along the top. */
        crenels(mm, z, high2, { wide = 0.7, gap = 0.6, out = 0.15, deep = 0.45, cap } = {}) { const many = max(1, Math.round((long + gap) / (wide + gap))), step = (long + gap) / many, ww = step - gap; for (let i = 0; i < many; i++) { const u = i * step; w.block(mm, u, u + ww, z, z + high2, out, { back: out - deep }); if (cap) w.block(cap, u - 0.05, u + ww + 0.05, z + high2, z + high2 + 0.12, out + 0.05, { back: out - deep - 0.05 }); } },
      };
      return w;
    },

    /** A slender spire on a small shaft, with a finial. `n` is how many sides it has. */
    pinnacle(m, x, y, r, low, high, { n = 8, shaft = 0.4, finial = "stone #e9e5dc", crockets = false, turn } = {}) {
      const g = (q) => gon(x, y, q, n, turn), mid = low + (high - low) * shaft;
      k.skin(m, [[g(r), low], [g(r), mid - r * 0.3], [g(r * 1.22), mid - r * 0.05], [g(r * 1.22), mid + r * 0.16], [g(r * 0.98), mid + r * 0.2], [g(r * 0.1), high - r * 0.9]]);
      if (crockets) for (let i = 1; i < 5; i++) { const t = i / 5.4, z = mid + (high - mid) * t, q = r * (1 - t) * 0.98; for (const [a, b] of gon(x, y, q + 0.05, n, turn)) k.box(m, a, b, 0.16, 0.16, z, z + 0.24); }
      k.lathe(finial, x, y, [[r * 0.1, high - r * 1.05], [r * 0.3, high - r * 0.75], [r * 0.32, high - r * 0.6], [r * 0.1, high - r * 0.42], [r * 0.14, high - r * 0.3], [0.01, high]], 8);
    },

    /** The golden angel Moroni on a ball, blowing a long horn. `tall` is from the ball's foot to the head's top, and `face` the way it looks in degrees counterclockwise from east. */
    angel(x, y, foot, tall = 3.8, face = 0, { gold = "gold #e8b63e", ball = true } = {}) {
      const q = tall / 3.86, a0 = (face * PI) / 180, C = cos(a0), S = sin(a0), P = (e, n, up) => [x + (e * C - n * S) * q, y + (e * S + n * C) * q, foot + up * q], put = (m, rings, o) => s.skin(m, rings.map((r) => r.map(at)), o);
      const oval = (e, n, rx, ry, up, folds = 0, many = 28) => Array.from({ length: many }, (_, i) => { const a = (i / many) * TAU, f = 1 + folds * cos(a * 9 + up * 1.3) + folds * 0.4 * cos(a * 5 - up * 2); return P(e + rx * f * cos(a), n + ry * f * sin(a), up); });
      if (ball) put(gold, Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + ((i + 0.2) / 10.4) * PI; return oval(0, 0, 0.36 * cos(a), 0.36 * cos(a), 0.36 + 0.36 * sin(a)); }), { base: true });
      // A long robe that blows back a little, a sash, a chest, shoulders and a neck.
      put(gold, [[0.7, 0.36, 0.31, 0.12, -0.08], [0.78, 0.4, 0.35, 0.13, -0.08], [1.05, 0.35, 0.33, 0.12, -0.05], [1.35, 0.3, 0.3, 0.1, -0.02], [1.7, 0.245, 0.26, 0.075, 0], [1.92, 0.2, 0.225, 0.03, 0.01], [1.98, 0.225, 0.25, 0.01, 0.01], [2.06, 0.22, 0.25, 0.01, 0.02], [2.3, 0.24, 0.31, 0.03, 0.03], [2.5, 0.225, 0.36, 0.02, 0.05], [2.62, 0.17, 0.3, 0.01, 0.06], [2.7, 0.1, 0.12, 0, 0.07], [2.8, 0.075, 0.08, 0, 0.09]].map(([up, rx, ry, folds, e]) => oval(e, 0, rx, ry, up, folds)), { base: true });
      put(gold, Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + ((i + 0.3) / 9.6) * PI; return oval(0.12, 0, 0.145 * cos(a), 0.125 * cos(a), 2.95 + 0.175 * sin(a), 0, 16); }), { base: true });
      // Hair, and a face that has a nose.
      put(gold, [[2.82, 0.12, 0.12, 0.03], [2.95, 0.155, 0.145, 0.05], [3.07, 0.14, 0.135, 0.07], [3.15, 0.07, 0.07, 0.1]].map(([up, rx, ry, e]) => oval(e, 0, rx, ry, up, 0.05, 16))); k.bar(gold, P(0.25, 0, 2.99), P(0.285, 0, 2.91), 0.05 * q);
      const limb = (list) => { for (let i = 0; i + 1 < list.length; i++) { const [a, b] = [list[i], list[i + 1]], va = P(...a), vb = P(...b), ax = vb.map((v, j) => v - va[j]), l = hypot(...ax), u = ax.map((v) => v / l), side = abs(u[2]) > 0.9 ? [1, 0, 0] : [-u[1], u[0], 0], sl = hypot(...side), e1 = side.map((v) => v / sl), e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]], ring = (c, r) => Array.from({ length: 10 }, (_, j) => { const t = (j / 10) * TAU; return c.map((v, w) => v + (e1[w] * cos(t) + e2[w] * sin(t)) * r * q); }); put(gold, [ring(va, a[3]), ring(vb, b[3])], { base: true }); } };
      // The right arm holds the horn up, with a wide sleeve. The left hand hangs by the side with a scroll.
      limb([[0.05, -0.32, 2.5, 0.1], [0.3, -0.36, 2.44, 0.095], [0.42, -0.34, 2.48, 0.085], [0.6, -0.14, 2.86, 0.05], [0.66, -0.07, 2.95, 0.045]]); limb([[0.03, 0.34, 2.5, 0.1], [0, 0.46, 2.12, 0.095], [0.06, 0.47, 2.02, 0.075], [0.2, 0.42, 1.76, 0.045]]); limb([[0.2, 0.42, 1.92, 0.035], [0.22, 0.42, 1.55, 0.035]]);
      const aim = [cos(0.36), sin(0.36)], horn = (t, r) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return P(0.27 + aim[0] * t - aim[1] * r * cos(a), -0.03 + r * sin(a), 2.93 + aim[1] * t + aim[0] * r * cos(a)); });
      put(gold, [[0, 0.03], [0.05, 0.022], [0.9, 0.034], [1.3, 0.05], [1.52, 0.085], [1.66, 0.15], [1.7, 0.2], [1.69, 0.17], [1.5, 0.06]].map(([t, r]) => horn(t, r)), { base: true });
    },

    // ---- The gardens. Everything follows the land. ----

    on: (x, y, h = 0) => [x, y, ground(x, y) + h],
    /** A flat band along a line, `wide` meters across, with a curb when it has one. */
    path(m, points, wide, h = 0.12, { curb, closed = false, across = max(1, ceil(wide / 2.5)), curbHigh = 0.08 } = {}) {
      const n = points.length, side = (i) => { const a = closed ? points[(i - 1 + n) % n] : points[max(0, i - 1)], b = closed ? points[(i + 1) % n] : points[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, edge = (i, v, z) => { const e = side(i); return k.on(points[i][0] + e[0] * v, points[i][1] + e[1] * v, z); };
      for (let i = 0; i < n - (closed ? 0 : 1); i++) {
        const j = (i + 1) % n;
        for (let q = 0; q < across; q++) { const [v, w] = [q, q + 1].map((t) => wide * (0.5 - t / across)); k.quad(m, edge(i, w, h), edge(j, w, h), edge(j, v, h), edge(i, v, h)); }
        if (curb) for (const q of [-1, 1]) { const [v, w] = [(q * wide) / 2 - 0.13, (q * wide) / 2 + 0.13], z = h + curbHigh; k.quad(curb, edge(i, v, z), edge(j, v, z), edge(j, w, z), edge(i, w, z)); k.quad(curb, edge(i, w, h - 0.15), edge(j, w, h - 0.15), edge(j, w, z), edge(i, w, z)); k.quad(curb, edge(j, v, h - 0.15), edge(i, v, h - 0.15), edge(i, v, z), edge(j, v, z)); }
      }
    },
    /** A disc, or a ring when `from` isn't 0. */
    disc(m, x, y, from, to, h = 0.12, n = 48) { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((v) => (v / n) * TAU), p = (r, q) => k.on(x + r * cos(q), y + r * sin(q), h); if (from <= 0) k.tri(m, p(0, 0), p(to, a), p(to, b)); else k.quad(m, p(from, a), p(to, a), p(to, b), p(from, b)); } },
    /** Fills an outline cell by cell, following the land. `m` may be a function that chooses a material, or none, for each spot. */
    fill(m, ring, h = 0.06, cell = 1.5) {
      const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
      for (let x = min(...xs); x < max(...xs); x += cell) for (let y = min(...ys); y < max(...ys); y += cell) { if (!inside([x + cell / 2, y + cell / 2], ring)) continue; const c = typeof m === "function" ? m(x + cell / 2, y + cell / 2) : m; if (c) k.quad(c, k.on(x, y, h), k.on(x + cell, y, h), k.on(x + cell, y + cell, h), k.on(x, y + cell, h)); }
    },
    /** Something round that stands on the land: `line` is a list of [radius, height]. */
    post: (m, x, y, line, n = 8, o) => { const g = ground(x, y); k.skin(m, line.map(([r, z]) => [gon(x, y, max(0.002, r), n), g + z]), o); },
    slab: (m, x, y, w, d, low, high, turn = 0) => { const g = ground(x, y); k.prism(m, rect(x, y, w, d, turn), g + low, g + high, { base: low > 0.05 }); },
    lamp(x, y, { tall = 3.4, iron = "metal #2f3436", globes = 1 } = {}) {
      k.post(iron, x, y, [[0.2, 0], [0.2, 0.14], [0.13, 0.22], [0.11, 0.6], [0.07, 0.7], [0.05, tall - 0.5]], 8); const heads = globes === 1 ? [[0, 0, 0]] : Array.from({ length: globes }, (_, i) => { const a = (i / globes) * TAU; return [0.42 * cos(a), 0.42 * sin(a), -0.35]; });
      for (const [dx, dy, dz] of heads) { if (dx || dy) k.bar(iron, k.on(x, y, tall - 0.85), k.on(x + dx, y + dy, tall - 0.55), 0.05); k.post(iron, x + dx, y + dy, [[0.04, tall - 0.62 + dz], [0.12, tall - 0.46 + dz], [0.12, tall - 0.42 + dz]], 8); k.post("lamp #ffe9c4", x + dx, y + dy, [[0.1, tall - 0.42 + dz], [0.2, tall - 0.28 + dz], [0.22, tall - 0.12 + dz], [0.15, tall + 0.05 + dz], [0.03, tall + 0.1 + dz]], 10); }
      lamps.push([x, y, tall]);
    },
    bench(x, y, turn = 0, { wood = "paint #7a5b42", iron = "metal #3a3f42" } = {}) { const a = (turn * PI) / 180, f = (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)]; for (const u of [-0.72, 0.72]) { k.slab(iron, ...f(u, 0), 0.07, 0.5, 0, 0.44, turn); k.slab(iron, ...f(u, 0.24), 0.07, 0.06, 0.44, 0.86, turn); } for (const v of [-0.17, -0.02, 0.13]) k.slab(wood, ...f(0, v), 1.7, 0.12, 0.44, 0.49, turn); for (const z of [0.6, 0.76]) k.slab(wood, ...f(0, 0.24), 1.7, 0.05, z, z + 0.11, turn); },
    /** A bed of flowers in bands of color, inside an outline, in low soil with an edge of stone. */
    bed(ring, { colors = ["paint #c93a4a", "paint #f2c230", "paint #f4efe8", "paint #8a5bb8"], step = 0.62, edge = "stone #cfc8ba", soil = "dull #5a4334", leaf = "paint #4c7038", high = 0.34, band = 1.3 } = {}) {
      k.fill(soil, ring, 0.14, 0.8); if (edge) k.path(edge, ring, 0.2, 0.2, { closed: true, across: 1 });
      const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), c = [(min(...xs) + max(...xs)) / 2, (min(...ys) + max(...ys)) / 2]; let i = 0;
      for (let x = min(...xs) + step / 2; x < max(...xs); x += step) for (let y = min(...ys) + (i++ % 2 ? step : step / 2); y < max(...ys); y += step) {
        const q = [x + (roll(x * 7 + y) - 0.5) * 0.3, y + (roll(y * 5 + x) - 0.5) * 0.3]; if (!inside(q, ring)) continue;
        const v = min(...ring.map((a, j) => { const b = ring[(j + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = max(0, min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l / l)); return hypot(a[0] + (b[0] - a[0]) * t - q[0], a[1] + (b[1] - a[1]) * t - q[1]); })); if (v < 0.25) continue;
        const h = high * (0.75 + 0.5 * roll(x * 3 + y * 11)), color = colors[floor(v / band) % colors.length], r = step * 0.42, turn = roll(x + y) * 90;
        k.post(leaf, ...q, [[r * 0.7, 0.1], [r, h * 0.7]], 5, { cap: false }); const g = ground(...q); k.skin(color, [[gon(...q, r * 1.02, 5, turn), g + h * 0.62], [gon(...q, r * 0.85, 5, turn), g + h], [gon(...q, r * 0.2, 5, turn), g + h * 1.15]]);
      }
      return c;
    },
    /** A clipped hedge along a line. */
    hedge(points, { wide = 0.8, high = 0.9, m = "paint #3f5f33", closed = false } = {}) { const list = closed ? [...points, points[0]] : points; for (let i = 0; i + 1 < list.length; i++) { const [a, b] = [list[i], list[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], -d[0]], e = (p, v, z) => k.on(p[0] + (n[0] * v * wide) / 2, p[1] + (n[1] * v * wide) / 2, z), sec = [[1, 0], [1.03, high * 0.55], [0.86, high], [-0.86, high], [-1.03, high * 0.55], [-1, 0]]; for (let j = 0; j + 1 < sec.length; j++) k.quad(m, e(a, ...sec[j]), e(b, ...sec[j]), e(b, ...sec[j + 1]), e(a, ...sec[j + 1])); for (const [p, f] of [[a, 0], [b, 1]]) for (let j = 1; j + 1 < sec.length; j++) { const t = [e(p, ...sec[0]), e(p, ...sec[j]), e(p, ...sec[j + 1])]; k.tri(m, ...(f ? t : t.reverse())); } } },
    /** A round or cone-shaped shrub. */
    shrub(x, y, r = 0.6, high = 1, { m = "paint #456838", cone = false } = {}) { k.post(m, x, y, cone ? [[r * 0.9, 0], [r, high * 0.15], [r * 0.72, high * 0.45], [r * 0.35, high * 0.8], [0.03, high]] : [[r * 0.75, 0], [r, high * 0.35], [r * 0.85, high * 0.72], [r * 0.4, high * 0.96], [0.03, high]], 9); },
    /** An iron fence with pointed bars between posts of stone, along a line. Leaves a gap where `skip(x, y)` is true. */
    fence(points, { high = 1.8, iron = "metal #2b2f31", stone = "stone #d9d3c6", every = 6, bars = 0.28, wall = 0, skip = () => false, closed = false, postHigh = high + 0.35, postWide = 0.6 } = {}) {
      const list = closed ? [...points, points[0]] : points; let walked = 0, nextPost = 0, nextBar = 0;
      for (let i = 0; i + 1 < list.length; i++) {
        const [a, b] = [list[i], list[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const q = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], turn = (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI;
        for (let t = nextPost - walked; t <= l; t += every) { nextPost = walked + t + every; const p = q(max(0, t)); if (skip(...p) || !postWide) continue; k.slab(stone, ...p, postWide, postWide, -0.2, postHigh, turn); k.slab(stone, ...p, postWide + 0.16, postWide + 0.16, postHigh, postHigh + 0.14, turn); }
        for (let t = nextBar - walked; t <= l; t += bars) { nextBar = walked + t + bars; const p = q(max(0, t)); if (skip(...p)) continue; k.bar(iron, k.on(...p, wall), k.on(...p, high), 0.03); }
        const parts = max(1, ceil(l / 2)); for (let j = 0; j < parts; j++) { const [u, v] = [q((l * j) / parts), q((l * (j + 1)) / parts)]; if (skip(...u) || skip(...v)) continue; for (const z of [wall + 0.14, high - 0.2]) k.bar(iron, k.on(...u, z), k.on(...v, z), 0.045); if (wall) { const c = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; k.slab(stone, ...c, l / parts + 0.02, 0.35, -0.2, wall, turn); } }
        walked += l;
      }
    },
    /** A round fountain: a basin, and jets that rise from its middle and arc in from its rim. */
    fountain(x, y, r, { rim = "stone #ddd7ca", water = "glass #4a8fae", foam = "lamp #e6f3fa", jets = 12, high = 3, tiers = 0, rimHigh = 0.6 } = {}) {
      k.post(rim, x, y, [[r + 0.35, -0.2], [r + 0.35, rimHigh - 0.12], [r + 0.42, rimHigh - 0.08], [r + 0.42, rimHigh], [r - 0.05, rimHigh], [r - 0.05, rimHigh - 0.35]], 48, { cap: false }); k.post(water, x, y, [[r, rimHigh - 0.25], [r * 0.5, rimHigh - 0.24]], 40);
      const g = ground(x, y), jet = (a, r0, r1, z0, top, z1, w = 0.07) => { const p = (t) => { const q = r0 + (r1 - r0) * t; return [x + q * cos(a), y + q * sin(a), g + z0 + 4 * (top - (z0 + z1) / 2) * t * (1 - t) + (z1 - z0) * t]; }; for (let i = 0; i < 8; i++) k.bar(foam, p(i / 8), p((i + 1) / 8), w * (1 - i * 0.05)); };
      for (let i = 0; i < jets; i++) jet((i / jets) * TAU, r * 0.92, r * 0.35, rimHigh - 0.2, rimHigh + r * 0.38, rimHigh - 0.2);
      let z = rimHigh - 0.25; for (let t = 0; t < tiers; t++) { const q = r * (0.42 - 0.17 * t), up = 1.1 - t * 0.2; k.post(rim, x, y, [[q * 0.3, z], [q * 0.18, z + up * 0.4], [q * 0.2, z + up * 0.7], [q, z + up], [q * 1.04, z + up + 0.08], [q * 0.9, z + up + 0.1], [q * 0.3, z + up - 0.02]], 28); k.post(water, x, y, [[q * 0.9, z + up + 0.04], [q * 0.4, z + up + 0.06]], 24); for (let i = 0; i < 8; i++) jet(((i + 0.5) / 8) * TAU, q * 0.95, q * 1.35, z + up, z + up + 0.12, z + 0.1, 0.05); z += up; }
      for (const [i, w] of [0.16, 0.1, 0.07].entries()) k.post(foam, x + (i - 1) * 0.12, y + (i % 2) * 0.12, [[w, z], [w * 1.3, z + high * 0.5], [w * 0.7, z + high * (0.96 - i * 0.14)], [0.01, z + high * (1 - i * 0.12)]], 7);
      lamps.push([x, y, 1.2, "water"]);
    },
    /** Steps up to a door. `turn` is the way they face, in degrees counterclockwise from east. */
    steps(m, x, y, wide, count, turn = 0, { rise = 0.16, run = 0.34, low = 0 } = {}) { const a = (turn * PI) / 180; for (let i = 0; i < count; i++) { const t = (count - i) * run; k.prism(m, rect(x + (cos(a) * t) / 2, y + (sin(a) * t) / 2, t, wide, turn), low + i * rise, low + (i + 1) * rise); } },
    /** A light string for Christmas, from spot to spot, as [east, north, up] above the land. The map draws the bulbs. */
    string: (points, kind = "warm", every = 0.45) => strings.push({ points: points.map((p) => p.map((v) => Math.round(v * 100) / 100)), kind, every }),
    count: () => { let n = 0; for (const p of s.sets.values()) n += p.length / 9; return n; },
    /** Round things get smooth shading: corners that meet at less than `crease` degrees share one direction. */
    save(file, { crease = 31 } = {}) {
      const normals = new Map(), limit = cos((crease * PI) / 180);
      for (const [m, p] of s.sets) {
        const many = p.length / 9, face = new Float64Array(many * 3), near = new Map(), out = new Array(p.length);
        const key = (i) => `${Math.round(p[i] * 500)},${Math.round(p[i + 1] * 500)},${Math.round(p[i + 2] * 500)}`;
        for (let t = 0; t < many; t++) { const i = t * 9, u = [0, 1, 2].map((j) => p[i + 3 + j] - p[i + j]), v = [0, 1, 2].map((j) => p[i + 6 + j] - p[i + j]); face.set([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], t * 3); for (let c = 0; c < 3; c++) { const q = key(i + c * 3); (near.get(q) ?? near.set(q, []).get(q)).push(t); } }
        const len = (t) => hypot(face[t * 3], face[t * 3 + 1], face[t * 3 + 2]) || 1e-9;
        for (let t = 0; t < many; t++) for (let c = 0; c < 3; c++) { const L = len(t); let n = [0, 0, 0]; for (const o of near.get(key(t * 9 + c * 3))) { const d = (face[t * 3] * face[o * 3] + face[t * 3 + 1] * face[o * 3 + 1] + face[t * 3 + 2] * face[o * 3 + 2]) / L / len(o); if (d >= limit) for (let j = 0; j < 3; j++) n[j] += face[o * 3 + j]; } const l = hypot(...n) || 1; for (let j = 0; j < 3; j++) out[t * 9 + c * 3 + j] = n[j] / l; }
        normals.set(m, out);
      }
      writeFileSync(file, glb({ sets: s.sets, normals })); console.log(`${file}: ${k.count().toLocaleString("en")} triangles.`);
    },
  };
  return k;
}
