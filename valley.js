import { paintLayer } from "./fallback.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const byId = (id) => document.getElementById(id);
const canvas = byId("world"),
  message = byId("message");
const clamp = T.MathUtils.clamp;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-11, 11, 7, -4, 0.1, 100);
const context = canvas.getContext("webgl2", {
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
});
const renderer = context
  ? new T.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    })
  : null;
const image = new Image();
canvas.dataset.mode = renderer ? "webgl" : "canvas";
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
}
const ambient = new T.HemisphereLight(0xfff7ed, 0xe0cfcd, 1.8);
const light = new T.DirectionalLight(0xffedcc, 2.2);
light.position.set(-7, 12, 6);
light.castShadow = true;
light.shadow.mapSize.set(1024, 1024);
Object.assign(light.shadow.camera, {
  left: -14,
  right: 14,
  top: 12,
  bottom: -12,
  near: 0.1,
  far: 48,
});
light.shadow.normalBias = 0.025;
light.shadow.bias = -0.00025;
light.shadow.radius = 4;
scene.add(ambient, light);
scene.fog = new T.Fog(0xffedda, 23, 41);
camera.position.set(0, 7.7, 20);
camera.lookAt(0, 2.4, 0);
const group = (parent = scene, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};
const landscape = group(),
  fixed = group(),
  materials = new Map();
const oval = new T.SphereGeometry(1, 12, 9);
function place(parent, geometry, color, x, y, z) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.92 }),
    );
  const mesh = new T.Mesh(geometry, materials.get(color));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function ball(parent, color, x, y, z, a, b = a, c = a) {
  const mesh = place(parent, oval, color, x, y, z);
  mesh.scale.set(a, b, c);
  return mesh;
}
function box(parent, color, x, y, z, a, b, c, r = 0.06) {
  return place(parent, new RoundedBoxGeometry(a, b, c, 1, r), color, x, y, z);
}
const cylinder = new T.CylinderGeometry(1, 1, 1, 10);
function stick(parent, color, a, b, r) {
  const from = new T.Vector3(...a),
    to = new T.Vector3(...b),
    mid = from.clone().lerp(to, 0.5);
  const part = place(parent, cylinder, color, mid.x, mid.y, mid.z);
  part.scale.set(r, from.distanceTo(to), r);
  part.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    to.sub(from).normalize(),
  );
  return part;
}
let seed = 817;
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
const pick = (values) => values[Math.floor(random() * values.length)];
const ivory = 0xfff2d5,
  red = 0xe85335,
  wood = 0x87553b,
  slate = 0x35435c,
  yellow = 0xffb619;
const hills = [0x8da3b9, 0x729793, 0x679484];
for (let i = 0; i < 20; i++) {
  const x = i * 1.7 - 16,
    y = 2.2 + random() * 2.2,
    z = -9 - random() * 3;
  const mountain = group(fixed, x, -1, z);
  mountain.rotation.z = (random() - 0.5) * 0.42;
  ball(mountain, pick(hills), 0, 0, 0, 2.2, y, 2);
  if (y > 3.5) ball(mountain, ivory, 0, y * 0.76, 0, 1.42, y * 0.26, 1.35);
}
for (let i = 0; i < 12; i++)
  ball(
    fixed,
    pick([0x8bb88d, 0x9bc78f, 0x88bca7]),
    i * 2.7 - 15,
    -1.4,
    -5.6,
    4.1,
    2.55 + random() * 1.1,
    2.8,
  );
function elevation(x, z) {
  return (
    0.17 +
    0.12 * Math.sin(x * 0.78 + z * 0.42) +
    0.16 * Math.cos(z * 0.75) -
    0.095 * z +
    0.54 * Math.exp(-(((x + 5) ** 2 + z * z) / 10)) +
    0.7 * Math.exp(-(((x - 6) ** 2 + z * z) / 14))
  );
}
const groundGeo = new T.PlaneGeometry(36, 38, 120, 110);
groundGeo.rotateX(-Math.PI / 2);
groundGeo.translate(0, 0, 8);
const positions = groundGeo.attributes.position;
for (let i = 0; i < positions.count; i++)
  positions.setY(i, elevation(positions.getX(i), positions.getZ(i)));
