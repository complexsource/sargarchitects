import { walk } from "./walk";
import type { Study } from "../content/collection";
import { bounds, fixtures, edges, outside, scenes } from "./spaces";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export async function createStudy(
  canvas: HTMLCanvasElement,
  p: Study,
  signal: AbortSignal,
) {
  const { form, palette } = p,
    initialWidth = canvas.clientWidth,
    { w: W, d: D } = bounds(p.levels[0].rooms),
    path = walk(p),
    shots = scenes(p);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.035, 140);
  const load = (n: string) =>
    new T.TextureLoader().loadAsync("/tour/" + n + ".webp");
  const textures = await Promise.all(
    [
      "sky",
      "concrete_wall_004",
      "teak_veneer",
      "plastered_wall",
      "marble_01",
      "rough_linen-natural",
      "quatrefoil_jacquard_fabric-natural",
      "wood_floor",
      "terrazzo_tiles",
    ].map(load),
  );
  const [sky, cement, grain, wall, vein, fabric, weave, oak, terrazzo] =
    textures;
  fabric.repeat.set(3.6, 3.6);
  weave.repeat.set(1.45, 1.45);
  terrazzo.repeat.set(0.68, 0.68);
  for (const t of textures) {
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
  }
  sky.mapping = T.EquirectangularReflectionMapping;
  scene.background = scene.environment = sky;
  scene.backgroundRotation.y = scene.environmentRotation.y = 1.5 + p.angle * 2;
  const cool = ["arch", "saw", "gable"].includes(form);
  if (cool) scene.backgroundRotation.y += 2.95;
  scene.fog = new T.FogExp2(
    form === "vault" ? 0xf5c895 : cool ? 0xabc6dc : 0xedbd8b,
    form === "gable" ? 0.018 : 0.009,
  );
  scene.backgroundIntensity =
    form === "arch" ? 1.62 : form === "gable" ? 0.57 : 0.93;
  scene.environmentIntensity = 0.5;
  if (signal.aborted) {
    textures.forEach((t) => t.dispose());
    return;
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: initialWidth >= 700,
    powerPreference: "high-performance",
  });
  const low = navigator.hardwareConcurrency <= 4 || initialWidth < 700;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  const light = new T.DirectionalLight(
    cool ? 0xfff1de : 0xffd3a3,
    form === "gable" ? 1.25 : 4.2,
  );
  light.position.set(-6, 13, 24);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(low ? 1024 : 2048);
  Object.assign(light.shadow.camera, {
    left: -20,
    right: 20,
    top: 20,
    bottom: -20,
    near: 0.1,
    far: 60,
  });
  light.shadow.bias = -0.00018;
  light.shadow.normalBias = 0.022;
  light.target.position.set(9, 0, 6);
  scene.add(
    light.target,
    light,
    new T.HemisphereLight(0xffedd6, 0x8a6b51, 0.67),
  );
  let seed = 91;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const material = (
    color: string,
    map: T.Texture | null = null,
    roughness = 0.78,
    metalness = 0,
  ) => new T.MeshStandardMaterial({ color, map, roughness, metalness });
  const stone = material("#f2dbc5", cement),
    wood = material("#aa967d", grain),
    walnut = material("#725b48", grain),
    cream = material("#fff2de", wall),
    floor = material("#e2cdb2", vein, 0.38),
    black = material("#28221f", null, 0.32, 0.52),
    linen = material("#fff0d7", fabric),
    brass = material("#c09154", null, 0.28, 0.8),
    charcoal = material("#49423b"),
    green = material("#455129"),
    olive = material("#899356"),
    rug = material("#c3aa91", weave),
    earth = material("#30291e");
  const bulb = new T.MeshBasicMaterial({ color: new T.Color(3, 1.6, 0.5) });
  const glass = material("#99b0bc", null, 0.08, 0.5);
  glass.transparent = true;
  glass.opacity = 0.15;
  glass.depthWrite = false;
  const stock = new Map<T.Material, T.BufferGeometry[]>();
  function add(
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    if (g.index) {
      const old = g;
      g = g.toNonIndexed();
      old.dispose();
    }
    g.rotateX(rx);
    g.rotateZ(rz);
    g.rotateY(ry);
    g.translate(x, y, z);
    if (!stock.has(m)) stock.set(m, []);
    stock.get(m)!.push(g);
  }
  function box(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    round = 0,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    const g = round
      ? new RoundedBoxGeometry(w, h, d, 2, round)
      : new T.BoxGeometry(w, h, d);
    if (m instanceof T.MeshStandardMaterial && m.map) {
      const uv = g.attributes.uv;
      for (let n = 0; n < uv.count; n++) {
        const side = Math.floor(n / (uv.count / 6));
        uv.setXY(
          n,
          (uv.getX(n) * (side < 2 ? d : w)) / 3.2,
          (uv.getY(n) * (side === 2 || side === 3 ? d : h)) / 3.2,
        );
      }
    }
    add(g, m, x, y, z, ry, rx, rz);
  }
  function drum(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
  ) {
    add(new T.CylinderGeometry(r, b, h, 28), m, x, y, z);
  }
  function oval(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    add(new T.SphereGeometry(1, 16, 10).scale(w, h, d), m, x, y, z);
  }
  const bitmap =
    typeof document === "undefined"
      ? new OffscreenCanvas(128, 128)
      : document.createElement("canvas");
  bitmap.width = bitmap.height = 128;
  const ctx = bitmap.getContext("2d")!,
    fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(0.5, "#ffffff8a");
  fade.addColorStop(1, "#ffffff00");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const mask = new T.CanvasTexture(bitmap);
  const shade = new T.MeshBasicMaterial({
    map: mask,
    color: 0x21150d,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  function shadow(x: number, y: number, z: number, w: number, d: number) {
    add(new T.PlaneGeometry(w, d), shade, x, y + 0.008, z, 0, -Math.PI / 2);
  }
  function plant(x: number, y: number, z: number, h: number) {
    shadow(x, y, z, h * 0.89, h * 0.72);
    drum(charcoal, x, y + h * 0.155, z, h * 0.118, h * 0.31, h * 0.087);
    for (let i = 0; i < 27; i++) {
      const r = rnd() * 6.28,
        a = rnd() * (y < 0 ? 1.15 : 0.36),
        l = h * (0.17 + rnd() * 0.21);
      const g = new T.SphereGeometry(1, 6, 5).scale(l * 0.13, l, l * 0.04);
      add(
        g,
        i % 3 ? green : olive,
        x + Math.cos(r) * l * Math.sin(a),
        y + 0.27 * h + l * Math.cos(a),
        z - Math.sin(r) * l * Math.sin(a),
        r,
        0,
        -a,
      );
    }
  }
  function vase(x: number, y: number, z: number, r: number) {
    oval(charcoal, x, y + r, z, r, r * 1.13, r);
    drum(charcoal, x, y + 2 * r, z, r * 0.32, r * 0.7, r * 0.45);

    for (let i = 0; i < 9; i++) {
      const a = rnd() * 6.283,
        h = r * (2.4 + rnd() * 2.4),
        dx = r * (0.73 + rnd() * 1.33);
      const stem = new T.Vector3(dx * Math.cos(a), h, dx * Math.sin(a));
      const axis = new T.Vector3(0, 1, 0);
      const twig = new T.CylinderGeometry(0.003, 0.006, stem.length(), 5);
      twig.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(axis, stem.clone().normalize()),
      );
      add(twig, wood, x + stem.x / 2, y + r * 2 + h / 2, z + stem.z / 2);
      for (let k = 0; k < 7; k++) {
        const p = 0.35 + k * 0.105,
          b = a + (k % 2 ? 1.32 : -1.32);
        const leaf = new T.SphereGeometry(1, 6, 4).scale(
          0.173 * r,
          0.47 * r,
          0.035 * r,
        );
        add(
          leaf,
          k % 3 ? green : olive,
          x + p * stem.x + Math.cos(b) * r * 0.34,
          y + r * 2.25 + h * p,
          z + p * stem.z - Math.sin(b) * r * 0.34,
          b,
          0,
          -0.98,
        );
      }
    }
  }
  function pendant(x: number, y: number, z: number, top: number, r: number) {
    drum(black, x, (top + y) / 2, z, 0.012, top - y);
    drum(brass, x, y + 0.14, z, 0.052, 0.24);
    oval(bulb, x, y, z, r, r, r);
  }

  const skin = material(
      palette[0],
      form === "gable" || form === "eave" ? grain : cement,
    ),
    plaster = material(palette[1], wall),
    timber = material(palette[2], grain),
    cloth = material(palette[3], fabric),
    water = material("#419898", null, 0.09, 0.45),
    paving = material("#d9cbbb", terrazzo),
    milk = material("#fffaf2", null, 0.24);
  const mirror = material("#a8b2ad", null, 0.09, 0.84);
  function tap(x: number, y: number, z: number) {
    drum(brass, x, y + 0.14, z, 0.022, 0.28);
    box(brass, x, y + 0.28, z + 0.1, 0.045, 0.046, 0.245, 0.012);
    drum(brass, x, y + 0.245, z + 0.2, 0.023, 0.065);
  }
  function towels(x: number, y: number, z: number) {
    for (let k = 0; k < 3; k++)
      box(
        k === 1 ? rug : linen,
        x,
        y + 0.055 + k * 0.106,
        z,
        0.5,
        0.105,
        0.3,
        0.047,
      );
  }
  const pools: Reflector[] = [];
  const H = 3.7;
  function lamp(x: number, y: number, z: number) {
    const l = new T.PointLight(0xffd5a4, 25, 7, 1.7);
    l.position.set(x, y, z);
    scene.add(l);
  }
  function roof(x: number, y: number, z: number, w: number, d: number) {
    const high = form === "gable" || form === "saw" || form === "vault";
    if (!high) {
      const over = form === "eave" ? 1.14 : 0.27;
      box(skin, x, y - 0.11, z, w + 0.16, 0.28, d + 0.16);
      box(
        form === "arch" ? plaster : timber,
        x,
        y - 0.28,
        z,
        w + 0.08,
        0.07,
        d + 0.08,
      );
      box(skin, x, y - 0.1, z + d / 2 + over / 2, w + 0.1, 0.29, over);
      if (form === "eave") {
        for (let i = -w / 2 + 0.15; i < w / 2; i += 0.34)
          box(timber, x + i, y - 0.31, z + d / 2 + 0.48, 0.086, 0.11, 1.3);
      }
      return;
    }
    const n = form === "saw" ? Math.ceil(w / 3) : 1;
    for (let i = 0; i < n; i++) {
      const span = w / n,
        l = x - w / 2 + i * span;
      const s = new T.Shape();
      s.moveTo(0, -0.24);
      if (form === "vault") {
        s.lineTo(0, 0);
        s.absellipse(span / 2, 0, span / 2, 1.55, Math.PI, 0, true);
      } else {
        s.lineTo(0, 0);
        s.lineTo(
          form === "saw" ? span : span / 2,
          form === "saw" ? 1.65 : span * 0.42,
        );
        s.lineTo(span, 0);
      }
      s.lineTo(span, -0.24);
      s.closePath();
      const g = new T.ExtrudeGeometry(s, {
        depth: d + 0.36,
        bevelEnabled: false,
      });
      add(g, skin, l, y, z - d / 2 - 0.18);
      if (form !== "vault") {
        const top = form === "saw" ? 1.65 : span * 0.42,
          mid = form === "saw" ? span : span / 2;
        for (const a of form === "saw" ? [1] : [1, -1]) {
          box(
            black,
            l + (a > 0 ? mid / 2 : span - mid / 2),
            y + top / 2 + 0.045,
            z,
            Math.hypot(top, mid) + 0.2,
            0.13,
            d + 0.7,
            0,
            0,
            0,
            a * Math.atan2(top, mid),
          );
        }
        for (let j = 0.15; j < span; j += 0.18) {
          const height =
            top *
            (form === "saw" ? j / span : 1 - Math.abs(1 - (2 * j) / span));
          box(
            form === "saw" ? black : timber,
            l + j,
            y + height / 2,
            z + d / 2 + 0.19,
            0.045,
            height,
            0.035,
          );
        }
      }
    }
  }
  p.levels.forEach((level, f) => {
    const y = f * H;
    for (const r of level.rooms) {
      const [, use, a, b, w, d] = r,
        x = a + w / 2,
        z = b + d / 2,
        open = outside(r);
      if (use === "stair" && f) {
        box(floor, a + 2.31, y - 0.145, z, 1.38, 0.29, d);
        for (const sign of [-1, 1])
          box(
            floor,
            a + 0.81,
            y - 0.145,
            z + sign * (d / 2 - 0.6),
            1.62,
            0.29,
            1.2,
          );
        box(glass, a + 1.62, y + 0.54, z, 0.05, 1.08, d - 2.4);
        box(wood, a + 1.62, y + 1.08, z, 0.08, 0.06, d - 2.4);
      } else
        box(
          open
            ? paving
            : form === "gable" || form === "eave"
              ? material("#e7ccb2", oak)
              : floor,
          x,
          y - 0.15,
          z,
          w,
          0.3,
          d,
        );
      if (!open) {
        const covered = p.levels[f + 1]?.rooms.some(
          (q) =>
            q[2] <= a &&
            q[3] <= b &&
            q[2] + q[4] >= a + w &&
            q[3] + q[5] >= b + d,
        );
        if (!p.levels[f + 1]) roof(x, y + H, z, w, d);
        else if (!covered && use !== "stair")
          box(timber, x, y + H - 0.34, z, w, 0.07, d);
        if (use !== "stair") {
          lamp(x, y + 2.84, z);
          for (const j of [-1, 1]) {
            box(
              timber,
              x,
              y + 3.25,
              z + j * (d / 2 - 0.22),
              w - 0.14,
              0.16,
              0.34,
            );
            box(
              timber,
              x + j * (w / 2 - 0.22),
              y + 3.25,
              z,
              0.34,
              0.16,
              d - 0.76,
            );
            box(
              bulb,
              x,
              y + 3.29,
              z + j * (d / 2 - 0.385),
              w - 0.78,
              0.03,
              0.032,
            );
            box(
              bulb,
              x + j * (w / 2 - 0.385),
              y + 3.29,
              z,
              0.033,
              0.03,
              d - 0.78,
            );
          }
          if (["spa", "sauna", "bench"].includes(use)) {
            for (let j = 0.53; j < w - 0.44; j += 0.16)
              box(wood, a + j, y + 3.26, z, 0.064, 0.12, d - 0.87);
          }
          for (const dx of [-1, 1])
            for (const dz of [-1, 1])
              drum(
                bulb,
                x + dx * w * 0.32,
                y + 3.37,
                z + dz * d * 0.32,
                0.07,
                0.035,
              );
        }
      }
      for (const { type, x: X, z: Z, w: U, d: V } of fixtures(r)) {
        const B = (m: T.Material, h: number, t: number, r = 0) =>
          box(m, X, y + h, Z, U, t, V, r);
        if (type !== "flight") shadow(X, y, Z, U * 1.68, V * 1.65);
        switch (type) {
          case "flight":
            if (!f) {
              box(
                wood,
                X + 0.63,
                H / 2 + 1.04,
                Z,
                0.066,
                0.065,
                Math.hypot(H, V),
                0,
                0,
                Math.atan2(H, V),
              );
              for (let j = 0; j < 6; j++)
                pendant(
                  2.37 + 0.23 * Math.sin(j * 2),
                  3.52 + j * 0.48,
                  2.17 + j * 0.52,
                  7,
                  0.13,
                );
              lamp(1.4, 5.5, 3.6);
            }
            if (!f)
              for (let j = 0; j < 21; j++) {
                const h = ((j + 1) * H) / 21,
                  zz = Z + V / 2 - ((j + 0.5) * V) / 21;
                if (form === "arc") {
                  const offset = Math.sin(((j + 0.5) * Math.PI) / 21) * 0.23;
                  box(
                    plaster,
                    X + 0.04,
                    h - 0.14,
                    zz,
                    U - 0.12,
                    0.28,
                    V / 21 + 0.016,
                    0.028,
                  );
                  box(
                    wood,
                    X + 0.07 + offset / 2,
                    h - 0.03,
                    zz,
                    U - 0.12 + offset,
                    0.06,
                    V / 21 + 0.018,
                    0.023,
                  );
                } else box(timber, X, h - 0.08, zz, U, 0.16, V / 21 + 0.01);
                box(black, X + 0.63, h + 0.48, zz, 0.025, 0.96, 0.025);
                box(bulb, X, h - 0.1, zz + 0.116, U - 0.12, 0.02, 0.01);
              }
            break;
          case "tree":
            drum(paving, X, y + 0.22, Z, 1, 0.44);
            drum(earth, X, y + 0.45, Z, 0.84, 0.06);
            drum(timber, X, y + 1.93, Z, 0.075, 3.15, 0.21);
            for (let n = 0; n < 32; n++) {
              const a = n * 2.4,
                r = 0.4 + rnd() * 1.2;
              const bx = X + Math.cos(a) * r,
                bz = Z - Math.sin(a) * r,
                by = y + 2.84 + rnd() * 1.65;
              add(
                new T.CylinderGeometry(
                  0.015,
                  0.069,
                  Math.hypot(r, by - y - 1.44),
                  6,
                ),
                timber,
                (X + bx) / 2,
                (y + 1.44 + by) / 2,
                (Z + bz) / 2,
                a,
                0,
                -Math.atan2(r, by - y - 1.44),
              );
              for (let k = 0; k < 32; k++)
                add(
                  new T.SphereGeometry(1, 4, 3).scale(0.19, 0.035, 0.082),
                  k % 3 ? green : olive,
                  bx + rnd() - 0.5,
                  by + rnd() * 0.68,
                  bz + rnd() - 0.5,
                  k,
                  0.33,
                  a,
                );
            }
            break;
          case "plant":
            plant(X, y, Z, 1.87);
            break;
          case "sofa":
            box(rug, X, y + 0.028, Z + 0.83, 4, 0.03, 3.36);
            for (let j = -1; j <= 1; j++) {
              const t = X + j * 1.14;
              box(linen, t, y + 0.35, Z, 1.13, 0.58, V, 0.12);
              box(
                linen,
                t,
                y + 0.74,
                Z - 0.4,
                1.13,
                0.91,
                0.31,
                0.125,
                0,
                -0.11,
              );
              box(
                j ? cloth : rug,
                t + 0.1,
                y + 0.83,
                Z - 0.1,
                0.63,
                0.61,
                0.25,
                0.11,
                0.13,
                -0.17,
                0.12,
              );
            }
            for (let j = 0; j < 5; j++)
              pendant(
                X + Math.sin(j * 2.4) * 0.74,
                y + 2.28 + j * 0.18,
                Z + 0.89 + Math.cos(j * 2.4) * 0.38,
                y + 3.41,
                0.14 + j * 0.012,
              );
            break;
          case "tea":
          case "side":
            drum(timber, X, y + 0.22, Z, V * 0.38, 0.4);
            drum(floor, X, y + 0.45, Z, V * 0.59, 0.07);
            if (type === "tea") {
              vase(X - 0.13, y + 0.49, Z, 0.12);
              for (let i = 0; i < 3; i++)
                box(
                  i === 1 ? cloth : linen,
                  X + 0.22,
                  y + 0.515 + i * 0.043,
                  Z + 0.07,
                  0.226,
                  0.04,
                  0.286,
                  0.007,
                  0.16 * i,
                );
            } else pendant(X, y + 1.48, Z, y + 3.4, 0.16);
            break;
          case "bed":
            for (let j = -11; j <= 11; j++)
              box(
                timber,
                X - 1.113,
                y + 0.81,
                Z + j * 0.124,
                0.056,
                1.58,
                0.096,
                0.024,
              );
            box(bulb, X - 1.05, y + 1.594, Z, 0.042, 0.027, 2.81);
            for (const i of [-1, 1]) {
              box(
                rug,
                X - 0.36,
                y + 0.99,
                Z + i * 0.41,
                0.37,
                0.43,
                0.76,
                0.12,
                0,
                0,
                -0.37,
              );
              box(
                cloth,
                X - 0.14,
                y + 1.03,
                Z + i * 0.31,
                0.22,
                0.39,
                0.51,
                0.092,
                0,
                0,
                -0.16,
              );
            }
            for (let i = 0; i < 9; i++)
              box(
                rug,
                X + 0.36 + i * 0.079,
                y + 0.864,
                Z,
                0.02,
                0.014,
                V,
                0.006,
              );
            box(rug, X, y + 0.02, Z, 3.3, 0.03, 3.8);
            B(timber, 0.23, 0.45, 0.07);
            B(linen, 0.61, 0.36, 0.14);
            box(cloth, X - 0.99, y + 0.85, Z, 0.19, 1.54, V + 0.56, 0.08);
            for (const j of [-1, 1])
              box(
                milk,
                X - 0.63,
                y + 0.91,
                Z + j * 0.56,
                0.61,
                0.3,
                0.98,
                0.14,
                0,
                0,
                0.22,
              );
            box(cloth, X + 0.65, y + 0.8, Z, 0.76, 0.12, V + 0.04, 0.06);
            break;
          case "chair":
          case "seat":
          case "lounger":
          case "bench":
          case "couch":
            if (type === "lounger" || type === "couch") {
              towels(X, y + 0.55, Z + 0.66);
              box(cloth, X, y + 0.555, Z + 0.3, U, 0.037, 0.33, 0.016);
            }
            if (type === "bench") {
              if (use === "sauna") {
                for (let j = 0; j < 8; j++)
                  box(
                    timber,
                    X,
                    y + 0.566,
                    Z - 0.36 + j * 0.106,
                    U,
                    0.055,
                    0.096,
                    0.014,
                  );
                towels(X, y + 0.598, Z);
              } else
                for (const k of [-1, 1])
                  box(
                    cloth,
                    X + k * U * 0.32,
                    y + 0.78,
                    Z - 0.2,
                    0.53,
                    0.49,
                    0.24,
                    0.08,
                    0,
                    -0.2,
                  );
            }
            B(wood, 0.29, 0.23, 0.04);
            B(type === "seat" ? cloth : linen, 0.46, 0.17, 0.07);
            if (type !== "bench" && type !== "couch")
              box(
                type === "seat" ? timber : cloth,
                X,
                y + 0.75,
                Z + (Z > z && type === "seat" ? 1 : -1) * (V / 2 - 0.09),
                U,
                0.76,
                0.16,
                0.065,
                0,
                -0.12,
              );
            for (const sign of [-1, 1])
              box(black, X + sign * U * 0.37, y + 0.1, Z, 0.061, 0.2, V * 0.73);
            if (type === "couch")
              box(milk, X, y + 0.61, Z - 0.72, 0.68, 0.17, 0.52, 0.08);
            break;
          case "counter":
          case "island":
          case "console":
            B(timber, 0.44, 0.88);
            B(floor, 0.94, 0.12, 0.03);
            for (let j = -U / 2 + 0.04; j < U / 2; j += 0.24)
              box(walnut, X + j, y + 0.48, Z + V / 2, 0.014, 0.79, 0.018);
            if (type === "counter") {
              box(floor, X, y + 1.6, Z - 0.41, U, 1.25, 0.05);
              box(timber, X, y + 2.63, Z - 0.16, U, 1.33, 0.54);
              box(bulb, X, y + 1.96, Z + 0.08, U, 0.025, 0.022);
              box(black, X, y + 1.01, Z, 0.98, 0.025, 0.55);
              for (const k of [-1, 1])
                for (const l of [-1, 1])
                  drum(
                    charcoal,
                    X + k * 0.23,
                    y + 1.027,
                    Z + l * 0.136,
                    0.107,
                    0.008,
                  );
              for (let j = 0.22; j < U; j += 0.56)
                box(
                  walnut,
                  X - U / 2 + j,
                  y + 2.64,
                  Z + 0.115,
                  0.011,
                  1.3,
                  0.018,
                );
            } else if (type === "island") {
              box(mirror, X - 0.28, y + 1.006, Z, 0.72, 0.018, 0.44, 0.008);
              box(black, X - 0.28, y + 1.017, Z, 0.632, 0.008, 0.36);
              tap(X - 0.28, y + 1, Z - 0.26);
              for (const k of [-1, 1])
                pendant(X + k * U * 0.29, y + 2.19, Z, y + 3.41, 0.14);
              vase(X + U * 0.32, y + 1, Z, 0.15);
              box(bulb, X, y + 0.136, Z + V / 2, U, 0.017, 0.022);
            } else {
              vase(X + 0.46, y + 1, Z, 0.13);
              box(black, X - 0.27, y + 1.035, Z, 0.47, 0.05, 0.35, 0.018);
              pendant(X, y + 2.37, Z, y + 3.38, 0.18);
            }
            break;
          case "dining":
          case "work":
            B(timber, 0.77, 0.12, 0.04);
            for (const sign of [-1, 1])
              drum(walnut, X + sign * U * 0.32, y + 0.36, Z, 0.19, 0.72, 0.3);
            for (const j of [-1, 0, 1]) {
              pendant(X + j * U * 0.32, y + 2.16, Z, y + 3.4, 0.155);
              if (type === "dining")
                for (const k of [-1, 1]) {
                  drum(
                    milk,
                    X + j * U * 0.345,
                    y + 0.848,
                    Z + k * 0.32,
                    0.17,
                    0.033,
                  );
                  drum(
                    brass,
                    X + j * U * 0.345 + 0.22,
                    y + 0.94,
                    Z + k * 0.22,
                    0.055,
                    0.22,
                  );
                }
              else
                box(
                  j ? cloth : linen,
                  X + j * U * 0.29,
                  y + 0.9,
                  Z,
                  0.8,
                  0.13,
                  0.55,
                  0.02,
                );
            }
            if (type === "work") {
              box(charcoal, X, y + 1.19, Z - 0.2, 0.83, 0.48, 0.056, 0.022);
              box(mirror, X, y + 1.19, Z - 0.165, 0.79, 0.43, 0.02);
              drum(black, X, y + 0.93, Z - 0.2, 0.044, 0.2);
              box(black, X, y + 0.854, Z + 0.22, 0.54, 0.035, 0.17, 0.012);
              for (let i = 0; i < 5; i++)
                box(
                  i % 2 ? linen : cloth,
                  X + 0.32 * U,
                  y + 0.965 + i * 0.037,
                  Z,
                  0.5,
                  0.035,
                  0.34,
                  0.012,
                  i * 0.09,
                );
            } else {
              vase(X, y + 0.83, Z, 0.127);
              for (const k of [-1, 1])
                for (const l of [-1, 1])
                  box(
                    brass,
                    X + k * U * 0.345 - 0.22,
                    y + 0.845,
                    Z + l * 0.32,
                    0.027,
                    0.022,
                    0.295,
                    0.008,
                  );
            }
            break;
          case "water":
            B(water, 0.012, 0.026);
            const reflection = new Reflector(new T.PlaneGeometry(U, V), {
              color: 0x4d929c,
              textureWidth: low ? 256 : 640,
              textureHeight: low ? 256 : 512,
              clipBias: 0.002,
            });
            reflection.rotation.x = -Math.PI / 2;
            reflection.position.set(X, y + 0.03, Z);
            scene.add(reflection);
            pools.push(reflection);
            for (const i of [-1, 1]) {
              box(
                plaster,
                X + i * (U / 2 + 0.12),
                y + 0.05,
                Z,
                0.24,
                0.1,
                V + 0.48,
              );
              box(plaster, X, y + 0.05, Z + i * (V / 2 + 0.12), U, 0.1, 0.24);
            }
            break;
          case "shower":
            box(brass, X - U / 2, y + 2.3, Z, 0.046, 0.046, V);
            box(brass, X - U / 2, y + 1.15, Z + V / 2, 0.046, 2.3, 0.046);
            box(
              timber,
              X,
              y + 0.29,
              Z + V / 2 - 0.21,
              U - 0.14,
              0.11,
              0.36,
              0.018,
            );
            towels(X, y + 0.35, Z + V / 2 - 0.21);
            B(paving, 0.035, 0.07);
            box(glass, X - U / 2, y + 1.14, Z, 0.04, 2.28, V);
            drum(brass, X, y + 2.3, Z, 0.21, 0.04);
            drum(brass, X, y + 2.82, Z, 0.024, 1.04);
            break;
          case "wc":
            oval(milk, X, y + 0.36, Z, 0.28, 0.23, 0.4);
            box(milk, X, y + 0.57, Z - 0.25, 0.56, 0.89, 0.24, 0.05);
            break;
          case "basin":
            B(timber, 0.69, 0.31);
            drum(milk, X, y + 0.94, Z, 0.255, 0.21);
            const flip = use === "wc" ? -1 : 1;
            oval(bulb, X, y + 1.86, Z - 0.36 * flip, 0.51, 0.51, 0.05);
            oval(mirror, X, y + 1.86, Z - 0.33 * flip, 0.48, 0.48, 0.056);
            tap(X, y + 0.85, Z - 0.27);
            for (const i of [0, 1])
              drum(
                i ? charcoal : brass,
                X + 0.38,
                y + 0.95,
                Z + i * 0.15,
                0.051,
                0.21,
              );
            break;
          case "stove":
          case "heater":
            B(black, 0.55, 1.08, 0.09);
            box(bulb, X, y + 0.47, Z + V / 2, 0.57, 0.24, 0.014);
            drum(black, X, y + 2.23, Z, 0.11, 2.34);
            break;
          case "bowl":
            drum(skin, X, y + 0.32, Z, 0.63, 0.64, 0.32);
            drum(water, X, y + 0.65, Z, 0.58, 0.028);
            break;
          case "sculpture":
            B(plaster, 0.35, 0.69);
            add(
              new T.TorusKnotGeometry(0.59, 0.14, 88, 12, 2, X > x ? 5 : 3),
              brass,
              X,
              y + 1.66,
              Z,
              0.65,
            );
            break;
          case "shelf":
            box(walnut, X, y + 1.52, Z - 0.2, U, 3, 0.08);
            for (let k = 0; k < 7; k++) {
              B(timber, 0.23 + k * 0.42, 0.055);
              for (let j = -U / 2 + 0.1; j < U / 2 - 0.12; j += 0.12)
                if (rnd() > 0.24)
                  box(
                    [cloth, linen, rug, walnut][Math.floor(rnd() * 4)],
                    X + j,
                    y + 0.41 + k * 0.42,
                    Z,
                    0.11,
                    0.3,
                    0.27,
                  );
            }
            break;
          case "print":
            for (const k of [-1, 0, 1]) {
              const tx = X + k * U * 0.33;
              box(black, tx, y + 1.8, Z - 0.21, 1.46, 2, 0.08);
              box(linen, tx, y + 1.8, Z - 0.16, 1.38, 1.92, 0.035);
              oval(
                k ? cloth : charcoal,
                tx,
                y + 2.1,
                Z - 0.13,
                0.51,
                0.51,
                0.02,
              );
              box(k ? charcoal : cloth, tx, y + 1.32, Z - 0.09, 1, 0.48, 0.04);
            }
        }
      }
    }

    for (const e of edges(level)) {
      const { x, z, side, length: l, kind, face } = e;
      const sign = "FR".includes(face) ? 1 : -1;
      function run(
        m: T.Material,
        t: number,
        h: number,
        width: number,
        height: number,
        depth: number,
        o = 0,
      ) {
        box(
          m,
          x + (side ? sign * o : t),
          y + h,
          z + (side ? t : sign * o),
          side ? depth : width,
          height,
          side ? width : depth,
        );
      }
      if (kind === "edge") {
        if (f) {
          run(glass, 0, 0.59, l, 1.18, 0.05);
          run(black, 0, 1.18, l, 0.04, 0.055);
        }
        continue;
      }
      if (kind === "wall") {
        run("FRL".includes(face) ? skin : plaster, 0, 1.7, l, 3.4, 0.18);
        if (l > 2) run(wood, 0, 0.075, l, 0.15, 0.202);
        const use = level.rooms[e.room][1];
        if (
          l > 2.65 &&
          ![
            "bath",
            "wc",
            "kitchen",
            "books",
            "prints",
            "stair",
            "sauna",
          ].includes(use)
        ) {
          const width = Math.min(2.9, l * 0.67);
          run(brass, 0, 1.86, width, 1.47, 0.05, -0.115);
          run(linen, 0, 1.86, width - 0.06, 1.41, 0.035, -0.144);
          for (let j = -3; j <= 3; j++)
            run(
              j % 2 ? cloth : timber,
              j * width * 0.119,
              1.82 + 0.17 * Math.cos(j),
              width * 0.091,
              0.52 + 0.28 * Math.sin(j * 1.2),
              0.019,
              -0.17,
            );
          run(black, 0, 2.72, width * 0.61, 0.053, 0.17, -0.16);
          run(bulb, 0, 2.69, width * 0.56, 0.018, 0.085, -0.19);
        }
      } else if (kind === "window") {
        run(glass, 0, 1.68, l, 3.36, 0.034);
        run(skin, 0, 3.22, l, 0.37, 0.27);
        run(black, 0, 0.06, l, 0.12, 0.13);
        const n = Math.ceil(l / 1.65);
        for (let j = 0; j <= n; j++)
          run(black, l * (j / n - 0.5), 1.61, 0.058, 3.2, 0.12);
        for (const j of [-1, 1])
          run(skin, j * (l / 2 - 0.09), 1.7, 0.18, 3.4, 0.32);
        if (form === "screen" && f) {
          for (let j = 0; j < 13; j++)
            run(skin, 0, 0.13 + 0.25 * j, l, 0.086, 0.18, 0.22);
          for (let j = 0; j < Math.floor(l / 0.31); j++)
            run(skin, -l / 2 + 0.14 + j * 0.31, 1.66, 0.106, 3.32, 0.18, 0.22);
        }
        if (form === "eave" || form === "gable" || form === "vault") {
          for (let j = 0; j < l * 0.31; j += 0.165)
            run(timber, -l / 2 + j + 0.12, 1.68, 0.068, 3.36, 0.23, 0.21);
        }
        if (form === "arch" && l > 1) {
          const count = Math.ceil(l / 3.6),
            span = l / count;
          for (let j = 0; j < count; j++) {
            const a = new T.Shape(),
              r = span / 2 - 0.14;
            a.moveTo(0, 0);
            a.lineTo(0, 3.6);
            a.lineTo(span, 3.6);
            a.lineTo(span, 0);
            a.lineTo(span - 0.14, 0);
            a.lineTo(span - 0.14, 1.51);
            a.absarc(span / 2, 1.51, r, 0, Math.PI, false);
            a.lineTo(0.14, 0);
            a.closePath();
            const t = -l / 2 + j * span;
            add(
              new T.ExtrudeGeometry(a, { depth: 0.32, bevelEnabled: false }),
              skin,
              x + (side ? sign * 0.25 - 0.16 : t),
              y,
              z + (side ? t : 0.25 * sign - 0.16),
              side ? -Math.PI / 2 : 0,
            );
          }
        }
      } else {
        run(plaster, 0, 3, l, 0.8, 0.18);
        run(brass, 0, 2.596, l, 0.042, 0.215);
        run(bulb, 0, 2.57, l - 0.18, 0.012, 0.075);
        run(brass, 0, 0.012, l, 0.022, 0.067);
        for (const j of [-1, 1])
          run(timber, j * (l / 2 - 0.032), 1.32, 0.064, 2.64, 0.2);
        if (kind === "door")
          run(timber, -l / 2 + 0.087, 1.29, 0.078, 2.58, 0.25);
      }
    }
  });
  if (form === "earth") {
    const face = new T.Shape();
    face.moveTo(0, 0);
    face.lineTo(7, 0);
    face.lineTo(7, 3.94);
    face.lineTo(0, 3.94);
    face.closePath();
    const moon = new T.Path();
    moon.absarc(3.5, 1.84, 1.84, 0, Math.PI * 2, true);
    face.holes.push(moon);
    add(
      new T.ExtrudeGeometry(face, { depth: 0.23, bevelEnabled: false }),
      skin,
      5,
      0,
      11.9,
    );
    add(new T.TorusGeometry(1.84, 0.044, 8, 64), brass, 8.5, 1.84, 12.14);
  }
  if (form === "pavilion") {
    for (let i = 0; i < 8; i++) {
      box(floor, 2, 0.035, 6.5 + i, 2.4, 0.07, 0.91);
      plant(0.48, 0, 6.4 + i, 1.5 + (i % 3) * 0.35);
    }
    for (let j = 0; j < 34; j++)
      box(timber, 0.12 + j * 0.44, 3.12, 6.82, 0.081, 0.19, 1.92);
    box(timber, 7.5, 3, 7.58, 15, 0.16, 0.17);
  }
  const dry = form === "vault" || form === "arch",
    lawn = material(
      dry ? "#cbb59a" : form === "saw" ? "#737471" : "#62683c",
      dry ? terrazzo : cement,
    );
  box(lawn, W / 2, -0.4, D / 2, 88, 0.25, 73);
  const entry = p.levels[0].rooms[p.levels[0].entrance ?? 0],
    gate =
      form === "arch"
        ? 0.64
        : form === "screen"
          ? 6.75
          : form === "eave"
            ? 8
            : entry[2] + entry[4] / 2,
    front = form === "arch" ? 13 : form === "screen" ? 12 : entry[3] + entry[5];
  for (let i = 0; i < 10; i++) {
    const z = front + 0.56 + i * 1.13;
    box(paving, gate, -0.13 - i * 0.012, z, 2.45, 0.16, 1.02);
    box(bulb, gate, -0.09 - i * 0.012, z + 0.515, 2.3, 0.025, 0.014);
  }
  // Layered garden with wind-shaped grass and tree canopies
  const leaves: number[] = [],
    colors: number[] = [];
  function blade(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    k: number,
    c: T.Color,
  ) {
    const a = rnd() * 6.28,
      dx = Math.sin(a),
      dz = Math.cos(a);
    leaves.push(
      x + dz * w,
      y,
      z - dx * w,
      x - dz * w,
      y,
      z + dx * w,
      x + dx * k,
      y + h,
      z + dz * k,
    );
    for (let j = 0; j < 3; j++) {
      const f = j === 2 ? 1 : 0.35;
      colors.push(c.r * f, c.g * f, c.b * f);
    }
  }

  for (const sign of [-1, 1]) {
    const dx = sign < 0 ? -1.82 : W + 1.82;
    box(skin, dx, 0.14, D * 0.41, 0.36, 0.9, D + 5);
    for (let k = 0; k < 14; k++) {
      const zz = k * 1.1 - 1;
      plant(dx + sign * 0.6, -0.32, zz, (dry ? 1 : 1.6) + rnd() * 1.8);
    }
  }
  for (let j = 0; j < 20; j++) {
    const a = rnd() * W,
      zz = D + 0.63 + rnd() * 1.36;
    if (Math.abs(a - gate) > 2) {
      const h = rnd() * 0.45;
      oval(dry ? paving : green, a, -0.28, zz, 0.41 + h, 0.22 + h, 0.56);
    }
  }
  for (let i = 0; i < (dry ? 540 : 2300); i++) {
    const x = rnd() * (W + 20) - 10,
      z = rnd() * (D + 18) - 7;
    if (
      (x > -0.45 && x < W + 0.45 && z < D + 0.5 && z > -0.42) ||
      Math.abs(x - gate) < 1.42
    )
      continue;
    for (let j = 0; j < 18; j++)
      blade(
        x + rnd() * 0.27,
        -0.28,
        z + rnd() * 0.27,
        0.036,
        rnd() * 0.49 + 0.08,
        rnd() * 0.48,
        new T.Color(dry ? "#ae965e" : j % 3 ? "#55612a" : "#a4a657"),
      );
  }
  for (const [x, z, h] of [
    [-3, D - 1, 7],
    [W + 3, 5, 8],
    [W + 1, -4, 7],
    [-5, 1, 10],
    [4, -5, 7],
    [W * 0.7, -6, 9],
    [-6, 8, 7],
    [W + 6, D, 9],
  ]) {
    drum(walnut, x, h * 0.34, z, 0.12, h * 0.8, 0.4);
    for (let j = 0; j < 32; j++) {
      const a = rnd() * 6.28,
        l = rnd() * (form === "gable" ? 2.4 : 4.5),
        xx = x + Math.cos(a) * l,
        zz = z - Math.sin(a) * l,
        yy = h * 0.62 + rnd() * 3.65;
      const dy = yy - h * 0.42;
      add(
        new T.CylinderGeometry(0.04, 0.145, Math.hypot(l, dy), 6),
        walnut,
        (xx + x) / 2,
        (yy + h * 0.42) / 2,
        (zz + z) / 2,
        a,
        0,
        -Math.atan2(l, dy),
      );
      for (let i = 0; i < 118; i++)
        blade(
          xx + (rnd() - 0.5) * 3,
          yy + rnd() * 1.29,
          zz + (rnd() - 0.5) * 3,
          0.17,
          0.17,
          0.38,
          new T.Color(i % 3 ? "#55672a" : "#97a553"),
        );
    }
  }
  const foliage = new T.BufferGeometry();
  foliage.setAttribute("position", new T.Float32BufferAttribute(leaves, 3));
  foliage.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  foliage.computeVertexNormals();
  const garden = new T.Mesh(
    foliage,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  garden.castShadow = garden.receiveShadow = true;
  scene.add(garden);
  for (const [m, geos] of stock) {
    const mesh = new T.Mesh(mergeGeometries(geos), m);
    mesh.castShadow = !m.transparent && m !== bulb;
    mesh.receiveShadow = !m.transparent;
    scene.add(mesh);
    geos.forEach((g) => g.dispose());
  }
  stock.clear();
  let prev = -1;
  function draw(
    t: number,
    turn = 0,
    pin?: HTMLSpanElement | null,
    moving = false,
  ) {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = width / height;
    const quality = Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(
        (moving ? (low ? 360000 : 820000) : low ? 780000 : 1650000) /
          (width * height),
      ),
    );
    if (
      quality !== renderer.getPixelRatio() ||
      prev !== ratio ||
      canvas.width !== Math.floor(width * renderer.getPixelRatio())
    ) {
      renderer.setPixelRatio(quality);
      renderer.setSize(width, height, false);
      prev = ratio;
    }
    camera.aspect = ratio;
    const pose = path.pose(t);
    const s = shots[pose.room];
    const a = pose.approach * pose.approach * (3 - 2 * pose.approach);
    camera.fov = 70 + Math.max(0, 1.4 - ratio) * 18 - a * 22;
    camera.position.set(pose.x, pose.y, pose.z);
    camera.rotation.set(pose.pitch, -pose.yaw + turn, 0, "YXZ");
    for (const pool of pools) pool.visible = pose.level === 0;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (pin) {
      pin.hidden = true;
      if (s.level >= 0) {
        const labels: Record<string, [string, number]> = {
          sofa: ["Linen sofa", 0.82],
          tea: ["Stone table", 0.5],
          stove: ["Hearth", 1],
          bed: ["Woven coverlet", 0.84],
          counter: ["Cabinetry", 1.9],
          island: ["Stone island", 1],
          dining: ["Dining table", 0.83],
          work: ["Studio table", 0.88],
          console: ["Reception desk", 0.92],
          bench: ["Built-in bench", 0.54],
          couch: ["Treatment couch", 0.6],
          shelf: ["Book wall", 1.7],
          print: ["Print series", 1.8],
          sculpture: ["Bronze study", 1.65],
          bowl: ["Water bowl", 0.64],
          water: ["Pool", 0.08],
          basin: ["Washbasin", 1],
          shower: ["Rain shower", 2.3],
          heater: ["Heater", 0.87],
          lounger: ["Sun bed", 0.54],
          plant: ["Planting", 1.14],
          tree: ["Courtyard tree", 1.6],
          flight: ["Teak stair", 2.45],
        };
        for (const q of fixtures(p.levels[s.level].rooms[s.index])) {
          const label = labels[q.type];
          if (!label) continue;
          const pt = new T.Vector3(q.x, H * s.level + label[1], q.z).project(
            camera,
          );
          if (
            pt.z < 0 ||
            pt.z > 1 ||
            pt.y < -0.23 ||
            pt.y > 0.55 ||
            Math.abs(pt.x) > 0.73
          )
            continue;
          pin.hidden = false;
          pin.textContent = label[0];
          pin.style.left = (1 + pt.x) * 50 + "%";
          pin.style.top = (1 - pt.y) * 50 + "%";
          break;
        }
      }
    }
  }
  return {
    draw,
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      pools.forEach((q) => q.dispose());
      light.shadow.dispose();
      textures.forEach((t) => t.dispose());
      mask.dispose();
      renderer.dispose();
    },
  };
}
