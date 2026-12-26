// Trees that someone placed by hand, in `planted.json`. A laser scan or a photo can be older than a new garden, so there the hand-made list takes the place of whatever they found.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inside, project } from "./geo.mjs";

/** `trees` is a list of [latitude, longitude, height in meters], and `clear` a list of outlines where no other tree may stand. Changes trees.bin, and gives back how many were added and taken out. */
export function plant(folder) {
  const file = join(folder, "planted.json");
  if (!existsSync(file)) return null;
  const { center } = JSON.parse(readFileSync(join(folder, "place.json"), "utf8")), { trees, clear = [] } = JSON.parse(readFileSync(file, "utf8")), p = project(center), to = ([lat, lon]) => p.to({ lat, lon }).map(Math.round);
  const old = readFileSync(join(folder, "trees.bin")), list = new Int16Array(old.buffer.slice(old.byteOffset, old.byteOffset + old.byteLength)), rings = clear.map((r) => r.map(to)), own = trees.map(([lat, lon, tall]) => [...to([lat, lon]), Math.round(tall * 10)]), mine = new Set(own.map(String));
  const kept = [];
  for (let i = 0; i < list.length; i += 3) { const t = [list[i], list[i + 1], list[i + 2]]; if (!mine.has(String(t)) && !rings.some((r) => inside(t, r))) kept.push(t); }
  writeFileSync(join(folder, "trees.bin"), Buffer.from(new Int16Array([...own, ...kept].flat()).buffer));
  return { added: own.length, removed: list.length / 3 - kept.length };
}
