import * as THREE from "three";
import { cornersOf } from "./corners.ts";
import { CONTRIBUTED } from "./data.ts";
import { BAY, facadeOf, pairs, rollOf } from "./facades.ts";
import { footing, type Ground } from "./hills.ts";
import { FACADE } from "./shaders.ts";

/** One real section of a building, as OpenStreetMap or a contributor describes it. Heights are half meters. */
export type Part = [top: number, base: number, roof: number, rise: number, turn: number, look: number, wall: string, roofColor: string, group: number, id: string | 0, ...ring: number[]];
const ROOF = { point: 1, dome: 2, gable: 3, slope: 4, mansard: 5, arcade: 6, /** Walls only, under roofs of their own. */ open: 7 };
/** Moves the chosen sides of an outline inward. Null when it is too narrow for that. */
export function setBack(ring: THREE.Vector2[], free: boolean[], by: number) {
  const n = ring.length, sides = ring.map((a, i) => { const d = ring[(i + 1) % n].clone().sub(a).normalize(), k = free[i] ? by : 0; return { d, p: new THREE.Vector2(a.x - d.y * k, a.y + d.x * k) }; });
  const deck = ring.map((a, i) => {
    const s = sides[(i + n - 1) % n], t = sides[i], turn = s.d.cross(t.d);
    // Where two sides run on in one line, the corner just moves with them.
    if (Math.abs(turn) < 0.12) return t.p.clone();
    const k = t.p.clone().sub(s.p).cross(t.d) / turn, q = s.p.clone().addScaledVector(s.d, k);
    return q.distanceTo(a) > by * 4 ? t.p.clone() : q;
  });
  // A side that turned around means two slopes met, so that corner stays where it was.
  for (let again = 0; again < 3; again++) deck.forEach((q, i) => { const j = (i + 1) % n; if (deck[j].clone().sub(q).dot(sides[i].d) < -0.05) { deck[i] = ring[i].clone(); deck[j] = ring[j].clone(); } });
  return THREE.ShapeUtils.area(deck) < THREE.ShapeUtils.area(ring) * 0.3 ? null : deck;
}
const LOOKS = [null, FACADE.glass, FACADE.ribbon, FACADE.plain, FACADE.punched];

