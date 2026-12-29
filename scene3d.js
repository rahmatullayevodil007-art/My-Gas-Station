(function () {
"use strict";
const host = document.getElementById("scene3d");
const THREE = window.THREE;
if (!host || !THREE) {
  console.error("Three.js did not load. Check the CDN connection.");
  return;
}
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9cbd2);
scene.fog = new THREE.Fog(0xb9cbd2, 54, 130);

const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 300);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf5ff, 0x72866d, 2.15));
const sun = new THREE.DirectionalLight(0xffe5c2, 2.8);
sun.position.set(-24, 38, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -45;
sun.shadow.camera.right = 45;
sun.shadow.camera.top = 45;
sun.shadow.camera.bottom = -45;
sun.shadow.bias = -0.0002;
scene.add(sun);
scene.add(new THREE.AmbientLight(0xffffff, 0.28));

const ground = new THREE.Group();
const fixed = new THREE.Group();
const serviceGroup = new THREE.Group();
const vehicleGroup = new THREE.Group();
const staffGroup = new THREE.Group();
scene.add(ground, fixed, serviceGroup, vehicleGroup, staffGroup);

const materialCache = new Map();
function material(color, roughness, metalness) {
  const r = roughness === undefined ? 0.84 : roughness;
  const m = metalness || 0;
  const key = String(color) + ":" + r + ":" + m;
  if (!materialCache.has(key)) materialCache.set(key, new THREE.MeshStandardMaterial({ color: color, roughness: r, metalness: m }));
  return materialCache.get(key);
}
function box(parent, w, h, d, x, y, z, color, roughness) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color, roughness));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function plane(parent, w, d, x, y, z, color) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material(color, 1));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, top, bottom, h, x, y, z, color, segments) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, segments || 14), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function sphere(parent, radius, x, y, z, color) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function sign(text, background, foreground) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = background;
  g.beginPath(); g.roundRect(3, 3, 506, 122, 16); g.fill();
  g.fillStyle = foreground;
  g.font = "bold 47px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 66, 470);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false }));
  sprite.scale.set(5, 1.25, 1);
  return sprite;
}

