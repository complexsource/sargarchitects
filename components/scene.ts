import * as T from "three";
export function create(el: HTMLElement, index: number) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, navigator.hardwareConcurrency <= 4 ? 1 : 1.65),
  );
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.05, 160);
  const canvas = renderer.domElement;
  el.appendChild(canvas);
  const groups = [new T.Group(), new T.Group(), new T.Group()];
  scene.add(...groups);
  const mats = new Set<T.MeshStandardMaterial>();
  const cube: T.BufferGeometry = new T.BoxGeometry();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    level = 0,
  ) {
    const mat = new T.MeshStandardMaterial({ color, roughness: 0.74 });
    mats.add(mat);
    if (color === "#9db3b5") {
      mat.transparent = true;
      mat.opacity = 0.33;
      mat.roughness = 0.15;
    }
    const obj = new T.Mesh(cube, mat);
    obj.scale.set(w, h, d);
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = true;
    groups[level].add(obj);
    return obj;
  }
  const stone = index === 2 ? "#b15e40" : "#d5c7af",
    wood = "#925b32",
    iron = "#282523";
  box(0, -0.33, 0, 17, 0.45, 12, "#9e9986");
  box(0, -0.08, 0, 13, 0.2, 8, stone);
  if (index === 0 || index === 3) box(2, 0.032, 4.5, 9, 0.04, 2.6, "#69999a");
  else box(2, 0.032, 4.5, 9, 0.04, 2.6, "#bdb49f");
  if (index === 3 || index === 2) {
    const x = index === 3 ? -2.8 : 0;
    box(x, 1.5, 3.2, 0.19, 3, 0.19, wood);
    for (let i = 0; i < 9; i++) {
      const leaf = box(
        x + Math.sin(7 * i),
        3.3 + Math.sin(i * 0.8) * 0.45,
        3.2 + Math.cos(7 * i),
        1.45,
        0.85,
        1.5,
        i % 2 ? "#728354" : "#5b723f",
      );
      leaf.geometry = new T.IcosahedronGeometry(0.85, 1);
    }
  }
  for (let n = 0; n < 4; n++)
    box(-4, 0.03, 3.6 + n * 0.63, 2.65, 0.08, 0.53, stone);
  const floors = index === 0 ? 2 : 1;
  for (let n = 0; n < floors; n++) {
    const b = n * 3;
    if (index === 3) {
      box(0, 3, -1.35, 12, 0.22, 4.7, wood, 1);
      box(0, 1.5, -3.5, 12, 3, 0.15, stone);
      for (const x of [-5.6, 0, 5.6]) box(x, 1.5, 0.58, 0.12, 3, 0.12, iron);
      box(2, 0.38, -1, 4, 0.7, 1.1, wood);
      for (let i = 0; i < 8; i++)
        box(2, 0.06, -0.05 + i * 0.62, 1.4, 0.09, 0.5, stone);
      continue;
    }
    if (index === 1) {
      box(-4, 3, 0, 4, 0.22, 7, wood, 1);
      box(0, 1.5, -3, 11, 3, 0.16, stone);
      box(0, 1.5, 3, 11, 3, 0.04, "#9db3b5");
      for (let i = 0; i < 4; i++)
        box(-5.5 + i * 3.66, 1.5, 3, 0.06, 3, 0.06, iron);
      box(3, 0.3, -1, 3.8, 0.55, 1.1, "#ead9ba");
      box(3, 0.62, -1.5, 3.8, 0.75, 0.2, "#ead9ba");
      box(3, 0.19, 0.5, 1.7, 0.38, 0.9, wood);
      continue;
    }
    box(0, b + 3, 0, 13, 0.32, 7.5, stone, n + 1);
    box(0, b + 2.8, 0, 12, 0.1, 6.9, wood, n + 1);
    box(0, b + 1.4, -2.9, 11.2, 2.8, 0.22, stone, n);
    box(-5.5, b + 1.4, 0, 0.25, 2.8, 6, stone, n);
    box(-3.6, b + 1.4, 2.7, 3.9, 2.8, 0.34, stone, n);
    box(-1.65, b + 1.4, -1.4, 0.16, 2.8, 3, wood, n);
    box(2, b + 1.4, 2.7, 7.25, 2.7, 0.04, "#9db3b5", n);
    for (let j = 0; j <= 5; j++)
      box(-1.6 + j * 1.44, b + 1.4, 2.71, 0.06, 2.8, 0.08, iron, n);
    if (index === 2) {
      box(5.6, 1.4, 0, 0.2, 2.8, 6, stone);
      for (const x of [-3, 0, 3]) {
        box(x, 1.5, -2.75, 1.4, 1.65, 0.08, "#faf5e8");
        box(x, 0.56, 0.3, 0.9, 1.12, 0.9, "#faf5e8");
      }
      continue;
    }
    for (let j = 0; j < 18; j++)
      box(5.6, b + 1.4, -2.9 + j * 0.33, 0.48, 2.8, 0.09, wood, n);
    box(2, b + 0.42, -1.88, 4, 0.7, 1.1, "#d7b593", n);
    box(2, b + 0.75, -2.34, 4, 0.7, 0.22, "#d7b593", n);
    box(2, b + 0.31, -0.22, 2, 0.35, 1, wood, n);
  }
  if (index === 1)
    for (let j = 0; j < 16; j++)
      box(
        -0.7 + Math.cos(j * 0.15),
        j * 0.17,
        Math.sin(j * 0.15),
        1,
        0.12,
        0.3,
        stone,
      ).rotation.y = -j * 0.15;
  if (index === 2) {
    const arch = box(0, 1.6, 4, 1, 1, 1, stone);
    const shape = new T.Shape();
    shape.moveTo(-4, -1.6);
    shape.lineTo(4, -1.6);
    shape.lineTo(4, 1.6);
    shape.lineTo(-4, 1.6);
    const hole = new T.Path();
    hole.absarc(0, 0, 1.35, 0, 2 * Math.PI);
    shape.holes.push(hole);
    arch.geometry = new T.ExtrudeGeometry(shape, {
      depth: 0.3,
      bevelEnabled: false,
    });
  }
  for (let j = 0; j < 14; j++) {
    const x = -7 + j * 0.23,
      z = -3 + Math.sin(j * 28) * 1.2 + (index === 3 ? 5 : 0);
    const bush = box(x, 0.6, z, 1, 1 + (j % 4) * 0.5, 1, "#596145");
    bush.geometry = new T.IcosahedronGeometry(0.76, 0);
  }
  const sky = new T.HemisphereLight(0xfff7e9, 0x887560, 1.7),
    sun = new T.DirectionalLight(0xffe6c4, 3);
  sun.position.set(6, 12, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
  });
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun, sky);
  const lamps = [0, 1].map((i) => {
    const l = new T.PointLight(0xffa447, 0, 9);
    l.position.set(1, 2 + i * 3, 1);
    scene.add(l);
    return l;
  });
  let fraction = 0.5,
    angle = 0.64,
    tilt = 0.38,
    dist = 1,
    split = 0,
    walk = 0,
    mode = "Orbit",
    frame = 0,
    visible = true,
    offset = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function draw() {
    frame = 0;
    if (!visible) return;
    const goal = mode === "Explode" ? 1 : 0,
      into = mode === "Walk through" ? 1 : 0;
    const step = reduced ? 1 : 0.072;
    split += (goal - split) * step;
    walk += (into - walk) * step;
    groups.forEach((g, i) => (g.position.y = i * split * 2.6));
    const r = (22 + split * 7) * Math.max(1, 1.34 / camera.aspect) * dist,
      a = angle + offset;
    camera.position.set(
      Math.sin(a) * r * Math.cos(tilt),
      2 + r * Math.sin(tilt),
      Math.cos(a) * r * Math.cos(tilt),
    );
    camera.position.lerp(new T.Vector3(1.6, 1.45, 1.95), walk);
    camera.lookAt(
      new T.Vector3(0, 1.65 + split * 2, 0).lerp(
        new T.Vector3(
          1.6 + Math.sin(angle - 0.64) * 4,
          1.35 + tilt - 0.38,
          1.95 - Math.cos(angle - 0.64) * 4,
        ),
        walk,
      ),
    );
    camera.zoom = 1 + walk * (1 / dist - 1);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (mode === "Compare" && fraction > 0) {
      renderer.setScissorTest(true);
      renderer.setScissor(0, 0, el.clientWidth * fraction, el.clientHeight);
      mats.forEach((m) => (m.wireframe = true));
      renderer.render(scene, camera);
      mats.forEach((m) => (m.wireframe = false));
      renderer.setScissorTest(false);
    }
    if (Math.abs(goal - split) + Math.abs(into - walk) > 0.001) request();
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  function scroll() {
    if (!visible || reduced) return;
    offset = (el.getBoundingClientRect().top / innerHeight - 0.35) * 0.48;
    request();
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    request();
  });
  io.observe(el);
  const ro = new ResizeObserver(() => {
    if (!el.clientWidth) return;
    renderer.setSize(el.clientWidth, el.clientHeight);
    camera.aspect = el.clientWidth / el.clientHeight;
    request();
  });
  ro.observe(el);
  addEventListener("scroll", scroll, { passive: true });
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      angle -= e.movementX * 0.01;
      tilt = T.MathUtils.clamp(tilt + e.movementY * 0.01, 0.06, 1.48);
      request();
    }
  };
  request();
  return {
    compare(value: number) {
      fraction = value / 100;
      request();
    },
    change(m: string, night: boolean) {
      mode = m;
      angle = 0.64;
      tilt = 0.38;
      dist = 1;
      mats.forEach((mat) => (mat.wireframe = m === "Wireframe"));
      sky.intensity = night ? 0.22 : 1.7;
      sun.intensity = night ? 0.35 : 3;
      lamps.forEach((l) => (l.intensity = night ? 34 : 0));
      el.style.background = night ? "#182033" : "#e7e4db";
      request();
    },
    move(i: number) {
      if (i < 2) angle += i ? 0.35 : -0.35;
      else dist = T.MathUtils.clamp(dist + (i === 2 ? -0.13 : 0.13), 0.45, 1.8);
      request();
    },
    dispose() {
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) o.geometry.dispose();
      });
      mats.forEach((m) => m.dispose());
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