groundGeo.computeVertexNormals();
const ground = place(landscape, groundGeo, 0xaac46b, 0, 0, 0);
ground.castShadow = false;
const pathX = (z) => -4.6 + 1.5 * z + 0.48 * Math.sin(z * 1.3);
for (let i = 0; i < 42; i++) {
  const z = i * 0.23 + 0.4,
    x = pathX(z);
  ball(
    fixed,
    pick([0xf2d398, 0xf3d08a, 0xf3ca8a]),
    x,
    elevation(x, z) - 0.04,
    z,
    0.69,
    0.1,
    0.49,
  );
}
function fir(x, z, h) {
  const g = group(fixed, x, elevation(x, z), z);
  g.scale.setScalar(h);
  stick(g, wood, [0, 0, 0], [0, 0.54, 0], 0.08);
  const color = pick([0x306855, 0x468763, 0x367d6d, 0x648e48]);
  for (let j = 0; j < 3; j++)
    ball(
      g,
      color,
      0,
      0.45 + j * 0.275,
      0,
      0.32 - j * 0.054,
      0.35,
      0.31 - j * 0.055,
    );
}
for (let i = 0; i < 84; i++) {
  const x = random() * 27 - 13.5,
    z = random() * 9 - 5;
  if (Math.abs(x) < 7.9 && z > -2.7) continue;
  fir(x, z, 0.78 + random() * 1.9);
}
function sprout(parent, x, z, size) {
  const g = group(parent, x, elevation(x, z), z);
  g.scale.setScalar(size);
  stick(g, 0x427441, [0, 0, 0], [0, 0.41, 0], 0.034);
  ball(g, 0x599442, -0.11, 0.17, 0, 0.14, 0.066, 0.06).rotation.z = -0.48;
  const color = pick([0xfff9dd, 0xff8875, 0xf48349, 0xfdf2be]);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    ball(
      g,
      color,
      Math.sin(a) * 0.107,
      0.45 + Math.cos(a) * 0.107,
      0,
      0.088,
      0.088,
      0.062,
    );
  }
  ball(g, yellow, 0, 0.45, 0.052, 0.079);
  return g;
}
for (let i = 0; i < 150; i++) {
  const x = random() * 25 - 12.5,
    z = random() * 8.5 - 2.4;
  if (Math.abs(x - pathX(z)) < 0.84 || (Math.abs(x + 4.5) < 1.6 && z < 1.25))
    continue;
  if (i % 4 === 0) sprout(fixed, x, z, 0.4 + random() * 0.54);
  else if (i % 5 === 0)
    ball(
      fixed,
      pick([0x858479, 0xd5d3bc, 0x9fa39a]),
      x,
      elevation(x, z),
      z,
      0.15 + random() * 0.4,
      0.24,
      0.34,
    );
  else
    ball(
      fixed,
      pick([0x849f49, 0xc8d767, 0x8ea74c]),
      x,
      elevation(x, z) + 0.04,
      z,
      0.19,
      0.14,
      0.14,
    );
}
const house = group(fixed, -4.5, elevation(-4.5, 0.1), 0);
house.rotation.y = 0.25;
box(house, ivory, 0, 0.64, 0, 2.1, 1.48, 1.5, 0.15);
for (const side of [-1, 1]) {
  box(house, red, side * 0.64, 1.66, 0, 1.64, 0.27, 1.98, 0.11).rotation.z =
    -side * 0.58;
}
box(house, ivory, 0, 1.31, 0, 1.07, 1.07, 1.49, 0.06).rotation.z = Math.PI / 4;
box(house, wood, -0.4, 0.48, 0.77, 0.53, 1.04, 0.13);
ball(house, yellow, -0.25, 0.52, 0.87, 0.06);
box(house, slate, 0.48, 0.77, 0.79, 0.65, 0.62, 0.14);
box(house, 0xffbf54, 0.48, 0.77, 0.87, 0.54, 0.51, 0.05);
box(house, slate, 0.48, 0.77, 0.91, 0.05, 0.55, 0.03);
box(house, slate, 0.48, 0.77, 0.91, 0.55, 0.05, 0.03);
box(house, wood, -0.8, 1.9, -0.28, 0.36, 0.91, 0.37);
box(house, red, -0.8, 2.38, -0.28, 0.47, 0.16, 0.48);
for (let i = 0; i < 3; i++)
  ball(
    fixed,
    0xfffbf4,
    -5.3 - 0.21 * i,
    3.6 + 0.29 * i,
    -0.35,
    0.14 + i * 0.04,
  );
