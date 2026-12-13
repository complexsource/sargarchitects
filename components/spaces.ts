import { walk } from "./walk";
import type { Room, Level, Study } from "../content/collection";
export const outside = (r: Room) =>
  ["garden", "benchOutside", "pool", "court", "path", "tree"].includes(r[1]);
export function bounds(rooms: Room[]) {
  return {
    w: Math.max(...rooms.map((r) => r[2] + r[4])),
    d: Math.max(...rooms.map((r) => r[3] + r[5])),
  };
}
export type Edge = {
  x: number;
  z: number;
  side: boolean;
  length: number;
  kind: string;
  face: string;
  room: number;
};
export function edges(level: Level) {
  const all: Edge[] = [];
  const { rooms, links } = level;
  rooms.forEach((r, i) => {
    const [, , x, z, w, d, glass] = r;
    for (const face of "FBLR") {
      const side = "LR".includes(face),
        start = side ? z : x,
        end = start + (side ? d : w);
      const at = side ? x + (face === "R" ? w : 0) : z + (face === "F" ? d : 0);
      const cut = new Set([start, end]);
      const neighbors = rooms.flatMap((n, j) => {
        if (i === j) return [];
        const [, , a, b, c, e] = n;
        if (
          at !==
          ({ F: b, B: b + e, L: a + c, R: a } as Record<string, number>)[face]
        )
          return [];
        const l = Math.max(start, side ? b : a),
          h = Math.min(end, side ? b + e : a + c);
        if (h <= l) return [];
        cut.add(l);
        cut.add(h);
        return [{ l, h, j }];
      });
      const points = [...cut].sort((a, b) => a - b);
      function push(lo: number, hi: number, kind: string) {
        if (hi - lo < 0.01) return;
        const mid = (lo + hi) / 2;
        all.push({
          room: i,
          face,
          x: side ? at : mid,
          z: side ? mid : at,
          side,
          kind,
          length: hi - lo,
        });
      }
      points.slice(1).forEach((hi, k) => {
        const lo = points[k],
          j = neighbors.find((n) => n.l <= lo && n.h >= hi)?.j;
        if (outside(r)) {
          if (j === undefined) push(lo, hi, "edge");
          return;
        }
        if (j !== undefined && !outside(rooms[j]) && j < i) return;
        const exterior = j === undefined || outside(rooms[j]);
        const link = links.find(
          ([a, b]) => (a === i && b === j) || (b === i && a === j),
        );
        const entry = level.entrance === i && face === "F" && j === undefined;
        const door = link?.[2] ?? (link ? 1.15 : entry ? 1.65 : 0);
        const finish = exterior && glass.includes(face) ? "window" : "wall";
        if (!door) {
          push(lo, hi, finish);
          return;
        }
        const gap = Math.min(door, hi - lo - 0.24),
          mid = (lo + hi) / 2;
        push(lo, mid - gap / 2, finish);
        push(mid - gap / 2, mid + gap / 2, door < 1.5 ? "door" : "opening");
        push(mid + gap / 2, hi, finish);
      });
    }
  });
  return all;
}
export type Fixture = {
  type: string;
  x: number;
  z: number;
  w: number;
  d: number;
};
export function fixtures(r: Room) {
  const list: Fixture[] = [];
  const [, use, x, z, w, d] = r;
  const put = (
    type: string,
    a: number,
    b: number,
    width: number,
    depth: number,
  ) => list.push({ type, x: x + a, z: z + b, w: width, d: depth });
  const u = w / 2,
    v = d / 2;
  if (use === "stair") {
    put("flight", 0.86, v, 1.4, d - 2.4);
    return list;
  }
  if (["sofa", "fire"].includes(use)) {
    put("sofa", u, v - 0.85, 3.45, 1.12);
    put("tea", u, v + 0.5, 1.55, 0.84);
    put(
      "chair",
      u - (x === 14 ? 1.73 : 2.12),
      v + (x === 14 ? 1.18 : 0.5),
      0.8,
      0.83,
    );
    if (use === "fire") put("stove", 1, 1, 0.82, 0.8);
  }
  if (use === "bed") {
    put("bed", u, v, 2.27, 2.4);
    for (const b of [-1, 1]) put("side", u - 0.77, v + b * 1.63, 0.55, 0.55);
  }
  if (use === "kitchen") {
    if (z === 6) {
      for (const i of [-1, 1]) put("counter", u + 2.2 * i, 0.58, 1.16, 0.88);
    } else put("counter", u, 0.58, w - 0.5, 0.88);
    put("island", u, v + 0.44, w * 0.5, 0.94);
  }
  if (["desk", "table", "cafe"].includes(use)) {
    const desk = use === "desk";
    put(desk ? "work" : "dining", u, v, w * 0.55, 1.08);
    for (const i of [-1, 0, 1])
      for (const j of desk ? [1] : [-1, 1])
        put("seat", u + i * w * 0.19, v + j * 0.85, 0.54, 0.55);
  }
  if (use === "art" || use === "court") {
    for (const i of [-1, 1])
      put("sculpture", u + i * w * 0.22, v - i * 0.6, 1.45, 1.45);
  }
  if (use === "spa") {
    for (const i of [-1, 1]) put("couch", u + i * 1.32, v, 1, 2.25);
  }
  if (use === "hall") put("console", u - 1.1, v, 1.48, 0.7);
  if (use === "prints" || use === "books") {
    if (use === "books" && d === 4) {
      for (const i of [-1, 1]) put("shelf", u + i * 2.1, 0.39, 2.33, 0.52);
    } else put(use === "prints" ? "print" : "shelf", u, 0.39, w - 0.65, 0.52);
    put("bench", u, v + 0.28, 2.48, 0.75);
  }
  if (use === "bench" || use === "benchOutside" || use === "sauna") {
    put(
      "bench",
      use === "benchOutside" ? 1.68 : u,
      0.66,
      use === "benchOutside" ? 2.6 : w - 2.1,
      0.9,
    );
    if (use === "sauna") put("heater", w - 0.68, d - 0.71, 0.86, 0.85);
  }
  if (use === "tree") put("tree", u, v, 2, 2);
  if (use === "garden") {
    put("bowl", u, v, 1.27, 1.27);
    for (const i of [-1, 1])
      put("chair", u + i * (w === 4 ? 1.5 : 1.31), v + 1.65, 0.8, 0.8);
  }
  if (use === "pool") {
    put("water", u - 1, v, w - 4.6, d - 2.6);
    for (const i of [-1, 1]) put("lounger", w - 1.86 + i * 0.63, v, 0.93, 2.3);
  }
  if (["bath", "wc"].includes(use)) {
    put("basin", 0.76, use === "wc" ? d - 0.57 : 0.57, 1.08, 0.62);
    put("wc", w - 0.72, use === "wc" ? d - 0.64 : 0.64, 0.57, 0.82);
    if (use === "bath") put("shower", w - 0.86, d - 0.83, 1.35, 1.32);
  }
  if (
    ![
      "sauna",
      "bath",
      "wc",
      "pool",
      "bed",
      "fire",
      "art",
      "cafe",
      "table",
      "sofa",
    ].includes(use)
  )
    put(
      "plant",
      w - 0.62,
      use === "kitchen" ||
        use === "books" ||
        use === "prints" ||
        use.startsWith("bench")
        ? d - 0.65
        : 0.77,
      0.72,
      0.72,
    );
  return list;
}
export function scenes(p: Study) {
  return walk(p).stops.map(({ code, time }) => {
    const level = code < 0 ? -1 : Math.floor(code / 10),
      index = code % 10,
      r = p.levels[level]?.rooms[index];
    return {
      level,
      index,
      time,
      name: r ? r[0] : code === -1 ? "Arrival" : "Garden elevation",
      info: r
        ? (outside(r) ? "Open air" : level ? "Upper floor" : "Ground floor") +
          " · " +
          r[4] +
          " × " +
          r[5] +
          " m"
        : code === -1
          ? p.style
          : p.setting,
    };
  });
}
