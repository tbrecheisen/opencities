import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { plant } from "../src/builder/planted.mjs";
import { checkChristmas, checkPlanted } from "../src/check.mjs";
import { wingsOf } from "../src/engine/parts.ts";

const map = { center: [40.76, -111.87], reach: 5000 }, plan = { by: "someone", sources: ["https://example.org/lights"], notes: "Which homes are lit is made up." };

test("Christmas lights need their maker, a source, a note and spots on the map", () => {
  assert.deepEqual(checkChristmas({ ...plan, center: { at: [40.77, -111.89], within: 700 }, trees: [{ at: [40.77, -111.89], high: 12, kind: "warm" }], strings: [{ kind: "red", every: 0.4, line: [[40.77, -111.89, 1], [40.7701, -111.89, 1]] }] }, map), []);
  assert.equal(checkChristmas({}, map).length, 3);
  assert.equal(checkChristmas({ ...plan, strings: [{ kind: "red", line: [[41.77, -111.89, 1], [40.7701, -111.89, 1]] }] }, map).length, 1);
  assert.equal(checkChristmas({ ...plan, trees: [{ at: [40.77, -111.89], high: 12, kind: "mauve" }] }, map).length, 1);
});

test("trees placed by hand stand in for those found inside their outline, however often it runs", () => {
  const folder = mkdtempSync(join(tmpdir(), "planted-"));
  try {
    writeFileSync(join(folder, "place.json"), JSON.stringify(map));
    writeFileSync(join(folder, "trees.bin"), Buffer.from(new Int16Array([0, 0, 80, 4000, 4000, 90]).buffer));
    const list = { by: "someone", notes: "A new garden.", trees: [[40.7601, -111.87, 6]], clear: [[[40.759, -111.871], [40.759, -111.869], [40.761, -111.869], [40.761, -111.871]]] };
    assert.deepEqual(checkPlanted(list, map), []);
    writeFileSync(join(folder, "planted.json"), JSON.stringify(list));
    assert.deepEqual(plant(folder), { added: 1, removed: 1 });
    plant(folder);
    const b = readFileSync(join(folder, "trees.bin")), all = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    assert.equal(all.length, 6);
    assert.deepEqual([...all.slice(3)], [4000, 4000, 90]);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

test("an L-shaped house divides into two wings, and a round one into none", () => {
  const wings = wingsOf([[0, 0], [16, 0], [16, 8], [8, 8], [8, 14], [0, 14]]);
  assert.equal(wings.length, 2);
  assert.equal(wingsOf(Array.from({ length: 24 }, (_, i) => [10 * Math.cos((i / 24) * 2 * Math.PI), 10 * Math.sin((i / 24) * 2 * Math.PI)])), null);
});
