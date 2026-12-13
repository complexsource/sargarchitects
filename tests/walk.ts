import { earlier } from "../content/earlier";
import { collection } from "../content/collection";
import { edges, fixtures } from "../components/spaces";
import { walk } from "../components/walk";
import assert from "node:assert/strict";
for (const project of [...collection, ...earlier]) {
  const path = walk(project),
    seen = new Set<string>();
  const obstacles = project.levels.map((l) => [
    ...edges(l)
      .filter((e) => ["wall", "window"].includes(e.kind))
      .map((e) => ({
        type: e.kind,
        x: e.x,
        z: e.z,
        w: e.side ? 0.18 : e.length,
        d: e.side ? e.length : 0.18,
      })),
    ...l.rooms.flatMap(fixtures).filter((q) => q.type !== "flight"),
  ]);
  let prev = path.pose(0);
  for (let i = 0; i <= 10000; i++) {
    const q = path.pose(i / 10000);
    assert(
      Math.hypot(q.x - prev.x, q.z - prev.z, q.y - prev.y) < 0.05 &&
        Math.abs(q.yaw - prev.yaw) < 0.04,
    );
    prev = q;
    for (const o of obstacles[q.level]) {
      const gap = o.type === "water" ? 0.4 : 0.2;
      if (
        Math.abs(q.x - o.x) < o.w / 2 + gap &&
        Math.abs(q.z - o.z) < o.d / 2 + gap
      ) {
        const id = [q.level, o.type, o.x, o.z].join(" ");
        if (!seen.has(id))
          console.log(project.slug, id, "near", q.x.toFixed(2), q.z.toFixed(2));
        seen.add(id);
      }
    }
  }
  assert.equal(seen.size, 0, project.slug);
  console.log(
    project.slug,
    path.duration.toFixed(1),
    path.stops.map((s) => s.code).join(" "),
  );
  for (const s of path.stops) {
    const pt = path.pose(s.time);
    assert.equal(path.stops[pt.chapter].code, s.code);
    assert.equal(path.stops[pt.room].code, s.code);
    if (s.code >= 0 && pt.index + pt.level * 10 !== s.code)
      throw Error("Stop " + s.code);
  }
}
