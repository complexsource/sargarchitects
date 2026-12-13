import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { earlier } from "../content/earlier";
import { collection } from "../content/collection";
import { edges, fixtures, scenes, outside } from "../components/spaces";
import { data } from "../lib";
assert.equal(
  new Set(data.projects.map((p) => p.slug)).size,
  data.projects.length,
);
for (const p of [...collection, ...earlier]) {
  const shots = scenes(p);
  assert(existsSync("public/" + p.slug + ".webp"));
  for (const n of p.views)
    assert(
      shots[n] && existsSync("public/studies/" + p.slug + "-" + n + ".webp"),
    );
  for (const [floor, l] of p.levels.entries()) {
    const id = p.name + " " + floor;
    const connected = new Set([l.entrance ?? 0]);
    for (const _ of l.rooms)
      for (const [a, b] of l.links)
        if (connected.has(a) || connected.has(b)) {
          connected.add(a);
          connected.add(b);
        }
    assert.equal(connected.size, l.rooms.length, id);
    assert.equal(
      edges(l).filter((e) => ["door", "opening"].includes(e.kind)).length,
      l.links.length +
        (l.entrance !== undefined &&
        !outside(l.rooms[l.entrance]) &&
        !l.links.some(([a, b]) => {
          const entry = l.rooms[l.entrance!],
            r = l.rooms[a === l.entrance ? b : a];
          return (
            (a === l.entrance || b === l.entrance) &&
            r[3] === entry[3] + entry[5] &&
            r[2] <= entry[2] + entry[4] / 2 &&
            r[2] + r[4] >= entry[2] + entry[4] / 2
          );
        })
          ? 1
          : 0),
      id,
    );
    for (const [i, r] of l.rooms.entries()) {
      const [n, , x, z, w, d] = r;
      for (const [n2, , a, b, c, e] of l.rooms.slice(i + 1))
        assert(
          a + c <= x || b + e <= z || a >= x + w || b >= z + d,
          id + " overlap " + n + " " + n2,
        );
      const items = fixtures(r);
      for (const [k, t] of items.entries()) {
        assert(
          t.x - t.w / 2 >= x &&
            t.z - t.d / 2 >= z &&
            t.x + t.w / 2 <= x + w &&
            t.z + t.d / 2 <= z + d,
          id + " " + n + " " + t.type,
        );
        for (const v of items.slice(k + 1))
          if (
            Math.abs(t.x - v.x) < (t.w + v.w) / 2 - 0.02 &&
            Math.abs(t.z - v.z) < (t.d + v.d) / 2 - 0.02
          )
            throw new Error([id, n, t.type, v.type].join(" "));
      }
    }
    if (floor)
      assert.deepEqual(
        l.rooms.find((r) => r[1] === "stair")?.slice(2, 6),
        p.levels[floor - 1].rooms.find((r) => r[1] === "stair")?.slice(2, 6),
      );
  }
  console.log(p.name, p.levels.length, "levels", shots.length, "views");
}