function makeTree(x, z, size) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  ground.add(group);
  cylinder(group, 0.13, 0.2, 1.0, 0, 0.5, 0, 0x806348, 8);
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), material(0x4e8c5b));
  crown.position.y = 1.55 * size;
  crown.scale.set(0.82 * size, 1.05 * size, 0.82 * size);
  crown.castShadow = true;
  group.add(crown);
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), material(0x72af72));
  top.position.set(-0.3 * size, 2.05 * size, 0.16 * size);
  top.scale.setScalar(size);
  top.castShadow = true;
  group.add(top);
}
function makeLamp(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  ground.add(g);
  cylinder(g, 0.07, 0.12, 4.1, 0, 2.05, 0, 0x536164, 10);
  box(g, 1.1, 0.11, 0.15, 0.48, 4.02, 0, 0x536164);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.3), new THREE.MeshStandardMaterial({ color: 0xfff2ca, emissive: 0xffd98c, emissiveIntensity: 1.5 }));
  bulb.position.set(0.8, 3.94, 0);
  g.add(bulb);
}
function makeStore() {
  const g = new THREE.Group();
  g.position.set(-17, 0, -5);
  fixed.add(g);
  box(g, 9, 4.2, 6, 0, 2.1, 0, 0xe8e8d9);
  box(g, 9.5, 0.34, 6.5, 0, 4.25, 0, 0x3e7156);
  box(g, 9.6, 0.25, 0.4, 0, 3.98, 3.1, 0xd49c5b);
  box(g, 2.8, 2.1, 0.14, -2.45, 2.15, 3.08, 0x75aeb8, 0.35);
  box(g, 2.6, 2.1, 0.14, 0.7, 2.15, 3.08, 0x75aeb8, 0.35);
  box(g, 1.05, 2.35, 0.17, 3.65, 1.35, 3.08, 0x51765d);
  box(g, 10, 0.16, 7, 0, 4.48, 0, 0x9fb29a);
  const board = sign("MY GAS", "#285b46", "#f0f8e8");
  board.position.set(0, 5.08, 3.35);
  board.scale.set(4.8, 1, 1);
  g.add(board);
  // Front windows and a lit entrance make the building read clearly at an angle.
  box(g, 2.65, 0.09, 0.12, -2.45, 1.02, 3.18, 0xeaf1df);
  box(g, 2.45, 0.09, 0.12, 0.7, 1.02, 3.18, 0xeaf1df);
}
function makeCanopy() {
  const g = new THREE.Group();
  g.position.set(2, 0, -1);
  fixed.add(g);
  for (const x of [-9, 0, 9]) {
    for (const z of [-5, 5]) {
      box(g, 0.35, 5, 0.35, x, 2.5, z, 0xe7e8db);
      box(g, 0.6, 0.17, 0.6, x, 5, z, 0x718176);
    }
  }
  box(g, 21, 0.62, 12, 0, 5.38, 0, 0xe8e9db);
  box(g, 21, 0.32, 0.46, 0, 5.06, 5.85, 0xc68b52);
  box(g, 21, 0.3, 0.46, 0, 5.06, -5.85, 0x528364);
  const board = sign("FRESH FUEL  •  24/7", "#2e634a", "#f7f5e4");
  board.position.set(0, 5.85, 6.1);
  board.scale.set(7, 1, 1);
  g.add(board);
}
function makePump(x, z, n, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  box(g, 1.35, 0.22, 1.15, 0, 0.12, 0, 0x566b62);
  box(g, 1.05, 1.85, 0.78, 0, 1.13, 0, 0xf0f0e7);
  box(g, 0.89, 0.62, 0.08, 0, 1.52, 0.42, 0x263e48);
  box(g, 0.78, 0.14, 0.05, 0, 1.94, 0.47, 0x8de2a3);
  box(g, 0.88, 0.34, 0.08, 0, 0.72, 0.43, 0x728e78);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.48, 1.62, 0.36),
    new THREE.Vector3(0.93, 1.65, 0.42),
    new THREE.Vector3(1, 0.65, 0.42),
    new THREE.Vector3(0.72, 0.64, 0.49)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.045, 7, false), material(0x252f32)));
  const nozzle = box(g, 0.13, 0.32, 0.12, 0.71, 0.77, 0.49, 0x3b484a);
  nozzle.rotation.z = -0.18;
  const badge = sign("№ " + n, "#2a4650", "#b1eac0");
  badge.position.set(0, 1.56, 0.53);
  badge.scale.set(0.7, 0.22, 1);
  g.add(badge);
  return g;
}
function makeService(kind, x, z) {
  const palette = {
    shop: [0xe5e5d4, 0x386e54, "МАГАЗИН"],
    coffee: [0xd7b98f, 0x805d41, "COFFEE"],
    wash: [0xbadbe0, 0x3a8ba7, "АВТОМОЙКА"],
    tire: [0x9eada9, 0x47565b, "ШИНОМОНТАЖ"],
    detail: [0xd9d4e8, 0x78659d, "DETAILING"],
    ev: [0xa8d9cc, 0x307d75, "EV CHARGE"]
  };
  const p = palette[kind];
  if (!p) return;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  serviceGroup.add(g);
  box(g, 5.6, 2.8, 4.5, 0, 1.4, 0, p[0]);
  box(g, 5.9, 0.32, 4.8, 0, 2.9, 0, p[1]);
  box(g, 1.25, 1.6, 0.12, 0, 0.85, 2.27, 0x79aab1, 0.35);
  const board = sign(p[2], "#284e43", "#f5f4e5");
  board.position.set(0, 3.36, 2.34);
  board.scale.set(3.35, 0.65, 1);
  g.add(board);
}
function makeRival() {
  const g = new THREE.Group();
  g.position.set(32, 0, -5);
  serviceGroup.add(g);
  plane(g, 13, 19, 0, 0.01, 0, 0x9aa88e);
  box(g, 9, 3.8, 5, 0, 1.9, 0, 0xd8ddd3);
  box(g, 9.5, 0.35, 5.4, 0, 3.9, 0, 0x4b7054);
  const board = sign("RIVAL GAS", "#4b4558", "#f3e3cf");
  board.position.set(0, 4.75, 2.7);
  board.scale.set(4, 0.8, 1);
  g.add(board);
}
function makePerson(role, index) {
  const g = new THREE.Group();
  const shirt = role === "manager" ? 0x3d5778 : role === "buyer" ? 0x9c7547 : 0x478d62;
  cylinder(g, 0.29, 0.34, 0.92, 0, 0.75, 0, shirt, 10);
  sphere(g, 0.23, 0, 1.35, 0, 0xd3ac8e);
  const cap = sphere(g, 0.26, 0, 1.54, 0, role === "manager" ? 0x344864 : 0x517b57);
  cap.scale.y = 0.42;
  box(g, 0.14, 0.55, 0.14, -0.32, 0.75, 0, shirt);
  box(g, 0.14, 0.55, 0.14, 0.32, 0.75, 0, shirt);
  cylinder(g, 0.085, 0.085, 0.37, -0.32, 0.28, 0, 0x344047, 8);
  cylinder(g, 0.085, 0.085, 0.37, 0.32, 0.28, 0, 0x344047, 8);
  g.position.set(-14 + index * 2.1, 0, 3 + (index % 2) * 1.4);
  g.userData.phase = index * 1.8;
  staffGroup.add(g);
}
function makeCar(type) {
  const colors = [0xd75d50, 0x4c83bd, 0xe0a94b, 0x8172b7, 0x55a181, 0xcbd4d8, 0x398c96];
  const group = new THREE.Group();
  const color = colors[type % colors.length];
  box(group, 1.72, 0.58, 3.15, 0, 0.68, 0, color, 0.48);
  box(group, 1.48, 0.73, 1.82, 0, 1.2, -0.16, type === 6 ? 0x2c484b : 0x91b7bd, 0.32);
  box(group, 1.55, 0.13, 1.5, 0, 1.58, -0.16, color, 0.5);
  for (const x of [-0.92, 0.92]) {
    for (const z of [-0.97, 0.95]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 16), material(0x20282d));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.4, z);
      wheel.castShadow = true;
      group.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.21, 12), material(0xa8b3b4));
      hub.rotation.z = Math.PI / 2;
      hub.position.set(x, 0.4, z);
      group.add(hub);
    }
  }
  for (const x of [-0.55, 0.55]) {
    box(group, 0.3, 0.14, 0.05, x, 0.69, 1.58, 0xf1e5bf);
    box(group, 0.28, 0.13, 0.05, x, 0.67, -1.58, 0xc54c42);
  }
  group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return group;
}