/** Divides an outline with square corners into up to four rectangles that may overlap, the largest first, as a house is made of wings. Null when it isn't that kind of outline. Corners are in meters along and across its longest wall. */
export function wingsOf(points: readonly (readonly [number, number])[]) {
  const marks = (k: 0 | 1) => { const out: number[] = []; for (const v of points.map((p) => p[k]).sort((a, b) => a - b)) if (!out.length || v - out[out.length - 1] > 0.8) out.push(v); return out; };
  const xs = marks(0), ys = marks(1), w = xs.length - 1, h = ys.length - 1;
  if (w < 1 || h < 1 || w > 9 || h > 9) return null;
  const within = (x: number, y: number) => { let t = false; points.forEach((a, i) => { const b = points[(i + 1) % points.length]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) t = !t; }); return t; };
  const full = Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => within((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2))), left = full.map((r) => [...r]), size = (i: number, j: number) => (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]);
  let all = 0, done = 0;
  full.forEach((r, j) => r.forEach((on, i) => { if (on) all += size(i, j); }));
  const out: [x0: number, y0: number, x1: number, y1: number][] = [];
  while (out.length < 4 && done < all * 0.96) {
    let best: [number, number, number, number, number, number] | null = null;
    for (let i0 = 0; i0 < w; i0++) for (let j0 = 0; j0 < h; j0++) for (let i1 = i0, wide = h; i1 < w; i1++) {
      // How far down this column and all before it stay inside.
      let j = j0; while (j < h && j - j0 < wide && full[j][i1]) j++;
      wide = j - j0; if (!wide) break;
      for (let j1 = j0 + wide - 1; j1 >= j0; j1--) {
        const a = xs[i1 + 1] - xs[i0], b = ys[j1 + 1] - ys[j0]; if (Math.min(a, b) < 2.8) continue;
        let fresh = 0; for (let q = j0; q <= j1; q++) for (let p = i0; p <= i1; p++) if (left[q][p]) fresh += size(p, q);
        if (fresh > (best ? best[4] : Math.max(6, all * 0.05)) || (best && fresh === best[4] && a * b > best[5])) best = [i0, j0, i1, j1, fresh, a * b];
      }
    }
    if (!best) break;
    const [i0, j0, i1, j1, fresh] = best; done += fresh;
    for (let q = j0; q <= j1; q++) for (let p = i0; p <= i1; p++) left[q][p] = false;
    out.push([xs[i0], ys[j0], xs[i1 + 1], ys[j1 + 1]]);
  }
  return done > all * 0.8 ? out : null;
}
/** Roofs for a city of houses with wings: gables and hips that stand out over the walls, one for each wing, so an L-shaped house gets a cross gable. */
function winged([id, height, ...numbers]: [id: string | 0, height: number, ...ring: number[]], ring: THREE.Vector2[], along: THREE.Vector2, index: number, tiles: string[]): Part[] | null {
  const across = new THREE.Vector2(-along.y, along.x), wings = wingsOf(ring.map((p) => [p.dot(along), p.dot(across)] as const));
  if (!wings || wings.some(([a, b, c, d]) => Math.min(c - a, d - b) > 24)) return null;
  const gable = rollOf(index, 21) < 0.6, steep = 0.17 + 0.12 * rollOf(index, 22), color = tiles[Math.floor(rollOf(index, 8) * tiles.length)], out = 0.45, group = 100_000 + index, round = (v: number) => Math.round(v * 20) / 10;
  // A scan measures the middle of a roof, so the gutter lies a little lower and the ridge a little higher.
  const rises = wings.map(([a, b, c, d]) => Math.min(3.6, Math.min(c - a, d - b) * steep)), eaves = Math.max(5, Math.round(height - rises[0]));
  const parts: Part[] = [[eaves, 0, ROOF.open, 0, 0, 0, "", color, group, id, ...numbers]];
  wings.forEach(([a, b, c, d], i) => {
    // A narrow wing's ridge runs out from the house, and a second roof sits a hair lower, so two never share a plane.
    const rise = Math.round(rises[i] * 2 * 10) / 10 - i * 0.1, corners = [[a - out, b - out], [c + out, b - out], [c + out, d + out], [a - out, d + out]].flatMap(([u, v]) => [round(along.x * u + across.x * v), round(along.y * u + across.y * v)]);
    parts.push([eaves + rise, eaves - 0.1, gable || (i > 0 && rollOf(index, 23) < 0.6) ? ROOF.gable : ROOF.point, rise, 0, 3, "", color, group, id, ...corners]);
  });
  return parts;
}

/** Gives small, simple, low buildings a pitched tile roof. Typical of the place, not recorded for each building. */
export function pitched(buildings: [id: string | 0, height: number, ...ring: number[]][], tiles: string[], /** One roof for each wing of a house, over its walls. */ wings = false) {
  const flat: typeof buildings = [], tiled: Part[] = [];
  buildings.forEach((b, index) => {
    const [id, height, ...numbers] = b, ring = pairs(numbers), area = Math.abs(THREE.ShapeUtils.area(ring));
    let long = 0, along = new THREE.Vector2(1, 0);
    ring.forEach((a, i) => { const d = ring[(i + 1) % ring.length].clone().sub(a), l = d.length(); if (l > long) [long, along] = [l, d.divideScalar(l)]; });
    const span = (axis: THREE.Vector2) => { const at = ring.map((p) => p.dot(axis)); return Math.max(...at) - Math.min(...at); };
    const [l, w] = [span(along), span(new THREE.Vector2(-along.y, along.x))], narrow = Math.min(l, w);
    if (wings && height <= 22 && area <= 1100 && area > 14 && rollOf(index, 7) <= 0.94) { const own = winged(b, ring, along, index, tiles); if (own) return void tiled.push(...own); }
    // A ridge only fits an outline close to a rectangle.
    if (height > 20 || area > 1100 || narrow > 26 || area < l * w * 0.78 || rollOf(index, 7) > 0.85) return void flat.push(b);
    const rise = Math.round(Math.min(3.4, narrow * 0.2) * 2);
    tiled.push([height + rise, 0, ROOF.point, rise, 0, 0, "", tiles[Math.floor(rollOf(index, 8) * tiles.length)], 100_000 + index, id, ...numbers]);
  });
  return { flat, tiled };
}