const tower = group(fixed, 5.8, elevation(5.8, -0.4), -0.4);
for (let i = 0; i < 4; i++) {
  const y = 0.46 + i * 0.8;
  place(
    tower,
    new T.CylinderGeometry(0.72 - i * 0.078, 0.8 - i * 0.078, 0.83, 30),
    i % 2 ? ivory : red,
    0,
    y,
    0,
  );
}
box(tower, wood, 0, 0.49, 0.77, 0.56, 1, 0.1);
for (const y of [3.22, 3.99])
  place(tower, new T.CylinderGeometry(0.77, 0.77, 0.16, 32), slate, 0, y, 0);
place(tower, new T.CylinderGeometry(0.47, 0.47, 0.68, 24), 0xffc344, 0, 3.6, 0);
for (let i = 0; i < 6; i++) {
  const a = (i * Math.PI) / 3,
    x = 0.48 * Math.sin(a),
    z = 0.48 * Math.cos(a);
  stick(tower, slate, [x, 3.26, z], [x, 4, z], 0.04);
}
place(tower, new T.ConeGeometry(0.74, 0.66, 28), red, 0, 4.37, 0);
ball(tower, yellow, 0, 4.78, 0, 0.13);
const cableY = (x) => 3.27 + 0.037 * x * x;
for (const x of [-6.32, 4.6]) {
  const height = cableY(x);
  stick(fixed, wood, [x, 0, 1], [x, height + 0.13, 1], 0.105);
  box(fixed, slate, x, height, 1, 0.54, 0.24, 0.39);
  ball(fixed, red, x, height + 0.22, 1, 0.145);
}
for (let i = 0; i < 42; i++) {
  const x = -6.32 + i * 0.26;
  stick(
    fixed,
    slate,
    [x, cableY(x), 1],
    [x + 0.26, cableY(x + 0.26), 1],
    0.032,
  );
}
// Keep repeated clay shapes indexed, sharing one instance buffer per shape.
if (renderer) {
  fixed.updateMatrixWorld(true);
  const pieces = [];
  const batches = new Map([
    [oval, []],
    [cylinder, []],
  ]);
  fixed.traverse((obj) => {
    if (!obj.isMesh) return;
    if (batches.has(obj.geometry)) {
      batches.get(obj.geometry).push(obj);
      return;
    }
    const geometry = obj.geometry.index
      ? obj.geometry.toNonIndexed()
      : obj.geometry.clone();
    geometry.applyMatrix4(obj.matrixWorld);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      obj.material.color.toArray(colors, i);
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    pieces.push(geometry);
  });
  for (const [shape, items] of batches) {
    const batch = new T.InstancedMesh(
      shape,
      new T.MeshStandardMaterial({ roughness: 1 }),
      items.length,
    );
    items.forEach((item, i) => {
      batch.setMatrixAt(i, item.matrixWorld);
      batch.setColorAt(i, item.material.color);
    });
    batch.castShadow = batch.receiveShadow = true;
    landscape.add(batch);
  }
  const terrain = new T.Mesh(
    mergeGeometries(pieces),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  terrain.castShadow = terrain.receiveShadow = true;
  scene.remove(fixed);
  landscape.add(terrain);
  pieces.length = 0;
  fixed.clear();
}
const parcel = group(),
  sun = group(scene, 2.37, 5.05, -3);
const disk = ball(sun, yellow, 0, 0, 0, 0.88);
disk.material = new T.MeshBasicMaterial({ color: 0xffc444 });
disk.castShadow = false;
for (let i = 0; i < 10; i++) {
  const a = (Math.PI * i) / 5;
  const ray = ball(
    sun,
    yellow,
    1.11 * Math.sin(a),
    1.11 * Math.cos(a),
    0,
    0.04,
    0.115,
    0.05,
  );
  ray.rotation.z = -a;
  ray.material = disk.material;
  ray.castShadow = false;
}
const cloud = group(scene, -3.48, 5.61, -1.4);
for (const [x, y, r] of [
  [-1, 0, 0.46],
  [-0.51, 0.05, 0.63],
  [0.05, 0.26, 0.81],
  [0.7, 0.12, 0.58],
  [1, 0.02, 0.4],
])
  ball(cloud, 0xfffafa, x, y, 0, r, r * 0.8, r);
ball(cloud, 0xfffafa, 0, -0.12, 0.1, 1.29, 0.37, 0.45);
box(parcel, yellow, 0, -0.83, 0, 1.23, 0.98, 0.83, 0.15);
box(parcel, 0xffefaf, 0, -0.83, 0, 1.26, 0.19, 0.86, 0.06);
box(parcel, 0xffefaf, 0, -0.83, 0, 0.2, 1, 0.86, 0.06);
box(parcel, slate, 0, -0.045, 0, 0.56, 0.22, 0.43);
stick(parcel, slate, [0, -0.08, 0], [0, -0.52, 0], 0.058);
for (const x of [-0.32, 0.32]) ball(parcel, slate, x, -0.64, 0.42, 0.048);
function moveParcel(x) {
  x = clamp(x, -5.48, 4.45);
  parcel.position.set(x, cableY(x), 1);
  parcel.rotation.z = 0.045 * x;
}
moveParcel(-1.4);
const sky = document.querySelector("#valley");
let level = 0.88,
  night = false,
  zenith,
  horizon;
function daylight(amount) {
  level = clamp(amount, 0, 1);
  night = document.documentElement.hasAttribute("data-night");
  sun.position.set(0.8 + level * 1.85, 3.29 + level * 2.08, -3);
  disk.material.color
    .set(night ? 0xc3dfff : 0xff6340)
    .lerp(new T.Color(night ? 0xfffae2 : 0xffdc50), level);
  for (const ray of sun.children) ray.visible = ray === disk || !night;
  zenith = new T.Color(night ? 0x050819 : 0x443a7c)
    .lerp(new T.Color(night ? 0x192654 : 0x9cd7f5), level)
    .getStyle();
  horizon = new T.Color(night ? 0x293457 : 0xffb18b)
    .lerp(new T.Color(night ? 0x8379a8 : 0xfdf5d5), level)
    .getStyle();
  sky.style.background = "linear-gradient(" + zenith + "," + horizon + " 68%)";
  light.color.set(night ? 0x95bcff : 0xffedcc);
  light.intensity = night ? 0.25 + level * 0.9 : 0.32 + level * 2.06;
  ambient.intensity = night ? 0.26 + level * 0.56 : 0.65 + level * 1.29;
  ambient.color
    .set(night ? 0x8599ed : 0xacc4ff)
    .lerp(new T.Color(night ? 0xb1cdff : 0xfff5ed), level);
  scene.fog.color
    .set(night ? 0x192449 : 0xf5a486)
    .lerp(new T.Color(night ? 0x565580 : 0xffeadf), level);
}
daylight(level);
window.addEventListener("themechange", () => {
  restore();
  daylight(level);
  draw(true);
});
const flowers = [];
const project = new T.Vector3();
function screen(obj, offset = 0) {
  project.set(0, offset, 0);
  obj.localToWorld(project);
  project.project(camera);
  return [
    ((project.x + 1) * canvas.clientWidth) / 2,
    ((1 - project.y) * canvas.clientHeight) / 2,
  ];
}
const overlay = byId("lights"),
  ink = overlay.getContext("2d");
let angle = -2.95,
  beacon = false;
function illuminate() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    u = w / (camera.right * 2);
  ink.setTransform(overlay.width / w, 0, 0, overlay.height / h, 0, 0);
  ink.clearRect(0, 0, w, h);
  if (night) {
    ink.fillStyle = "#fff9dc";
    const [cx, cy] = screen(cloud),
      [sx, sy] = screen(sun);
    for (let i = 1; i < 55; i++) {
      const x = ((i * 0.618) % 1) * w,
        y = ((i * i * 0.137) % 1) * h * 0.135;
      if (
        Math.hypot(cx - x, cy - y) < 1.55 * u ||
        Math.hypot(sx - x, sy - y) < u
      )
        continue;
      ink.beginPath();
      ink.arc(x, y, 0.4 + (i % 4) * 0.28, 0, Math.PI * 2);
      ink.fill();
    }
  }
  if (!(night || beacon)) return;
  const [x, y] = screen(tower, 3.6);
  ink.save();
  ink.translate(x, y);
  ink.rotate(angle);
  const beam = ink.createLinearGradient(0, 0, 10 * u, 0);
  beam.addColorStop(0, "#fff1aac9");
  beam.addColorStop(1, "#fff1aa00");
  ink.fillStyle = beam;
  ink.beginPath();
  ink.moveTo(0, -0.22 * u);
  ink.lineTo(10 * u, -2 * u);
  ink.lineTo(10 * u, 2 * u);
  ink.lineTo(0, 0.22 * u);
  ink.fill();
  ink.restore();
  for (const [obj, offset, r] of [
    [tower, 3.6, 1.2],
    [house, 0.78, 0.65],
  ]) {
    let [a, b] = screen(obj, offset);
    if (obj === house) {
      a += 0.66 * u;
      b += 0.17 * u;
    }
    const glow = ink.createRadialGradient(a, b, 0, a, b, r * u);
    glow.addColorStop(0, "#ffed9c");
    glow.addColorStop(1, "#ffbb4400");
    ink.fillStyle = glow;
    ink.fillRect(a - r * u, b - r * u, 2 * r * u, 2 * r * u);
  }
}
function draw(shadows = false) {
  illuminate();
  if (!renderer) {
    paintLayer(canvas, image, camera, screen, {
      level,
      night,
      sun,
      cloud,
      parcel,
      drops,
      flowers,
    });
    return;
  }
  if (shadows) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
}
let width, height;
function size() {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h || (width === w && height === h)) return;
  restore();
  width = w;
  height = h;
  overlay.width = w * 2;
  overlay.height = h * 2;
  if (renderer) renderer.setSize(w, h, false);
  else {
    canvas.width = w * 2;
    canvas.height = h * 2;
  }
  const wide = Math.max(17.4, (w / h) * 10.15);
  const high = (wide * h) / w;
  camera.left = -wide / 2;
  camera.right = wide / 2;
  camera.top = high / 2;
  camera.bottom = -high / 2;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  draw(true);
}
const drops = group();
for (let i = 0; i < 28; i++)
  ball(
    drops,
    0x589fdb,
    (random() - 0.5) * 2.4,
    0,
    0,
    0.035,
    0.14,
    0.035,
  ).castShadow = false;
