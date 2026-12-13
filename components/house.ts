import {
  guide,
  frameAt,
  chapterAt,
  type View,
  type Highlight,
} from "./tourGuide";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Reflector } from "three/addons/objects/Reflector.js";

// Each unit is a metre. The front door faces positive Z.
const route = [
  [14, 2.6, 23, -0.86, 0.065],
  [9, 2.1, 20, -0.62, 0.074],
  [2, 1.7, 17, -0.29, 0.08],
  [-3.5, 1.58, 13, 0.02, 0.06],
  [-3.5, 1.62, 9, 0, 0.02],
  [-3.5, 1.62, 6.8, 0.14, 0],
  [-3.5, 1.62, 4.4, 1.02, 0.04],
  [-2.3, 1.6, 3.1, 1.28, 0.015],
  [-0.6, 1.57, 0.2, 1.87, -0.055],
  [-0.3, 1.56, -1, 1.06, -0.07],
  [-0.3, 1.58, -2.35, 0.92, -0.09],

  [-0.15, 1.57, -3.77, 0.86, -0.13],
  [-1.88, 1.58, -4.72, -0.51, -0.04],
  [-3.71, 1.53, -5.19, -1.37, -0.13],
  [-4.45, 1.51, -5.41, -1.7, -0.11],
  [-3.71, 1.6, -3.17, -2.36, 0.02],
  [-3.31, 1.59, 0.65, -2.09, 0.12],
  [-4.37, 1.59, 2.88, -1.14, 0.2],
  [-6, 1.65, 2.43, 0, 0.38],
  [-6, 3.16, -0.4, 0, 0.42],
  [-6, 5.22, -3.3, 0.28, 0.24],
  [-6, 5.81, -5.72, 1.18, -0.03],
  [-3.94, 5.78, -5.08, 2.75, -0.08],
  [-3.89, 5.78, -2.55, 3.12, -0.12],
  [-3.91, 5.78, 0.34, 3.3, -0.12],
  [-3.96, 5.76, 2.34, 3.49, -0.18],
  [-3.71, 5.76, 0.51, 1.76, -0.03],
  [-1.74, 5.8, 0.31, 2.47, -0.04],
  [-1.65, 5.79, 1.96, 2.38, -0.12],
  [-0.92, 5.76, 2.93, 1.92, -0.18],
  [-1.64, 5.81, 1.61, 1.67, -0.04],
  [-1.19, 5.8, 0.22, 1.56, -0.03],
  [2.39, 5.79, 0.28, 1.8, -0.04],
  [4.03, 5.79, 1.03, 2.81, -0.12],
  [4.26, 5.8, 2.99, 1.8, -0.14],
  [4.61, 5.8, 3.57, 1.57, -0.14],
  [4.04, 5.81, 1.56, 0.21, -0.04],
  [3.99, 5.79, 0.19, -1.38, -0.07],
  [-1.91, 5.79, 0.24, -1.61, -0.06],
  [-3.9, 5.81, -0.32, -0.18, -0.03],
  [-3.95, 5.81, -4.84, 0.69, -0.08],
  [-3.91, 5.81, -6.13, 1.78, -0.08],
  [-2.12, 5.76, -5.78, 3.01, -0.21],
  [-1.91, 5.76, -4.86, 3.04, -0.22],
  [-1.31, 5.81, -6.11, 2.18, -0.14],
  [0.82, 5.76, -6.83, 2.79, -0.16],
  [3.25, 5.79, -6.04, 1.96, -0.09],
  [5.37, 5.8, -5.87, 2.43, -0.22],
  [6.72, 5.73, -5.56, 3.17, -0.26],
  [6.98, 5.8, -4.91, 4.19, -0.16],
  [5.13, 5.8, -5.91, 4.71, -0.09],
  [2.49, 5.8, -6.5, 5.48, -0.05],
  [1, 5.8, -8.12, 6.27, -0.05],
  [1.5, 5.83, -9.86, 7.14, -0.09],
  [2.48, 5.81, -11.2, 7.8, -0.13],
  [3.72, 5.78, -12.71, 7.43, -0.11],
  [5.31, 5.78, -12.93, 8.37, -0.05],
  [6.3, 5.83, -12.84, 8.47, -0.035],
  [4.32, 5.87, -13.1, 7.19, -0.22],
  [2.7, 5.82, -12.89, 7.22, -0.17],
  [0.13, 5.82, -12.15, 5.21, -0.08],
  [-2.6, 5.87, -11.51, 4.36, -0.08],
  [-4.71, 5.78, -12.3, 3.76, -0.24],
  [-5.72, 5.85, -11.79, 5.14, -0.07],
  [-5.89, 5.8, -12.15, 6.36, -0.19],
  [-4.31, 5.8, -12.1, 7.03, -0.11],
  [-1.95, 5.84, -12.45, 6.79, -0.11],
  [0.07, 5.84, -11.25, 6.23, -0.25],
  [0.36, 6.36, -10.65, 6.15, -0.24],
];
const curve = (cols: number[]) =>
  new T.CatmullRomCurve3(
    route.map(
      (r) =>
        new T.Vector3(r[cols[0]], r[cols[1]], cols.length > 2 ? r[cols[2]] : 0),
    ),
    false,
    "catmullrom",
    0.44,
  );
const path = curve([0, 1, 2]),
  angles = curve([3, 4]);