// Site, forecourt, access road and road markings.
plane(ground, 105, 82, 0, -0.32, 0, 0x8eaa83);
plane(ground, 105, 11, 0, -0.18, 23, 0x535e62);
for (let x = -50; x < 51; x += 8) box(ground, 4, 0.025, 0.12, x, -0.1, 23, 0xe7dfbd);
plane(ground, 49, 38, 0, -0.12, 1, 0x747c7b);
box(ground, 48, 0.13, 0.38, 0, -0.01, 19, 0xe9e1c9);
for (let i = 0; i < 7; i++) {
  const x = -15 + i * 5;
  plane(ground, 4.4, 0.1, x, -0.04, 14, 0xa0b29d);
  box(ground, 0.1, 0.035, 5, x - 2.1, -0.015, 14, 0xeae2ca);
}
[[-25,-13,1],[-28,0,.9],[-23,14,1.1],[24,-14,1],[29,0,.9],[26,15,1.1],[-8,-20,.85],[8,-20,.9],[19,19,.8]].forEach(v => makeTree(v[0], v[1], v[2]));
[-32, 32].forEach(x => [-11, 11].forEach(z => makeLamp(x, z)));
makeStore();
makeCanopy();

const pumpPositions = [-7, -2.3, 2.3, 7];
const pumpGroups = pumpPositions.map((x, i) => makePump(x, -1, i + 1, fixed));
const vehicleMap = new Map();
let lastBuildingKey = "", lastStaffKey = "";

function rebuildBuildings(data) {
  while (serviceGroup.children.length) serviceGroup.remove(serviceGroup.children[0]);
  const spots = { shop: [-19,8], coffee: [-11,14], wash: [18,8], tire: [21,-6], detail: [14,-13], ev: [0,18] };
  data.buildings.forEach(id => { if (spots[id]) makeService(id, spots[id][0], spots[id][1]); });
  if (data.expanded) {
    plane(serviceGroup, 18, 22, 31, -0.15, 1, 0xaabd9f);
    for (let i = 0; i < 3; i++) box(serviceGroup, 5, 0.05, 5, 26 + i * 5, -0.05, 6, 0x8d9e89);
  }
  if (data.rival) makeRival();
}
function rebuildStaff(data) {
  while (staffGroup.children.length) staffGroup.remove(staffGroup.children[0]);
  data.staff.forEach((role, i) => makePerson(role, i));
}
function updateVehicles(data) {
  const wanted = new Set(data.customers.map(c => String(c.id)));
  for (const [id, group] of vehicleMap) {
    if (!wanted.has(id)) {
      vehicleGroup.remove(group);
      vehicleMap.delete(id);
    }
  }
  data.customers.forEach(c => {
    const id = String(c.id);
    let group = vehicleMap.get(id);
    if (!group) {
      group = makeCar(c.car);
      group.position.set(-28, 0, 20);
      vehicleGroup.add(group);
      vehicleMap.set(id, group);
    }
    let x, z;
    if (c.status === "fueling" || c.status === "ready") {
      x = pumpPositions[Math.max(0, Math.min(3, c.pump || 0))];
      z = 2.7;
    } else {
      const index = data.customers.filter(v => v.status === "waiting").findIndex(v => v.id === c.id);
      x = -14 + index * 4.7;
      z = 14.3;
    }
    group.userData.targetX = x;
    group.userData.targetZ = z;
    group.userData.customerId = c.id;
    group.userData.selected = data.selected === c.id;
  });
}
function update(data) {
  if (!data) return;
  const buildingKey = [data.pumps, data.buildings.join(","), data.expanded, data.rival].join("|");
  if (buildingKey !== lastBuildingKey) {
    lastBuildingKey = buildingKey;
    rebuildBuildings(data);
  }
  const staffKey = data.staff.join("|");
  if (staffKey !== lastStaffKey) {
    lastStaffKey = staffKey;
    rebuildStaff(data);
  }
  pumpGroups.forEach((pump, i) => { pump.visible = i < data.pumps; });
  updateVehicles(data);
}