drops.visible = false;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let pending = 0,
  shadows = false,
  breeze = null,
  flight = null,
  rainStart = null,
  drag = null;
// While objects move, keep the lit terrain on a separate layer.
const backdrop = document.createElement("canvas");
backdrop.className = "backdrop";
backdrop.setAttribute("aria-hidden", "true");
canvas.before(backdrop);
let cached = false;
function prepareBackdrop() {
  if (!renderer || cached) return;
  backdrop.width = canvas.width;
  backdrop.height = canvas.height;
  const moving = [cloud, sun, parcel, drops, ...flowers];
  const visible = moving.map((obj) => obj.visible);
  moving.forEach((obj) => (obj.visible = false));
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  backdrop.getContext("2d").drawImage(canvas, 0, 0);
  moving.forEach((obj, i) => (obj.visible = visible[i]));
  landscape.visible = false;
  cached = true;
}
function restore() {
  if (!cached) return;
  landscape.visible = true;
  cached = false;
  backdrop.width = 1;
  shadows = true;
}
function schedule() {
  if (!pending) pending = requestAnimationFrame(frame);
}
function frame(now) {
  pending = 0;
  if (flight) {
    const t = reduced.matches ? 1 : clamp((now - flight.start) / 850, 0, 1);
    moveParcel(T.MathUtils.lerp(flight.from, flight.to, t * t * (3 - 2 * t)));
    parcel.rotation.z += 0.16 * Math.sin(t * 2 * Math.PI);
    if (t === 1) {
      if (flight.to > 0) deliver();
      else message.textContent = "Back at the cottage. Ready to send.";
      flight = null;
    }
  }
  if (breeze) {
    const t = reduced.matches ? 1 : clamp((now - breeze.start) / 650, 0, 1);
    cloud.position.x = T.MathUtils.lerp(
      breeze.from,
      breeze.to,
      t * t * (3 - 2 * t),
    );
    if (t === 1) {
      breeze = null;
      rain();
    }
  }
  if (rainStart !== null) {
    const elapsed = Math.max(0, now - rainStart);
    drops.visible = elapsed < 1150 && !reduced.matches;
    if (!drops.visible) rainStart = null;
    else
      drops.children.forEach(
        (drop, i) =>
          (drop.position.y = 4.94 - ((elapsed * 0.006 + i * 0.61) % 4.5)),
      );
  }
  let growing = false;
  for (const flower of flowers) {
    const t = reduced.matches
      ? 1
      : clamp((now - flower.userData.start) / 400, 0, 1);
    flower.scale.setScalar(
      1.18 * (1 + (t - 1) ** 3 * 2.6 + (t - 1) ** 2 * 1.6),
    );
    if (t < 1) growing = true;
  }
  const animating = breeze || flight || rainStart !== null || growing;
  if (drag?.name === "sun" || (!drag && !animating)) restore();
  else prepareBackdrop();
  draw(shadows && !cached);
  shadows = false;
  if (animating) schedule();
}
function plant(x, z) {
  if (flowers.length >= 32) scene.remove(flowers.shift());
  const flower = sprout(scene, x, z, 1.18);
  flower.userData.start = performance.now();
  flowers.push(flower);
  shadows = true;
}
function rain() {
  const x = cloud.position.x;
  for (let i = 0; i < 3; i++) plant(x + i * 0.47 - 0.47, 1.6 + random() * 0.7);
  drops.position.set(x, 0, 0);
  rainStart = performance.now();
  message.textContent = "Rain brought three new flowers.";
  schedule();
}
let delivered = 0;
function deliver() {
  moveParcel(4.45);
  byId("letter").hidden = false;
  byId("postmark").textContent = String(++delivered + 1).padStart(2, "0");
  for (let i = 0; i < 4; i++) plant(4.4 + i * 0.35, 2 + 0.45 * Math.sin(i));
  message.textContent = "Delivered. Tap the parcel to send it back.";
}
function send(to) {
  flight = { from: parcel.position.x, to, start: performance.now() };
  message.textContent =
    to > 0 ? "Next stop, the lighthouse." : "Returning to the cottage.";
  schedule();
}
const pointer = new T.Vector2(),
  caster = new T.Raycaster();