export async function build(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  initialWidth: number,
) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.035, 140);
  const load = async (n: string) => {
    const url =
      (initialWidth <= 700 ? "/tour/mobile/" : "/tour/") + n + ".webp";
    if (typeof document !== "undefined")
      return new T.TextureLoader().loadAsync(url);
    const response = await fetch(url);
    const image = await createImageBitmap(await response.blob(), {
      imageOrientation: "flipY",
    });
    const texture = new T.Texture(image);
    texture.needsUpdate = true;
    return texture;
  };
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
      "brown_leather",
      "stone_tiles_03",
    ].map(load),
  );
  const [
    sky,
    cement,
    grain,
    wall,
    vein,
    fabric,
    weave,
    oak,
    terrazzo,
    hide,
    cobble,
  ] = textures;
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
  scene.backgroundRotation.y = scene.environmentRotation.y = 2.31;
  scene.backgroundIntensity = 0.66;
  scene.environmentIntensity = 0.5;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  const low = navigator.hardwareConcurrency <= 4 || initialWidth < 700;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const light = new T.DirectionalLight(0xffd3a3, 3.3);
  light.position.set(12, 13, -21);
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
  scene.add(light, new T.HemisphereLight(0xffedd6, 0x8a6b51, 0.67));
  for (const [x, y, z, power] of [
    [-3.5, 3.4, 6.7, 13],
    [3, 3.8, 2, 37],
    [2, 3, -4, 25],
    [-6, 6, -3, 36],
    [0.3, 7.2, 3.2, 23],
    [6.1, 7.36, 3.6, 26],
    [-4.2, 7.24, 3.4, 15],
    [6, 7, -11, 21],
    [2, 7, -3.42, 33],
    [5, 6.4, 5, 18],
    [-6.1, 2.96, -5.41, 23],
    [-2.8, 7.11, -3.8, 13],
    [7, 7, -3.3, 21],
  ]) {
    const lamp = new T.PointLight(0xffd4a3, power, 7, 1.7);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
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
  glass.opacity = 0.21;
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
  const partitions: T.Box3[] = [];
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
    if (h > 2.2 && Math.max(w, d) > 1.2 && !ry && !rx && !rz && !m.transparent)
      partitions.push(
        new T.Box3().setFromCenterAndSize(
          new T.Vector3(x, y, z),
          new T.Vector3(w, h, d),
        ),
      );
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
  const glow = new T.MeshBasicMaterial({
    map: mask,
    color: 0xff9b3c,
    transparent: true,
    opacity: 0.58,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  function shadow(x: number, y: number, z: number, w: number, d: number) {
    add(new T.PlaneGeometry(w, d), shade, x, y + 0.008, z, 0, -Math.PI / 2);
  }
  function wash(x: number, y: number, z: number, w: number, h: number, ry = 0) {
    add(new T.PlaneGeometry(w, h), glow, x, y, z, ry);
  }
  // Garden, entry court, shell and recessed glazing
  box(material("#9f926f", cobble), -7, -0.39, 11, 4, 0.08, 9);
  box(earth, 0, -0.56, 6, 66, 0.4, 43);
  box(stone, 0, -0.23, -1, 19, 0.44, 16);
  box(floor, 0, -0.05, -1, 18, 0.1, 14);
  for (let i = 0; i < 9; i++) {
    box(stone, -3.5, -0.15 - i * 0.025, 7.15 + i * 1.32, 3, 0.27, 1.22);
    box(bulb, -3.5, -0.064 - i * 0.025, 7.77 + i * 1.32, 2.7, 0.02, 0.015);
  }
  box(stone, 0, 4.06, 4.55, 20, 0.36, 6);
  box(wood, 0, 3.855, 4.55, 19.65, 0.055, 5.7);
  box(stone, 0, 4.06, -6.4, 18, 0.36, 5.2);
  box(stone, -8.15, 4.06, -0.98, 1.7, 0.36, 5.84);
  box(stone, -2.95, 4.06, -0.98, 3.3, 0.36, 5.84);
  box(stone, 3.85, 4.06, -2.5, 10.3, 0.36, 2.95);
  box(stone, 0, 8.32, -0.65, 20.4, 0.42, 16.8);
  box(wood, 0, 8.075, -0.65, 20, 0.09, 16.45);
  box(cream, -0.6, 2, -8.1, 16.8, 4, 0.2);
  box(glass, 8.4, 1.9, -8.1, 1.2, 3.8, 0.05);
  box(black, 8.4, 3.46, -8.1, 1.2, 0.87, 0.09);
  box(cream, -7.58, 6.1, -8.1, 2.84, 4, 0.2);
  box(cream, 6, 6.1, -8.1, 6, 4, 0.2);
  box(cream, -8.9, 4, -0.21, 0.22, 8, 10.1);
  windows(-8.9, 1.93, -6.6, 2.81, true);
  windows(-8.9, 6.16, -6.6, 2.81, true);
  windows(-8.9, 1.93, 5.4, 1.18, true);
  windows(-8.9, 6.16, 5.4, 1.18, true);
  box(wood, -7, 1.95, 5.9, 4, 3.9, 0.28);
  windows(-7, 6.16, 5.9, 3.93);
  box(stone, -0.8, 1.95, 5.9, 2.4, 3.9, 0.28);

  box(black, -3.5, 3.67, 5.97, 3, 0.43, 0.25);
  const doors = [-1, 1].map((sign) => {
    const panel = new T.Group();
    for (const [mat, x, y, z, w, h, d] of [
      [wood, 0, 1.77, 0, 1.51, 3.54, 0.12],
      [brass, -sign * 0.58, 1.6, 0.105, 0.04, 1.26, 0.06],
    ] as const) {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      panel.add(mesh);
    }
    panel.position.z = 5.6;
    scene.add(panel);
    return panel;
  });
  function windows(
    x: number,
    y: number,
    z: number,
    width: number,
    side = false,
  ) {
    const n = Math.ceil(width / 2.2);
    box(glass, x, y, z, side ? 0.025 : width, 3.85, side ? width : 0.025);
    for (let i = 0; i <= n; i++) {
      const off = width * (i / n - 0.5);
      box(
        black,
        x + (side ? 0 : off),
        y,
        z + (side ? off : 0),
        side ? 0.14 : 0.055,
        3.85,
        side ? 0.055 : 0.14,
      );
    }
  }
  windows(4.7, 1.93, 5.89, 8.6);
  windows(1.98, 6.16, 5.89, 14);
  for (const y of [1.93, 6.16]) windows(8.84, y, -1, 14, true);
  for (let i = 0; i < 31; i++)
    box(wood, 9.12, 6.16, 5.94 - i * 0.45, 0.72, 3.86, 0.105, 0, -0.32);
  for (let i = 0; i < 21; i++)
    box(walnut, -8.92 + i * 0.19, 4, 6.1, 0.085, 8, 0.24);
  for (let i = 0; i < 44; i++)
    if (!((i >= 18 && i <= 20) || (i >= 36 && i <= 38)))
      box(wood, -8.8 + i * 0.41, 6.14, 6.14, 0.06, 3.87, 0.1);
  for (let i = 0; i < 7; i++) {
    const x = -8 + i * 2.7;
    drum(bulb, x, 3.823, 6.68, 0.065, 0.02);
    drum(bulb, x, 8.017, 6.68, 0.065, 0.02);
    if (x < 0) wash(x, 3.15, 6.26, 2.4, 3.4);
  }
  box(bulb, 0, 3.84, 7.23, 19.3, 0.027, 0.04);
  box(bulb, 0, 8, 7.29, 19.45, 0.025, 0.04);
  // Upper room opens to a roof deck through a wide portal.
  box(cream, 1, 7.87, -8.1, 4, 0.55, 0.2);
  box(wood, 3.75, 6.14, -1.1, 10.3, 3.8, 0.25);
  box(wood, -1.99, 6.14, -1.1, 2.33, 3.8, 0.25);

  function plant(x: number, y: number, z: number, h: number) {
    shadow(x, y, z, h * 0.89, h * 0.72);
    drum(charcoal, x, y + h * 0.155, z, h * 0.118, h * 0.31, h * 0.087);
    for (let i = 0; i < 27; i++) {
      const r = rnd() * 6.28,
        a = rnd() * 1.15,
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
  // Living room, low sectional, fireplace and suspended lighting
  box(rug, 3.65, 0.016, 2.31, 6, 0.025, 4.45);
  shadow(3.75, 0.04, 3.8, 7, 2);
  for (let i = 0; i < 4; i++) {
    const x = 1.52 + i * 1.28;
    box(linen, x, 0.34, 3.9, 1.27, 0.51, 1.34, 0.115);
    box(linen, x, 0.77, 4.35, 1.26, 0.89, 0.36, 0.14, 0, 0.13);
    if (i !== 2)
      box(
        i === 1 ? walnut : rug,
        x + 0.17,
        0.84,
        4,
        0.69,
        0.66,
        0.27,
        0.12,
        0.16,
        0.23,
        0.15,
      );
  }
  box(linen, 5.9, 0.41, 2.55, 1.32, 0.58, 2.45, 0.12);
  box(linen, 6.35, 0.79, 2.47, 0.36, 0.83, 2.42, 0.12);
  shadow(3, 0.04, 2, 4, 2.7);
  drum(walnut, 3, 0.25, 2, 0.86, 0.43);
  drum(floor, 3, 0.49, 2, 1.13, 0.095);
  vase(3.23, 0.54, 2, 0.19);

  plant(7.69, 0, 4.76, 2.7);
  for (let i = 0; i < 11; i++)
    pendant(
      3.5 + Math.sin(i * 2.39) * 1.11,
      2.72 + i * 0.079,
      2.2 + Math.cos(i * 2.39),
      3.83,
      0.15 + (i % 3) * 0.046,
    );
  box(stone, 7.45, 1.93, -0.61, 2.77, 3.86, 0.41);
  box(black, 7.45, 0.86, -0.37, 2.34, 0.81, 0.11);
  box(bulb, 7.45, 0.52, -0.3, 2.1, 0.06, 0.02);
  wash(7.45, 0.79, -0.25, 2.76, 1.15);
  // Kitchen and dining
  for (let i = 0; i < 8; i++) {
    const x = -0.2 + i * 0.76;
    box(walnut, x, 1.93, -7.5, 0.747, 3.84, 0.86);
    if (i > 1 && i < 10) {
      box(floor, x, 1.51, -7.04, 0.76, 1.05, 0.06);
      box(wood, x, 2.92, -6.93, 0.75, 1.8, 0.44);
      box(bulb, x, 2, -6.83, 0.76, 0.025, 0.035);
    }
  }
  box(floor, 3.34, 0.98, -6.87, 4.88, 0.11, 0.94);
  box(walnut, 3, 0.45, -5.93, 4, 0.9, 0.97);
  box(floor, 3, 0.98, -5.93, 4.13, 0.16, 1.1);
  vase(4.53, 1.06, -5.9, 0.16);
  shadow(3, 0, -3.28, 5, 3.25);
  box(wood, 3, 0.79, -3.28, 3.5, 0.12, 1.25, 0.045);
  for (const x of [1.9, 4.1]) drum(walnut, x, 0.39, -3.28, 0.24, 0.78, 0.4);
  for (let i = 0; i < 3; i++) {
    const x = 1.85 + i * 1.15;
    pendant(x, 2.33, -3.28, 3.9, 0.18);
    for (const sign of [-1, 1]) {
      const z = -3.28 + sign * 0.89;
      box(rug, x, 0.48, z, 0.7, 0.16, 0.65, 0.07);
      box(wood, x, 0.83, z + sign * 0.29, 0.72, 0.67, 0.12, 0.05);
      for (const dx of [-0.25, 0.25])
        for (const dz of [-0.22, 0.22])
          box(black, x + dx, 0.22, z + dz, 0.038, 0.44, 0.038);
      drum(linen, x, 0.874, -3.28 + sign * 0.35, 0.19, 0.04);
    }
  }
  vase(3, 0.86, -3.28, 0.125);
  // A recessed gallery on the turn towards the stairs
  box(wood, -4.59, 1.93, -7.88, 7.95, 3.86, 0.18);
  box(walnut, -4.2, 0.77, -7.33, 5, 0.34, 0.9);
  box(bulb, -4.2, 0.58, -7.26, 4.7, 0.035, 0.19);
  box(black, -4.2, 2.23, -7.73, 3.37, 1.93, 0.11);
  box(linen, -4.2, 2.23, -7.66, 3.26, 1.81, 0.04);
  oval(walnut, -4.68, 2.23, -7.624, 0.72, 0.72, 0.012);
  box(rug, -3.65, 2.23, -7.597, 0.91, 1.81, 0.02);
  oval(charcoal, -3.62, 2.38, -7.57, 0.44, 0.59, 0.02);
  vase(-5.88, 0.95, -7.28, 0.24);
  plant(-2, 0, -6.87, 2.2);

  for (let i = 0; i < 6; i++)
    box(wood, -8.92 + i * 0.35, 6.17, -7.93, 0.15, 3.86, 0.16);
  box(wood, -2.1, 6.15, -7.91, 2.18, 3.83, 0.13);
  box(bulb, -2.1, 7.96, -7.8, 2.18, 0.045, 0.03);
  // Staircase
  for (let i = 0; i < 22; i++) {
    const y = ((i + 1) * 4.24) / 22,
      z = 1.52 - i * 0.263;
    box(wood, -6, y - 0.085, z, 2.41, 0.17, 0.28);
    box(bulb, -6, y - 0.127, z + 0.142, 2.24, 0.015, 0.012);
    box(black, -4.82, y + 0.5, z, 0.026, 1, 0.026);
  }
  box(walnut, -4.82, 3.22, -1.2, 0.075, 0.082, 7.16, 0, 0.632);
  for (let i = 0; i < 28; i++)
    box(walnut, -7.39, 4, -3.81 + i * 0.21, 0.16, 8, 0.09);
  for (let i = 0; i < 5; i++)
    pendant(
      -5.57 + Math.sin(i * 2) * 0.41,
      5.6 + i * 0.4,
      -2.9 + i * 0.71,
      8,
      0.13,
    );
  plant(-7.68, 4.25, -6.52, 2.5);
  // Bedroom
  box(material("#dccbbb", oak), 2.01, 4.246, -4.6, 5.84, 0.023, 6.93);
  box(linen, 2, 4.267, -3.33, 6, 0.04, 3.97);
  box(linen, 2, 5.08, -1.52, 5.7, 1.65, 0.3, 0.09);
  shadow(2, 4.3, -3.24, 5, 4.5);
  box(walnut, 2, 4.52, -3.19, 3.58, 0.44, 3.23, 0.075);
  box(linen, 2, 4.83, -3.17, 3.53, 0.48, 3.17, 0.16);

  for (const sign of [-1, 1]) {
    const x = 2 + sign * 2.39;
    drum(walnut, x, 4.63, -2.24, 0.41, 0.74);
    pendant(x, 5.61, -2.24, 8, 0.18);
    box(linen, 2 + sign * 0.78, 5.25, -2.13, 1.42, 0.45, 0.82, 0.18, 0, -0.24);
    box(cream, 2 + sign * 0.54, 5.3, -2.52, 0.87, 0.38, 0.59, 0.15);
  }
  box(bulb, 2, 5.92, -1.41, 5.64, 0.042, 0.05);
  wash(2, 6.2, -1.37, 6.2, 2.1, Math.PI);

  // Bespoke joinery, fixtures and textiles
  function bookStack(x: number, y: number, z: number) {
    for (let i = 0; i < 3; i++) {
      const a = i * 0.113;
      box(
        [leather, cream, charcoal][i],
        x,
        y + i * 0.043,
        z,
        0.305,
        0.04,
        0.229,
        0.005,
        a,
      );
      box(linen, x + 0.007, y + i * 0.043, z, 0.3, 0.03, 0.232, 0, a);
    }
  }
  function archTap(x: number, y: number, z: number, height: number) {
    drum(brass, x, y + height / 2, z, 0.028, height);
    add(
      new T.TorusGeometry(0.106, 0.024, 8, 28, Math.PI),
      brass,
      x,
      y + height,
      z + 0.106,
      Math.PI / 2,
    );
    drum(brass, x, y + height - 0.058, z + 0.212, 0.024, 0.116);
    drum(brass, x + 0.125, y + 0.069, z, 0.037, 0.138);
    box(brass, x + 0.125, y + 0.151, z + 0.04, 0.018, 0.025, 0.132);
  }
  const slat = material("#936d50", oak, 0.47);
  const tile = material("#f4e5d9", terrazzo, 0.45);
  const leather = material("#f1d8cb", hide, 0.54);
  const porcelain = material("#fffaf2", null, 0.22);
  const forest = material("#435849", fabric);
  const clay = material("#c77349", fabric);
  const paper = material("#b29f80");
  const steel = material("#adaaa6", null, 0.24, 0.78);
  const textile = material("#e2d4bf", weave);
  for (const [mat, strength] of [
    [floor, 0.006],
    [linen, 0.018],
    [rug, 0.02],
    [wood, 0.008],
    [stone, 0.024],
    [tile, 0.012],
    [slat, 0.009],
    [textile, 0.018],
    [leather, 0.012],
  ] as const) {
    mat.bumpMap = mat.map;
    mat.bumpScale = strength;
  }
  function downlight(x: number, y: number, z: number) {
    drum(black, x, y, z, 0.095, 0.025);
    drum(bulb, x, y - 0.016, z, 0.064, 0.012);
  }
  for (const x of [-3.1, 1.3, 4.4, 7.6])
    for (const z of [-6.28, -4.45]) downlight(x, 3.867, z);
  for (const x of [-5, -2, 1, 4, 7])
    for (const z of [-6.9, -2.55, 3.62]) downlight(x, 8.012, z);
  for (const x of [-3, -1, 1, 3, 5, 7]) {
    box(walnut, x, 3.84, 3.58, 0.033, 0.045, 3.99);
    downlight(x, 3.809, 3.54);
  }
  for (const z of [-7.65, -1.53, 4.96]) {
    for (let i = 0; i < 12; i++) {
      const fold = new T.CylinderGeometry(
        0.085,
        0.119,
        3.78,
        10,
        1,
        true,
        0,
        Math.PI,
      );
      add(fold, linen, 8.52, 1.96, z + i * 0.089, Math.PI * 0.54);
    }
  }
  for (const z of [3.28, 4.55]) shadow(3.63, 0.045, z, 6, 1.24);
  for (const x of [1.52, 2.8, 4.08, 5.36]) {
    box(linen, x, 0.62, 3.69, 1.25, 0.215, 1.09, 0.093);
    box(rug, x, 0.533, 3.69, 1.231, 0.02, 1.088, 0.008);
  }
  box(forest, 5.36, 0.99, 3.84, 0.66, 0.61, 0.24, 0.115, -0.25, 0.29, -0.18);
  bookStack(2.48, 0.56, 2.04);
  for (let i = 0; i < 56; i++)
    box(rug, 0.7 + i * 0.107, 0.041, 0.078, 0.038, 0.012, 0.1);
  for (const x of [1.85, 3, 4.15])
    for (const s of [-1, 1]) {
      const z = -3.28 + s * 0.35;
      drum(porcelain, x, 0.902, z, 0.135, 0.02);
      for (const dx of [-0.238, 0.238]) {
        box(steel, x + dx, 0.862, z, 0.018, 0.013, 0.238, 0.006);
        box(steel, x + dx, 0.87, z - 0.082 * s, 0.035, 0.012, 0.087, 0.005);
      }
      drum(glass, x + 0.225, 0.982, z - 0.21 * s, 0.051, 0.236, 0.035);
      shadow(x, 0, z + 0.54 * s, 1.4, 1.34);
    }
  for (const x of [1.01, 4.99]) box(floor, x, 0.47, -5.93, 0.11, 0.94, 1.1);
  box(black, 2.6, 1.065, -5.89, 0.93, 0.015, 0.47, 0.007);
  box(steel, 2.6, 1.073, -5.89, 0.85, 0.008, 0.413);
  archTap(2.6, 1.061, -6.16, 0.36);
  box(black, 4.89, 1.046, -6.76, 1.36, 0.026, 0.57);
  for (const x of [4.6, 5.15]) drum(steel, x, 1.066, -6.76, 0.195, 0.02);
  for (const y of [1.14, 1.87]) {
    box(black, 0.53, y, -7.042, 0.73, 0.675, 0.06);
    box(charcoal, 0.53, y - 0.05, -7, 0.604, 0.42, 0.03);
    box(steel, 0.53, y + 0.19, -6.94, 0.55, 0.033, 0.057);
  }
  for (const x of [1.14, 1.4, 1.66]) {
    drum(porcelain, x, 1.223, -6.69, 0.1, 0.363);
    drum(wood, x, 1.416, -6.69, 0.103, 0.032);
  }
  for (let i = 0; i < 4; i++)
    box(brass, 1.55 + i * 0.91, 0.83, -5.428, 0.36, 0.018, 0.034);
  shadow(3, 0.002, -5.72, 6.45, 2.16);
  // Library with recessed shelving and a leather writing desk
  box(slat, -5.23, 0.012, -5.94, 7.07, 0.025, 3.93);
  box(wood, -8.65, 1.94, -5.91, 0.22, 3.85, 4.05);
  box(wood, -6.77, 1.94, -3.98, 4.03, 3.86, 0.15);
  box(wood, -1.28, 1.94, -6.73, 0.13, 3.86, 2.41);
  box(textile, -6.17, 0.041, -5.86, 3.69, 0.021, 3.16);
  const bindings = [cream, paper, charcoal, forest, leather, clay, rug];
  for (let j = 0; j < 5; j++) {
    const z = -7.78 + j * 0.9;
    box(walnut, -8.36, 1.86, z, 0.49, 3.72, 0.05);
    if (j === 4) break;
    for (let i = 0; i < 6; i++) {
      const y = 0.45 + i * 0.533;
      box(wood, -8.36, y, z + 0.45, 0.49, 0.041, 0.89);
      box(bulb, -8.18, y - 0.029, z + 0.45, 0.011, 0.012, 0.83);
      if ((j + i) % 4 === 0) {
        drum(cream, -8.33, y + 0.149, z + 0.43, 0.094, 0.25, 0.152);
        continue;
      }
      for (let k = 0; k < 12; k++) {
        const h = 0.225 + rnd() * 0.174,
          zz = z + 0.069 + k * 0.066;
        box(
          bindings[Math.floor(rnd() * bindings.length)],
          -8.34,
          y + 0.022 + h / 2,
          zz,
          0.302,
          h,
          0.061,
        );
        box(brass, -8.186, y + 0.09, zz, 0.005, 0.012, 0.052);
      }
    }
  }
  shadow(-6.32, 0.057, -5.68, 3, 3.45);
  box(wood, -6.11, 0.788, -5.67, 0.96, 0.088, 2.4, 0.023);
  box(leather, -6.03, 0.838, -5.64, 0.56, 0.012, 1.03, 0.004);
  for (const z of [-6.68, -4.66])
    box(walnut, -6.11, 0.404, z, 0.77, 0.748, 0.13);
  box(leather, -7, 0.48, -5.73, 0.81, 0.2, 0.85, 0.09);
  box(leather, -7.34, 0.91, -5.73, 0.165, 0.93, 0.857, 0.077, 0, 0, 0.135);
  for (const z of [-6.1, -5.36])
    for (const x of [-7.28, -6.75]) box(black, x, 0.25, z, 0.046, 0.46, 0.046);
  bookStack(-6.13, 0.858, -4.85);
  box(cream, -6.04, 0.858, -5.62, 0.36, 0.02, 0.49, 0, 0.18);
  box(black, -5.9, 0.879, -5.6, 0.019, 0.021, 0.21, 0.007, 0.35);
  drum(brass, -6.28, 0.85, -6.31, 0.157, 0.037);
  drum(brass, -6.28, 1.09, -6.31, 0.019, 0.46);
  drum(forest, -6.28, 1.34, -6.31, 0.122, 0.21, 0.233);
  drum(bulb, -6.28, 1.224, -6.31, 0.207, 0.017);
  shadow(-6.28, 0.84, -6.31, 0.56, 0.56);
  plant(-7.53, 0.04, -4.46, 1.64);
  const previous = new Map(Array.from(stock, ([m, geos]) => [m, geos.length]));
  const before = partitions.length;
  // Dressing room, timber dividers, illuminated rail and upholstered bench
  box(slat, -3, 4.255, -3, 2.63, 0.024, 3.82);
  for (const x of [-4.34, -1.47]) {
    box(walnut, x, 6.12, -2.96, 0.131, 3.81, 3.7);
    box(bulb, x + (x < -3 ? 0.082 : -0.082), 7.73, -3, 0.022, 0.044, 3.19);
  }
  box(wood, -2.93, 6.23, -1.36, 2.79, 3.67, 0.15);
  for (const h of [4.44, 5.32, 6.96, 7.56])
    box(walnut, -2.93, h, -1.77, 2.72, 0.078, 0.73);
  box(bulb, -2.93, 6.91, -2.08, 2.67, 0.022, 0.033);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      box(walnut, -3.6 + j * 1.35, 4.62 + i * 0.27, -1.83, 1.329, 0.253, 0.63);
      box(brass, -3.6 + j * 1.35, 4.65 + i * 0.27, -2.156, 0.28, 0.026, 0.053);
    }
  box(brass, -2.93, 6.47, -1.77, 2.68, 0.036, 0.036);
  for (let j = 0; j < 14; j++) {
    const x = -4.02 + j * 0.165;
    box(brass, x, 6.38, -1.77, 0.017, 0.198, 0.02);
    for (const dir of [-1, 1])
      box(
        wood,
        x,
        6.288,
        -1.77 + 0.108 * dir,
        0.032,
        0.022,
        0.252,
        0,
        0,
        0.34 * dir,
      );
    const garment = new T.CylinderGeometry(1, 1, 1, 22, 14, true);
    const verts = garment.attributes.position;
    for (let k = 0; k < verts.count; k++) {
      const u = verts.getX(k),
        v = verts.getZ(k),
        s = 0.5 - verts.getY(k);
      const shoulder = 0.36 + 0.64 * T.MathUtils.smoothstep(s, 0, 0.16);
      const folds =
        Math.sin(v * 12 + j + s * 3) * 0.014 + Math.sin(v * 20 + s) * 0.006;
      verts.setXYZ(
        k,
        u * (0.048 + 0.016 * s + folds) * shoulder,
        -s * (0.71 + 0.13 * Math.abs(Math.cos(j * 1.54))) +
          0.014 * Math.sin(v * 5 + j),
        v * shoulder * (0.26 + 0.04 * s) + folds,
      );
    }
    garment.computeVertexNormals();
    const cloth = [linen, cream, forest, rug, charcoal, textile][
      Math.floor(j * 0.42)
    ];
    add(garment, cloth, x, 6.34, -1.77);
    for (const dir of [-1, 1])
      box(
        cloth,
        x,
        5.956,
        -1.77 + 0.247 * dir,
        0.095,
        0.53,
        0.117,
        0.046,
        0.035 * dir,
        -0.12 * dir,
      );
  }
  for (let i = 0; i < 3; i++)
    for (const x of [-3.7, -2.93, -2.16])
      box(
        i === 1 ? rug : linen,
        x,
        7.076 + i * 0.119,
        -1.79,
        0.55,
        0.118,
        0.44,
        0.048,
      );
  shadow(-2.93, 4.28, -3.41, 2.25, 1.8);
  drum(brass, -2.93, 4.38, -3.41, 0.48, 0.19);
  drum(forest, -2.93, 4.57, -3.41, 0.547, 0.325);
  oval(forest, -2.93, 4.722, -3.41, 0.545, 0.061, 0.545);

  for (const [m, geos] of stock)
    for (const g of geos.slice(previous.get(m) || 0))
      g.scale(0.78, 1, 1).translate(0.17, 0, 0);
  for (const part of partitions.slice(before)) {
    part.min.x = part.min.x * 0.78 + 0.17;
    part.max.x = part.max.x * 0.78 + 0.17;
  }

  // Ensuite
  box(tile, 7, 5.56, -7.16, 0.11, 2.62, 1.56);
  box(walnut, 5.67, 5.54, -6.41, 0.77, 2.52, 0.08);
  box(glass, 8.42, 5.54, -6.41, 0.76, 2.52, 0.05);
  oval(porcelain, 6.13, 4.64, -7.4, 0.277, 0.22, 0.42);
  box(porcelain, 6.13, 4.89, -7.75, 0.59, 0.84, 0.26, 0.04);
  drum(steel, 7.87, 6.74, -7.18, 0.21, 0.035);
  drum(steel, 7.87, 7.4, -7.18, 0.024, 1.32);
  box(tile, 6.89, 4.264, -4.56, 3.82, 0.039, 6.86);
  box(tile, 5.16, 6.15, -2.96, 0.24, 3.81, 3.72);
  box(tile, 5.16, 6.15, -7.4, 0.24, 3.81, 1.33);
  box(tile, 5.16, 7.63, -5.77, 0.24, 0.81, 2.02);
  box(tile, 6.9, 6.12, -1.32, 3.65, 3.79, 0.19);
  box(walnut, 5.72, 4.91, -3.04, 0.81, 0.427, 2.96);
  box(floor, 5.72, 5.15, -3.04, 0.88, 0.105, 3.02);
  box(bulb, 5.97, 4.68, -3.04, 0.04, 0.029, 2.83);
  shadow(5.69, 4.285, -3, 1.8, 4.3);
  const mirrors = new Reflector(
    mergeGeometries(
      [-0.69, 0.69].map((offset) =>
        new T.CircleGeometry(0.541, 64).translate(offset, 0, 0),
      ),
    ),
    {
      textureWidth: low ? 384 : 768,
      textureHeight: low ? 256 : 512,
      color: 0x888582,
      clipBias: 0.001,
    },
  );
  mirrors.rotation.y = Math.PI / 2;
  mirrors.position.set(5.407, 6.13, -3.02);
  scene.add(mirrors);
  for (const z of [-2.33, -3.71]) {
    add(
      new T.LatheGeometry(
        [
          [0, 0],
          [0.205, 0],
          [0.31, 0.15],
          [0.327, 0.197],
          [0.317, 0.208],
          [0.292, 0.183],
          [0.249, 0.102],
          [0.14, 0.054],
          [0, 0.045],
        ].map(([r, h]) => new T.Vector2(r, h)),
        48,
      ),
      porcelain,
      5.78,
      5.203,
      z,
    );
    drum(brass, 5.78, 5.251, z, 0.033, 0.009);
    shadow(5.78, 5.205, z, 0.82, 0.82);
    box(brass, 5.31, 5.61, z, 0.06, 0.14, 0.14);
    box(brass, 5.515, 5.62, z, 0.41, 0.028, 0.034);
    drum(brass, 5.71, 5.59, z, 0.021, 0.077);
    oval(bulb, 5.34, 6.13, z, 0.041, 0.574, 0.574);

    wash(5.295, 6.13, z, 1.8, 1.8, Math.PI / 2);
  }
  const profile = [
    [0.01, 0],
    [0.34, 0.015],
    [0.48, 0.35],
    [0.51, 0.598],
    [0.498, 0.62],
    [0.46, 0.625],
    [0.44, 0.58],
    [0.39, 0.26],
    [0.29, 0.12],
    [0.01, 0.12],
  ];
  add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      64,
    ).scale(1.17, 1, 2.34),
    porcelain,
    7.33,
    4.298,
    -3.16,
  );
  oval(
    material("#a2bbba", null, 0.08),
    7.33,
    4.726,
    -3.16,
    0.495,
    0.014,
    0.949,
  );
  shadow(7.33, 4.285, -3.16, 2.17, 3.24);
  drum(brass, 6.61, 4.74, -3.67, 0.032, 0.917);
  add(
    new T.TorusGeometry(0.205, 0.028, 9, 32, Math.PI),
    brass,
    6.815,
    5.19,
    -3.67,
  );
  drum(brass, 7.02, 5.13, -3.67, 0.028, 0.135);
  drum(brass, 6.61, 4.31, -3.67, 0.114, 0.053);
  box(brass, 6.6, 5.12, -3.59, 0.023, 0.023, 0.177);
  plant(8.12, 4.29, -1.99, 1.98);
  for (let i = 0; i < 3; i++)
    box(linen, 6.36, 4.36 + i * 0.134, -1.79, 0.413, 0.129, 0.41, 0.045);
  for (let i = 0; i < 12; i++)
    box(wood, 8.59, 6.11, -1.52 - i * 0.248, 0.153, 3.8, 0.035, 0, 0.31);
  // Service areas on the ground floor, tucked behind the entrance and kitchen.
  box(cream, -7.71, 1.93, 2.09, 2.38, 3.85, 0.13);
  box(cream, -6.52, 1.93, 2.72, 0.14, 3.85, 1.35);
  box(cream, -6.52, 1.93, 5.16, 0.14, 3.85, 1.66);
  box(walnut, -6.52, 3.2, 3.87, 0.14, 1.33, 1.1);
  box(wood, -6.61, 1.26, 3.88, 0.07, 2.51, 0.96);
  box(brass, -6.55, 1.14, 4.17, 0.04, 0.37, 0.03);
  box(tile, -7.8, 0.87, 5.15, 1.49, 0.17, 0.73);
  drum(porcelain, -7.76, 1.04, 5.08, 0.24, 0.17);
  oval(porcelain, -7.99, 0.36, 2.69, 0.28, 0.23, 0.44);
  box(cream, 5.94, 1.94, -6.38, 0.13, 3.88, 3.25);
  box(walnut, 7.96, 1.93, -4.79, 1.93, 3.86, 0.15);
  box(wood, 6.48, 1.42, -4.79, 1.01, 2.84, 0.08);
  box(floor, 6.92, 0.95, -7, 1.69, 0.09, 1.14);
  for (const x of [6.49, 7.31]) {
    box(cream, x, 0.47, -7, 0.77, 0.84, 0.81, 0.03);
    oval(charcoal, x, 0.45, -6.58, 0.26, 0.26, 0.026);
  }
  // Upper landing, guest gallery and separately accessible terrace passage.
  box(stone, 3.8, 4.06, 0.26, 10.48, 0.36, 2.68);
  box(wood, 3.8, 3.86, 0.26, 10.48, 0.04, 2.68);
  box(slat, 3.12, 4.251, 2.5, 11.68, 0.02, 6.94);
  box(slat, -3.92, 4.251, -1.43, 1.32, 0.02, 6.31);
  box(cream, -3.2, 6.15, -7.35, 0.14, 3.82, 1.34);
  box(wood, -3.2, 7.56, -6.04, 0.14, 1, 1.31);
  box(wood, -3.2, 6.15, -5.11, 0.14, 3.82, 0.6);
  box(cream, -3.87, 6.15, -7.98, 1.45, 3.83, 0.2);
  box(wood, -5.36, 7.65, -7.99, 1.59, 0.91, 0.17);
  box(glass, -5.36, 5.73, -7.99, 1.53, 2.94, 0.027);
  box(black, -5.36, 5.73, -7.99, 0.045, 2.94, 0.07);
  for (const x of [-4.68, -7.29]) {
    box(glass, x, 4.82, -1.15, 0.045, 1.14, 5.53);
    box(walnut, x, 5.41, -1.15, 0.071, 0.065, 5.53);
  }
  box(glass, -6, 4.82, 1.62, 2.6, 1.16, 0.04);
  box(wood, -6, 5.42, 1.62, 2.62, 0.065, 0.061);
  box(cream, -2.72, 6.14, 3.69, 0.15, 3.8, 4.58);
  box(cream, 2.76, 6.14, 3.69, 0.15, 3.8, 4.58);
  for (const [x, w] of [
    [-2.48, 0.5],
    [0.88, 3.9],
    [3.12, 0.72],
    [6.75, 4.44],
  ])
    box(cream, x, 6.14, 1.42, w, 3.8, 0.14);
  for (const x of [-1.65, 4]) {
    box(walnut, x, 7.57, 1.42, 1.19, 1, 0.145);
    box(walnut, x + 1.13, 5.69, 1.55, 1.1, 2.81, 0.086);
    box(brass, x + 0.69, 5.39, 1.48, 0.025, 0.32, 0.041);
  }
  // Family reading bay and shared shower room.
  box(cream, -6.56, 6.16, 2.12, 0.13, 3.85, 1.04);
  box(cream, -6.56, 6.16, 4.18, 0.13, 3.85, 1);
  box(wood, -6.56, 5.69, 3.17, 0.08, 2.89, 1.07);
  box(cream, -7.71, 6.14, 4.66, 2.4, 3.8, 0.15);
  box(cream, -7.71, 6.14, 1.59, 2.4, 3.8, 0.15);
  box(tile, -7.72, 4.26, 3.09, 2.28, 0.041, 3);
  box(glass, -8.31, 5.41, 2.67, 1.14, 2.3, 0.032);
  oval(porcelain, -8.38, 4.62, 3.38, 0.41, 0.25, 0.26);
  box(floor, -7.51, 5.05, 4.27, 1.3, 0.22, 0.49);
  drum(porcelain, -7.56, 5.24, 4.24, 0.204, 0.17);
  box(walnut, -4.74, 4.54, 5.05, 3.25, 0.49, 1.04, 0.065);
  box(linen, -4.74, 4.84, 5, 3.24, 0.21, 0.98, 0.096);
  box(forest, -4.74, 5.16, 5.48, 3.24, 0.83, 0.25, 0.098);
  for (const x of [-5.93, -3.53])
    box(rug, x, 5.21, 5.16, 0.51, 0.52, 0.2, 0.095, 0, 0.19, 0.17);
  drum(wood, -5.21, 4.57, 3.83, 0.32, 0.6);
  drum(floor, -5.21, 4.92, 3.83, 0.43, 0.095);
  bookStack(-5.2, 4.99, 3.82);
  plant(-3.21, 4.26, 2.34, 1.82);
  pendant(-5.28, 6.29, 3.86, 8, 0.164);
  // Bedroom furniture leaves the route from each door to the balcony clear.
  function guestBed(x: number, z: number, breadth: number, accent: T.Material) {
    shadow(x, 4.29, z, 3.36, breadth + 1.13);
    box(walnut, x, 4.54, z, 2.3, 0.43, breadth, 0.047);
    box(linen, x, 4.83, z, 2.23, 0.29, breadth, 0.098);
    box(accent, x + 1.16, 5.03, z, 0.19, 1.52, breadth + 0.18, 0.087);
    box(textile, x - 0.26, 5, z, 1.61, 0.144, breadth + 0.026, 0.069);
    box(accent, x - 0.71, 5.089, z, 0.51, 0.062, breadth + 0.052, 0.027);
    for (const s of [-1, 1])
      box(
        linen,
        x + 0.72,
        5.15,
        z + s * breadth * 0.24,
        0.46,
        0.34,
        breadth * 0.44,
        0.097,
        0,
        0,
        0.22,
      );
  }
  box(rug, 0.33, 4.273, 3.56, 4, 0.028, 3.64);
  guestBed(1.19, 3.61, 1.81, forest);
  for (const z of [2.27, 4.98]) {
    drum(wood, 1.97, 4.6, z, 0.297, 0.68);
    pendant(1.96, 5.91, z, 8, 0.128);
  }
  box(wood, -2.37, 5.93, 2.92, 0.57, 3.29, 2.44);
  box(wood, -1.7, 5.04, 5.26, 1.57, 0.105, 0.55);
  for (const x of [-2.34, -1.06]) box(black, x, 4.65, 5.29, 0.052, 0.78, 0.43);
  drum(rug, -1.62, 4.55, 4.61, 0.35, 0.57);
  bookStack(-1.21, 5.115, 5.24);
  box(rug, 6.22, 4.273, 3.66, 4.22, 0.028, 3.89);
  for (const z of [2.63, 4.58]) guestBed(7.17, z, 1.11, clay);
  drum(wood, 7.96, 4.59, 3.59, 0.29, 0.66);
  pendant(7.97, 5.93, 3.59, 8, 0.17);
  box(wood, 3.12, 5.94, 3.39, 0.56, 3.29, 3.01);
  box(wood, 5.72, 5.96, 1.84, 1.95, 3.35, 0.58);
  for (const x of [4.02, 5.66]) {
    box(wood, x, 5.05, 5.43, 1.44, 0.09, 0.52);
    box(wood, x + 0.58, 4.67, 5.43, 0.12, 0.79, 0.5);
    drum(forest, x, 4.54, 4.77, 0.26, 0.55);
    bookStack(x + 0.35, 5.125, 5.36);
  }
  for (const x of [-4.31, 0.2, 5.51]) downlight(x, 8.015, 0.24);
  for (const x of [-2.7, 2.75, 8.9]) box(wood, x, 5.57, 6.67, 0.13, 2.65, 1.47);
  box(glass, 3.12, 4.84, 7.36, 11.62, 1.23, 0.048);
  box(black, 3.12, 5.48, 7.36, 11.71, 0.05, 0.076);
  for (let i = 0; i < 10; i++)
    box(black, -2.68 + i * 1.29, 4.84, 7.36, 0.029, 1.25, 0.05);
  for (const x of [-2.13, 2.13, 3.27, 8.22]) plant(x, 4.24, 6.77, 1.34);
  // Rear roof garden over a shaded ground-level pavilion.
  for (const x of [-8.6, -4.25, 0, 4.25, 8.6])
    for (const z of [-17.61, -13.2, -8.48])
      box(stone, x, 1.93, z, 0.38, 3.86, 0.38);
  box(stone, 0, -0.18, -13, 18, 0.35, 10);
  box(stone, 0, 4, -13, 18, 0.43, 10);
  box(stone, 0, 3.15, -15.55, 8.46, 1.36, 3.66);
  for (let i = 0; i < 55; i++) {
    const z = -8.1 - i * 0.18;
    if (z < -13.94 && z > -17.19) {
      for (const x of [-6.5, 6.5]) box(slat, x, 4.245, z, 4.97, 0.04, 0.174);
    } else box(slat, 0, 4.245, z, 17.99, 0.04, 0.174);
  }
  for (const x of [-8.91, 8.91]) {
    box(glass, x, 4.91, -12.97, 0.05, 1.29, 9.97);
    box(black, x, 5.58, -12.97, 0.07, 0.039, 10);
  }
  box(glass, 0, 4.91, -17.92, 17.86, 1.29, 0.042);
  box(black, 0, 5.58, -17.92, 17.88, 0.033, 0.056);
  function gardenBox(x: number, z: number, w: number, d: number) {
    box(stone, x, 4.51, z, w, 0.49, d, 0.035);
    box(earth, x, 4.765, z, w - 0.09, 0.035, d - 0.09);
    box(bulb, x, 4.34, z + d / 2 + 0.007, w * 0.92, 0.013, 0.014);
    for (let i = 0; i < Math.ceil(w * d * 11); i++) {
      const xx = x + (rnd() - 0.5) * (w - 0.17),
        zz = z + (rnd() - 0.5) * (d - 0.17);
      for (let k = 0; k < 10; k++) {
        const a = rnd() * 6.28,
          h = 0.14 + rnd() * 0.35;
        add(
          new T.SphereGeometry(1, 5, 4).scale(0.048, h, 0.019),
          k % 3 ? green : olive,
          xx + Math.sin(a) * 0.128,
          4.83 + h * 0.43,
          zz + Math.cos(a) * 0.128,
          a,
          0,
          -rnd() * 1.23,
        );
      }
    }
  }
  gardenBox(-8.27, -13.2, 0.98, 8.7);
  gardenBox(-6.09, -17.18, 3.16, 1.1);
  gardenBox(6.48, -17.18, 3.97, 0.93);
  gardenBox(-2.68, -8.88, 2.89, 0.85);
  gardenBox(2.54, -8.72, 0.76, 0.79);
  gardenBox(8.19, -15.27, 0.86, 2.34);
  for (const x of [-6.84, -5.13]) {
    shadow(x, 4.27, -14.62, 2.3, 4);
    box(walnut, x, 4.47, -14.61, 1.29, 0.27, 2.91);
    box(linen, x, 4.68, -14.91, 1.26, 0.19, 2.31, 0.074);
    box(linen, x, 5.04, -13.5, 1.27, 0.2, 1.09, 0.071, 0, -0.74);
    box(forest, x, 5.26, -13.45, 0.68, 0.29, 0.41, 0.11, 0, -0.7);
  }
  drum(wood, -6, 4.53, -14.13, 0.23, 0.51);
  drum(floor, -6, 4.821, -14.13, 0.29, 0.064);
  bookStack(-6, 4.88, -14.13);
  for (const x of [-7.07, -5.1]) {
    drum(wood, x, 4.51, -10.04, 0.53, 0.45);
    oval(linen, x, 4.79, -10.04, 0.54, 0.16, 0.53);
    box(forest, x, 5.14, -9.64, 1.04, 0.74, 0.23, 0.101);
  }
  drum(floor, -6.01, 4.62, -10.64, 0.48, 0.66);
  vase(-6.01, 4.96, -10.64, 0.125);
  plant(-7.34, 4.26, -11.76, 1.77);
  plant(-7.41, 4.26, -8.94, 2.23);
  // Open-air dining and a screened lounge, sharing a slatted canopy.
  for (const x of [3.11, 8.46])
    for (const z of [-8.58, -13.54]) box(walnut, x, 5.86, z, 0.15, 3.22, 0.15);
  for (const x of [3.11, 8.46]) box(wood, x, 7.38, -11.05, 0.21, 0.27, 5.51);
  for (let i = 0; i < 20; i++)
    box(wood, 5.78, 7.55, -8.41 - i * 0.277, 5.91, 0.193, 0.092);
  for (let i = 0; i < 24; i++)
    box(walnut, 8.51, 5.81, -8.57 - i * 0.215, 0.174, 3.04, 0.058, 0, 0.31);
  box(charcoal, 8.34, 6.04, -11, 0.12, 1.82, 3.04);
  box(cream, 8.26, 6.04, -11, 0.05, 1.67, 2.88);
  box(wood, 8.11, 4.72, -11, 0.52, 0.58, 3.43);
  box(black, 8.03, 5.04, -11, 0.12, 0.09, 1.33);
  box(wood, 5.71, 4.79, -8.68, 3.99, 1, 0.77);
  box(floor, 5.71, 5.32, -8.68, 4.05, 0.093, 0.82);
  vase(7.26, 5.37, -8.64, 0.16);
  for (let i = 0; i < 3; i++) {
    box(forest, 4.97, 4.61, -9.97 - i * 0.96, 0.96, 0.58, 0.95, 0.097);
    box(forest, 4.58, 5.06, -9.97 - i * 0.96, 0.27, 0.67, 0.95, 0.093);
    box(
      rug,
      4.84,
      5.07,
      -9.94 - i * 0.96,
      0.26,
      0.44,
      0.56,
      0.084,
      0,
      0,
      -0.18,
    );
  }
  drum(wood, 6.31, 4.54, -11, 0.58, 0.48);
  drum(floor, 6.31, 4.81, -11, 0.68, 0.064);
  bookStack(6.22, 4.88, -11.22);
  for (const z of [-10, -11, -12]) pendant(6.72, 6.94, z, 7.52, 0.091);
  box(wood, 6.19, 5.04, -15.13, 2.63, 0.094, 1.01, 0.039);
  for (const x of [5.41, 6.99]) drum(walnut, x, 4.66, -15.13, 0.195, 0.72);
  for (const x of [5.29, 6.19, 7.09])
    for (const d of [-1, 1]) {
      drum(forest, x, 4.53, -15.13 + d * 0.82, 0.299, 0.51);
      box(wood, x, 4.92, -15.13 + d * 1.06, 0.56, 0.56, 0.085, 0.038);
      drum(porcelain, x, 5.11, -15.13 + d * 0.29, 0.161, 0.032);
    }
  vase(6.19, 5.092, -15.13, 0.085);
  plant(7.86, 4.27, -13.12, 2.42);
  box(black, 0, 4.06, -15.58, 8, 0.15, 3.2);

  const pool = new Reflector(new T.PlaneGeometry(7.98, 3.18), {
    textureWidth: low ? 384 : 768,
    textureHeight: low ? 192 : 384,
    color: 0x749496,
    clipBias: 0.001,
  });
  pool.rotateX(-Math.PI / 2);
  pool.position.set(0, 4.252, -15.58);
  scene.add(pool);
  const pond = new Reflector(new T.PlaneGeometry(12, 7.6), {
    textureWidth: low ? 384 : 768,
    textureHeight: low ? 192 : 384,
    color: 0x697e80,
    clipBias: 0.001,
  });
  pond.rotateX(-Math.PI / 2);
  pond.position.set(4.97, -0.27, 11.12);
  scene.add(pond);
  for (const x of [-1.08, 11.05]) box(stone, x, -0.27, 11.09, 0.16, 0.22, 7.94);
  box(stone, 4.97, -0.27, 15, 12.3, 0.22, 0.17);

  for (const water of [pool, pond]) {
    const mat = water.material as T.ShaderMaterial;
    mat.fragmentShader = mat.fragmentShader.replace(
      "vec4 base = texture2DProj( tDiffuse, vUv );",
      `
vec2 st = vUv.xy / vUv.w;
float wave = sin(st.y*660. + 6.*sin(st.x*36.+st.y*240.)) * .0025 + sin(st.x*88.+st.y*180.)*.002;
vec4 base = texture2D(tDiffuse,st+vec2(wave*.45,wave));
base.rgb = mix(base.rgb,vec3(.012,.19,.215),.42)+wave*3.;`,
    );
  }
  // Creased duvet with a folded throw draping over both edges.
  for (const folded of [false, true]) {
    const g = new T.PlaneGeometry(1, 1, 78, 42);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2,
        v = pos.getY(i) * 2;
      const x = 1.83 * Math.sin(u * 1.53);
      const z = v * (folded ? 0.407 : 1.16);
      const fall = 0.53 * Math.pow(Math.abs(u), 9);
      const wave =
        0.011 * Math.sin(u * 30 + 3 * v) +
        0.009 * Math.sin(x * 16 + v * 12) +
        0.015 * Math.sin(z * 13 + x * 3);
      pos.setXYZ(
        i,
        x + u * wave,
        5.148 +
          (folded ? 0.09 : 0) +
          wave -
          fall +
          0.035 * Math.cos(6 * x + v * 2),
        z + 0.035 * Math.cos(x * 4),
      );
    }
    g.computeVertexNormals();
    const cover = folded ? textile : material("#fff5df", fabric);
    cover.side = T.DoubleSide;
    add(g, cover, 2, 0, folded ? -4.14 : -3.625);
  }
  for (let i = 0; i < 2; i++) bookStack(4.39, 5.02 + i * 0.135, -2.24);
  for (const x of [-0.41, 4.4]) shadow(x, 4.3, -2.24, 1.64, 1.63);
  for (const x of [1, 3, 5, 7]) shadow(x, 0.003, -6.94, 4.2, 1.72);
  for (const x of [1.5, 3, 4.5]) shadow(x, 0.003, -3.21, 3, 2.5);
  for (const z of [-5.8, -3, -0.5, 2.5, 5]) shadow(8.74, 0, z, 1.36, 6);
  for (const x of [2.55, 3.7, 5.1, 6.2]) shadow(x, 0.037, 4.35, 3, 1.4);
  for (const z of [-8, -4, 0, 4, 8]) {
    box(stone, 16.4, 0.48, z, 0.37, 1.9, 4);
    plant(12.6, -0.35, z + 1.5, 2.7);
    plant(14.18, -0.35, z, 3.7);
  }
  for (let i = 0; i < 136; i++) {
    const x = 10 + rnd() * 5.92,
      z = -9 + rnd() * 15,
      h = 0.26 + rnd() * 1.49;
    for (let j = 0; j < 6; j++) {
      const a = rnd() * 6.28;
      const leaf = new T.SphereGeometry(1, 5, 4).scale(0.095, h * 0.54, 0.02);
      add(
        leaf,
        i % 3 ? green : olive,
        x + Math.cos(a) * 0.28,
        h * 0.34 - 0.23,
        z - Math.sin(a) * 0.28,
        a,
        0,
        -0.54,
      );
    }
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
  for (let i = 0; i < 460; i++) {
    const x =
      i < 160
        ? -5.2 - rnd() * 8
        : i < 270
          ? rnd() * 11 - 1
          : i < 360
            ? 11.28 + rnd() * 5
            : -1 + rnd() * 12;
    const z =
      i < 160
        ? 7 + rnd() * 14
        : i < 270
          ? 15.26 + rnd() * 4
          : i < 360
            ? 3 + rnd() * 14
            : 16 + rnd() * 7;
    const h = 0.2 + rnd() * 0.8;
    for (let j = 0; j < 48; j++)
      blade(
        x + rnd() * 0.24,
        -0.39,
        z + rnd() * 0.24,
        0.035,
        h * (0.44 + rnd()),
        rnd() * 0.62,
        new T.Color(j % 4 ? "#89994e" : "#e9c782"),
      );
  }
  for (const [x, z, h] of [
    [-9, 11, 9],
    [-13, 6, 7],
    [13, 3, 8],
    [16, -4, 10],
    [-15, -6, 10],
    [-14, 18, 8],
    [19, 9, 9],
    [-8, 22, 9],
  ]) {
    drum(walnut, x, h * 0.34, z, 0.12, h * 0.8, 0.4);
    for (let j = 0; j < 28; j++) {
      const a = rnd() * 6.28,
        l = rnd() * 3.8,
        xx = x + Math.cos(a) * l,
        zz = z - Math.sin(a) * l,
        yy = h * 0.7 + rnd() * 2.8;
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
      for (let i = 0; i < 220; i++)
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
  let last = -1,
    width = 0,
    height = 0;
  let current: View = { step: 0, pins: [] };
  function draw(t: number, w: number, h: number, dpr: number): View {
    if (last === t && width === w && height === h) return current;
    if (width !== w || height !== h) {
      width = w;
      height = h;
      if (!width || !height) return current;
      renderer.setPixelRatio(
        Math.min(
          1.5,
          dpr,
          Math.sqrt((low ? 810000 : 1800000) / (width * height)),
        ),
      );
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = T.MathUtils.clamp(84 - camera.aspect * 19, 50, 78);
      camera.updateProjectionMatrix();
    }
    last = t;
    const frame = frameAt(t),
      v = frame / (route.length - 1);
    const pos = path.getPoint(v),
      angle = angles.getPoint(v);
    const narrow =
      Math.max(0, 1 - camera.aspect) *
      (1 - T.MathUtils.smoothstep(frame, 0, 4));
    pos.z += narrow * 9;
    camera.position.copy(pos);
    camera.rotation.set(angle.y, -angle.x - narrow * 0.47, 0, "YXZ");
    const slide = T.MathUtils.smoothstep(frame, 4.62, 5.71);
    doors.forEach(
      (d, i) => (d.position.x = -3.5 + (i ? 1 : -1) * (0.75 + slide * 1.49)),
    );
    pond.visible = frame < 6.1;
    pool.visible = frame > 50;
    mirrors.visible = frame > 45.9 && frame <= 50;
    renderer.render(scene, camera);
    const step = chapterAt(frame),
      pins: Highlight[] = [];
    for (const [name, x, y, z] of guide[step].details) {
      if (
        (name === "Brass pulls" && slide > 0.08) ||
        (name === "Entry console" && slide < 0.95)
      )
        continue;
      const pt = new T.Vector3(x, y, z),
        distance = pt.distanceTo(pos),
        ray = new T.Ray(pos, pt.clone().sub(pos).normalize()),
        hit = new T.Vector3();
      if (
        partitions.some(
          (b) =>
            ray.intersectBox(b, hit) && pos.distanceTo(hit) < distance - 0.22,
        )
      )
        continue;
      const p = pt.project(camera);
      if (
        p.z > 1 ||
        p.z < 0 ||
        Math.abs(p.x) > 0.91 ||
        p.y > 0.64 ||
        p.y < -0.46
      )
        continue;
      const px = ((p.x + 1) * w) / 2,
        py = ((1 - p.y) * h) / 2,
        side = p.x > 0 ? -1 : 1;
      if (h < 480 || (w < 340 && name.length > 17)) continue;
      if (
        (py < 0.14 * h + 55 && px > w * 0.61) ||
        (py > h - (h > 610 ? 215 : 168) && px < w * 0.54 && w >= 700) ||
        (py > h - 200 && w < 700)
      )
        continue;
      if (
        pins.some((q) => Math.abs(q.x - px) < 402 && Math.abs(q.y - py) < 105)
      )
        continue;
      pins.push({ name, x: px, y: py, side });
      if (pins.length === (w < 700 ? 1 : 2)) break;
    }
    current = { step, pins };
    return current;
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
      mirrors.dispose();
      pool.dispose();
      pond.dispose();
      light.shadow.dispose();
      textures.forEach((t) => t.dispose());
      mask.dispose();
      renderer.dispose();
    },
  };
}