let theta = 0.68, phi = 0.82, radius = 50;
const target = new THREE.Vector3(0, 0, 2);
function placeCamera() {
  camera.position.set(
    target.x + radius * Math.sin(phi) * Math.sin(theta),
    target.y + radius * Math.cos(phi),
    target.z + radius * Math.sin(phi) * Math.cos(theta)
  );
  camera.lookAt(target);
}
function resize() {
  const width = host.clientWidth || 650;
  const height = host.clientHeight || 380;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();
placeCamera();

let activePointer = null, moved = false;
const pointers = new Map();
let pinchDistance = 0;
host.addEventListener("pointerdown", e => {
  if (e.target.closest(".map-tools")) return;
  host.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) {
    activePointer = { id: e.pointerId, x: e.clientX, y: e.clientY, theta: theta, phi: phi };
    moved = false;
  } else if (pointers.size === 2) {
    const p = Array.from(pointers.values());
    pinchDistance = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    activePointer = null;
  }
});
host.addEventListener("pointermove", e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1 && activePointer && activePointer.id === e.pointerId) {
    const dx = e.clientX - activePointer.x, dy = e.clientY - activePointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    theta = activePointer.theta - dx * 0.006;
    phi = Math.max(0.48, Math.min(1.37, activePointer.phi + dy * 0.004));
    placeCamera();
  } else if (pointers.size === 2) {
    const p = Array.from(pointers.values());
    const distance = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    if (pinchDistance > 0) {
      radius = Math.max(22, Math.min(76, radius * pinchDistance / distance));
      pinchDistance = distance;
      placeCamera();
    }
  }
});
function pointerUp(e) {
  pointers.delete(e.pointerId);
  if (!pointers.size) {
    if (!moved && activePointer) {
      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(vehicleGroup.children, true)[0];
      if (hit) {
        let item = hit.object;
        while (item && item.parent !== vehicleGroup) item = item.parent;
        if (item && item.userData.customerId && window.selectStationCustomer) window.selectStationCustomer(item.userData.customerId);
      }
    }
    activePointer = null;
    moved = false;
  }
  if (pointers.size < 2) pinchDistance = 0;
}
host.addEventListener("pointerup", pointerUp);
host.addEventListener("pointercancel", pointerUp);
host.addEventListener("wheel", e => {
  e.preventDefault();
  radius = Math.max(22, Math.min(76, radius * (e.deltaY > 0 ? 1.08 : 0.92)));
  placeCamera();
}, { passive: false });

window.station3dRenderer = {
  update: update,
  zoomBy: factor => { radius = Math.max(22, Math.min(76, radius * factor)); placeCamera(); },
  resetCamera: () => { theta = 0.68; phi = 0.82; radius = 50; target.set(0, 0, 2); placeCamera(); }
};

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05), elapsed = clock.elapsedTime;
  for (const group of vehicleMap.values()) {
    if (group.userData.targetX === undefined) continue;
    const dx = group.userData.targetX - group.position.x;
    const dz = group.userData.targetZ - group.position.z;
    group.position.x += dx * Math.min(1, dt * 1.25);
    group.position.z += dz * Math.min(1, dt * 1.25);
    if (Math.abs(dx) + Math.abs(dz) > 0.08) group.rotation.y = Math.atan2(dx, dz);
    group.scale.setScalar(group.userData.selected ? 1.045 : 1);
    group.children.forEach(o => {
      if (o.geometry && o.geometry.type === "CylinderGeometry") o.rotation.x += dt * 1.8;
    });
  }
  staffGroup.children.forEach((person, i) => {
    person.position.y = Math.abs(Math.sin(elapsed * 2 + i)) * 0.035;
  });
  renderer.render(scene, camera);
}
if (window.station3dData) update(window.station3dData);
animate();
console.info("Original 3D gas station scene ready.");
})();