const targets = [
  ["parcel", parcel, -0.8, 1],
  ["sun", sun, 0, 1],
  ["cloud", cloud, 0, 1.35],
  ["tower", tower, 3.6, 0.88],
];
function locate(e) {
  const b = canvas.getBoundingClientRect(),
    x = e.clientX - b.left,
    y = e.clientY - b.top;
  pointer.set((2 * x) / b.width - 1, 1 - (2 * y) / b.height);
  let nearest = Infinity,
    name = "grass";
  for (const [key, obj, offset, radius] of targets) {
    const [cx, cy] = screen(obj, offset);
    const distance = Math.hypot(x - cx, y - cy);
    if (
      distance < nearest &&
      distance < Math.max(23, (radius * b.width) / (camera.right * 2))
    ) {
      nearest = distance;
      name = key;
    }
  }
  return name;
}
function paint(e) {
  if (
    drag.last &&
    Math.hypot(e.clientX - drag.last.x, e.clientY - drag.last.y) <
      Math.max(10, width * 0.018)
  )
    return;
  caster.setFromCamera(pointer, camera);
  const hit = caster.intersectObject(ground)[0];
  if (!hit) {
    if (!drag.last) {
      drag.name = "sky";
      drag.destination = clamp(pointer.x * camera.right, -6, 6);
      breeze = null;
      message.textContent = "Release to call the rain cloud here.";
    }
    return;
  }
  plant(hit.point.x, hit.point.z);
  drag.last = { x: e.clientX, y: e.clientY };
  message.textContent = "A new flower on the hillside.";
  schedule();
}
function aim(direction) {
  beacon = true;
  angle = direction;
  message.textContent = "Beacon lit. Drag from the lantern to aim.";
  illuminate();
}
canvas.addEventListener("pointerdown", (e) => {
  if (drag || !e.isPrimary || e.button !== 0) return;
  const name = locate(e);
  drag = {
    name,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    level,
    from: name === "parcel" ? parcel.position.x : cloud.position.x,
  };
  if (name === "parcel") flight = null;
  if (name === "cloud") breeze = null;
  canvas.setPointerCapture(e.pointerId);
  canvas.style.cursor = "grabbing";
  message.textContent = {
    parcel: "Slide along the cable or tap to send.",
    sun: "Drag up to brighten the sky.",
    cloud: "Release to water the hillside.",
    tower: "Drag to aim the beacon.",
    grass: "Brush the hillside to plant flowers.",
  }[name];
  if (name === "grass") paint(e);
});
function move(e) {
  if (!e.isPrimary) return;
  if (!drag) {
    canvas.style.cursor = locate(e) === "grass" ? "crosshair" : "grab";
    return;
  }
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  drag.moved = true;
  const delta = (dx * camera.right * 2) / width;
  switch (drag.name) {
    case "tower": {
      const [x, y] = screen(tower, 3.6),
        b = canvas.getBoundingClientRect();
      aim(Math.atan2(e.clientY - b.top - y, e.clientX - b.left - x));
      return;
    }
    case "sky":
      locate(e);
      drag.destination = clamp(pointer.x * camera.right, -6, 6);
      return;
    case "grass":
      locate(e);
      paint(e);
      return;
    case "parcel":
      moveParcel(drag.from + delta);
      break;
    case "cloud":
      cloud.position.x = clamp(drag.from + delta, -6, 6);
      break;
    case "sun":
      daylight(drag.level - (dy * camera.top) / height);
      break;
  }
  schedule();
}
canvas.addEventListener("pointermove", move);
function end(e) {
  if (e.pointerId !== drag?.id) return;
  if (e.type === "pointerup") {
    move(e);
    const { name, moved } = drag;
    if (name === "parcel") {
      if (!moved) send(parcel.position.x > 3.85 ? -5.48 : 4.45);
      else if (parcel.position.x > 3.85) deliver();
      else message.textContent = "Tap to finish the journey.";
    }
    if (name === "sky") {
      breeze = {
        start: performance.now(),
        from: cloud.position.x,
        to: drag.destination,
      };
    }
    if (name === "cloud") rain();
    if (name === "tower" && !moved) aim(angle + 0.65);
    if (name === "sun") {
      if (!moved) daylight(level > 0.5 ? 0.12 : 0.94);
      message.textContent = night
        ? "Moonlight in the valley."
        : level > 0.5
          ? "Daylight in the valley."
          : "Evening in the valley.";
    }
  }
  drag = null;
  canvas.style.cursor = "crosshair";
  shadows = true;
  schedule();
}
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  canvas.addEventListener(type, end);
function reset() {
  breeze = flight = rainStart = null;
  drops.visible = false;
  for (const f of flowers) scene.remove(f);
  flowers.length = 0;
  moveParcel(-1.4);
  cloud.position.x = -3.48;
  daylight(0.88);
  beacon = false;
  angle = -2.95;
  delivered = 0;
  byId("letter").hidden = true;
  byId("postmark").textContent = "01";
  message.textContent = "Send the yellow parcel to the lighthouse.";
  shadows = true;
  schedule();
}
byId("reset").onclick = reset;
canvas.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || drag) return;
  const key = e.key.toLowerCase();
  if (!["a", "d", "w", "s", "r", "f", "p", "b", "home"].includes(key)) return;
  e.preventDefault();
  if (key === "home") return reset();
  if (key === "b") return aim(angle + 0.65);
  if (key === "p") return send(e.shiftKey ? -5.48 : 4.45);
  if (key === "r") {
    breeze = null;
    return rain();
  }
  if (key === "a" || key === "d") {
    flight = null;
    const before = parcel.position.x;
    moveParcel(before + (key === "a" ? -0.55 : 0.55));
    if (before <= 3.85 && parcel.position.x > 3.85) deliver();
    shadows = true;
  }
  if (key === "f") {
    plant(random() * 6 - 3, 2);
    message.textContent = "A new flower on the hillside.";
  }
  if (key === "w" || key === "s") {
    restore();
    daylight(level + (key === "w" ? 0.1 : -0.1));
  }
  schedule();
});
byId("save").onclick = () => {
  restore();
  draw(true);
  const paper = document.createElement("canvas");
  paper.width = canvas.width;
  paper.height = canvas.height;
  const ctx = paper.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, paper.height * 0.68);
  gradient.addColorStop(0, zenith);
  gradient.addColorStop(1, horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.drawImage(canvas, 0, 0);
  ctx.drawImage(overlay, 0, 0, paper.width, paper.height);
  const link = document.createElement("a");
  link.download = "valley-post.png";
  link.href = paper.toDataURL();
  link.click();
};
new ResizeObserver(size).observe(canvas);
size();
if (renderer) canvas.dataset.ready = "true";
else {
  image.onload = () => {
    draw();
    canvas.dataset.ready = "true";
  };
  image.src = "hills.webp";
}
canvas.addEventListener("webglcontextrestored", () =>
  requestAnimationFrame(() => draw(true)),
);