type Spot = readonly [x: number, y: number, up: number];

/** Real setbacks, tapers, domes and spires, in their real colors where someone recorded them. */
export function partGeometry(parts: Part[], known: (id: string | 0) => number, ground: Ground, glass?: number, beside: Part[] = []) {
  const all = cornersOf({ position: 3, normal: 3, aWall: 2, aBuild: 4, aPaint: 3 });
  const tops = new Map<number, number>();
  // `beside` holds the rest of the same buildings, when that is already drawn. They share its footing.
  const whole = beside.length ? [...beside, ...parts] : parts;
  for (const p of whole) tops.set(p[8], Math.max(tops.get(p[8]) ?? 0, p[0] / 2));

  // Sections of one building share its footing, or they would step apart on a slope.
  const outlines = new Map<number, THREE.Vector2[]>(), feet = new Map<number, ReturnType<typeof footing>>();
  // Contributed towers don't count, so adding one never moves the building.
  for (const p of whole) if (p[8] < CONTRIBUTED || !p[1]) outlines.set(p[8], [...(outlines.get(p[8]) ?? []), ...pairs(p.slice(10) as number[])]);
  for (const p of whole) if (!outlines.has(p[8])) outlines.set(p[8], pairs(p.slice(10) as number[]));
  for (const [group, ring] of outlines) feet.set(group, footing(ground, ring));

  for (const [top2, base2, roof, rise2, turn, look, wallColor, roofColor, group, id, ...flat] of parts) {
    const { foot, rise: lift } = feet.get(group)!;
    const ring = pairs(flat), top = top2 / 2 + lift, base = base2 ? base2 / 2 + lift : 0, rise = rise2 / 2, eaves = top - rise;
    // Nobody recorded glass, so anything short of a tower, or with a wall color, gets windows in a wall. Pyramid towers have tall piers.
    const guess = facadeOf(tops.get(group)!, rollOf(group, 5), glass), likely = rise > 60 ? FACADE.piers : guess !== FACADE.glass ? guess : tops.get(group)! < 80 ? FACADE.punched : wallColor ? FACADE.piers : guess;
    const facade = LOOKS[look] ?? likely;
    const kind = known(id);
    // A single window pane is glass up to its top edge, and has its own lights after dark instead of sharing them with its whole floor.
    const [x0, x1, y0, y1] = ring.reduce(([a, b, d, e], p) => [Math.min(a, p.x), Math.max(b, p.x), Math.min(d, p.y), Math.max(e, p.y)], [1e9, -1e9, 1e9, -1e9]);
    const single = facade === FACADE.glass && Math.hypot(x1 - x0, y1 - y0) < 2.5 && top - base < 3.5;
    const about = [(group * 7.31) % 97, kind, facade, single ? top + (top > 5.8 ? 1.2 : 0.3) : top];
    const rgb = (c: string) => (c ? new THREE.Color(c).toArray() : [-1, -1, -1]);
    const wallPaint = rgb(wallColor), roofPaint = roofColor ? rgb(roofColor) : roof ? wallPaint : [-1, -1, -1];
    const put = ([x, y, up]: Spot, n: number[], u: number, v: number, color: number[], back?: number) => all.put(x, up + foot, -y, n[0], n[1], n[2], u, v, about, color, back);
    const c = ring.reduce((m, p) => m.add(p), new THREE.Vector2()).divideScalar(ring.length);

    /** A sloping face. A steep one on a tall building is really a wall, so it has windows. */
    const face = (a: Spot, b: Spot, d: Spot) => {
      const n = new THREE.Vector3(b[0] - a[0], b[2] - a[2], a[1] - b[1]).cross(new THREE.Vector3(d[0] - a[0], d[2] - a[2], a[1] - d[1]));
      if (n.lengthSq() < 1e-6) return;
      n.normalize();
      const away = n.x * ((a[0] + b[0] + d[0]) / 3 - c.x) - n.z * ((a[1] + b[1] + d[1]) / 3 - c.y);
      if (Math.abs(n.y) > 0.02 ? n.y < 0 : away < 0) n.negate();
      const steep = n.y < 0.5 && rise > 12 && roof !== ROOF.dome && facade !== FACADE.plain;
      const side = Math.hypot(n.x, n.z) || 1;
      for (const p of [a, b, d]) put(p, [n.x, n.y, n.z], steep ? (p[0] * -n.z - p[1] * n.x) / side / BAY[facade] : 0, steep ? p[2] : -1, steep ? wallPaint : roofPaint);
    };
    const cover = (points: THREE.Vector2[], up: (p: THREE.Vector2) => number) => {
      if (points.length < 3) return;
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(points, [])) face([points[i].x, points[i].y, up(points[i])], [points[j].x, points[j].y, up(points[j])], [points[k].x, points[k].y, up(points[k])]);
    };

    // The longest wall sets which way a ridge runs.
    let along = new THREE.Vector2(1, 0), longest = 0;
    ring.forEach((a, i) => { const d = ring[(i + 1) % ring.length].clone().sub(a), l = d.length(); if (l > longest) [longest, along] = [l, d.divideScalar(l)]; });
    const reach = (axis: THREE.Vector2) => { let low = Infinity, high = -Infinity; for (const p of ring) { const d = p.dot(axis); if (d < low) low = d; if (d > high) high = d; } return [low, high]; };
    let across = new THREE.Vector2(-along.y, along.x);
    if ((reach(across)[1] - reach(across)[0] > reach(along)[1] - reach(along)[0]) !== (turn === 1 && roof === ROOF.gable)) [along, across] = [across, along];

    let outline = ring;
    let upTo: (p: THREE.Vector2) => number = () => eaves;
    if (roof === ROOF.slope) {
      const bearing = (turn * Math.PI) / 180, down = new THREE.Vector2(Math.sin(bearing), Math.cos(bearing)), [low, high] = reach(down);
      upTo = (p) => eaves + (rise * (high - p.dot(down))) / (high - low || 1);
      cover(ring, upTo);
    } else if (roof === ROOF.gable) {
      const [low, high] = reach(across), ridge = (low + high) / 2, half = (high - low) / 2 || 1, off = (p: THREE.Vector2) => p.dot(across) - ridge;
      upTo = (p) => eaves + rise * (1 - Math.min(1, Math.abs(off(p)) / half));
      // Split the outline where the ridge crosses it, so both slopes stay flat.
      outline = ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length], p = off(a), q = off(b); return p * q < -1e-6 ? [a, a.clone().lerp(b, p / (p - q))] : [a]; });
      for (const s of [1, -1]) cover(outline.filter((p) => off(p) * s > -1e-3), upTo);
    } else if (roof === ROOF.point) {
      const [l0, l1] = reach(along), [w0, w1] = reach(across), long = (l1 - l0) / 2, wide = (w1 - w0) / 2, ridge = long > wide * 1.4 ? long - wide : 0;
      const tip = (p: THREE.Vector2): Spot => {
        if (!ridge) return [c.x, c.y, top];
        const q = along.clone().multiplyScalar((l0 + l1) / 2 + Math.max(-ridge, Math.min(ridge, p.dot(along) - (l0 + l1) / 2))).add(across.clone().multiplyScalar((w0 + w1) / 2));
        return [q.x, q.y, top];
      };
      ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], ta = tip(a), tb = tip(b); face([a.x, a.y, eaves], [b.x, b.y, eaves], tb); face([a.x, a.y, eaves], tb, ta); });
    } else if (roof === ROOF.mansard) {
      // Steep on the sides that face a street or courtyard, with nearly flat metal above. Walls shared with a neighbor go straight up.
      const free = ring.map((_, i) => Math.floor(turn / 2 ** i) % 2 === 0), deck = setBack(ring, free, rise * 0.45);
      if (deck) {
        upTo = () => eaves;
        ring.forEach((a, i) => {
          const j = (i + 1) % ring.length, b = ring[j], p = deck[i], q = deck[j], len = a.distanceTo(b);
          if (len < 0.01) return;
          const out = [(b.y - a.y) / len, 0, (b.x - a.x) / len], n = free[i] ? [out[0] * 0.9, 0.42, out[2] * 0.9] : out;
          // The lowest attic floor has windows, like the walls under it.
          for (const [s, up, u] of [[a, eaves, 0], [b, eaves, len], [q, top, len], [a, eaves, 0], [q, top, len], [p, top, 0]] as const) put([s.x, s.y, up], n, u / BAY[facade], free[i] ? up : -1, roofPaint);
        });
        for (const t of THREE.ShapeUtils.triangulateShape(deck, [])) for (const i of t) put([deck[i].x, deck[i].y, top], [0, 1, 0], 0, -1, roofPaint, ring.length);
      } else {
        upTo = () => top;
        for (const t of THREE.ShapeUtils.triangulateShape(ring, [])) for (const i of t) put([ring[i].x, ring[i].y, top], [0, 1, 0], 0, -1, roofPaint, ring.length);
      }
    } else if (roof === ROOF.dome) {
      const at = (p: THREE.Vector2, k: number): Spot => { const t = (k / 7) * (Math.PI / 2), q = c.clone().lerp(p, Math.cos(t)); return [q.x, q.y, eaves + rise * Math.sin(t)]; };
      for (let k = 0; k < 7; k++) ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; face(at(a, k), at(b, k), at(b, k + 1)); face(at(a, k), at(b, k + 1), at(a, k + 1)); });
    } else if (roof !== ROOF.open) {
      // A flat roof sits a little below the top of a wide wall.
      const deck = top - base > 6 && longest > 9 && facade !== FACADE.plain ? top - 1 : top;
      all.cover(THREE.ShapeUtils.triangulateShape(ring, []), (i) => all.put(ring[i].x, deck + foot, -ring[i].y, 0, 1, 0, 0, -1, about, roofPaint, ring.length));
    }

    // People walk under the floors of an arcade, so these have a ceiling.
    if (roof === ROOF.arcade) for (const t of THREE.ShapeUtils.triangulateShape(ring, [])) for (const i of [t[0], t[2], t[1]]) put([ring[i].x, ring[i].y, base], [0, -1, 0], 0, -1, [0.62, 0.6, 0.56]);

    let bays = single ? Math.floor(Math.abs(x0 * 31 + y0 * 17)) % 97 : 0;
    outline.forEach((a, i) => {
      const b = outline[(i + 1) % outline.length], len = a.distanceTo(b);
      if (len < 0.01) return;
      const nx = (b.y - a.y) / len, nz = (b.x - a.x) / len, whole = len > BAY[facade] * 1.5, from = whole ? Math.ceil(bays) : bays;
      const to = from + (whole ? Math.round(len / BAY[facade]) : len / BAY[facade]);
      const ha = upTo(a), hb = upTo(b), low = base + foot;
      if (ha - base < 0.06 && hb - base < 0.06) return void (bays = to);
      const first = all.put(a.x, low, -a.y, nx, 0, nz, from, base, about, wallPaint);
      all.put(b.x, low, -b.y, nx, 0, nz, to, base, about, wallPaint);
      const over = all.put(b.x, hb + foot, -b.y, nx, 0, nz, to, hb, about, wallPaint);
      all.again(first);
      all.again(over);
      all.put(a.x, ha + foot, -a.y, nx, 0, nz, from, ha, about, wallPaint);
      bays = to;
    });
  }
  return all.done();
}
