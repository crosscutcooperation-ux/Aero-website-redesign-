import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const black = 0x08090b;
const royalBlue = 0x0659f7;
const TAU = Math.PI * 2;
const clamp = (n: number) => T.MathUtils.clamp(n, 0, 1);
const ease = (n: number) => n * n * (3 - 2 * n);

type Edit = { progress: number; time: number };

function palette() {
  return {
    titanium: new T.MeshStandardMaterial({ color: 0x818992, metalness: .92, roughness: .32 }),
    portalBlue: new T.MeshStandardMaterial({ color: 0x145cde, metalness: .66, roughness: .3 }),
    edge: new T.MeshStandardMaterial({ color: 0xd9dee4, metalness: .86, roughness: .23 }),
    charcoal: new T.MeshStandardMaterial({ color: 0x23262a, metalness: .71, roughness: .4 }),
    ceramic: new T.MeshStandardMaterial({ color: 0x13171d, metalness: .56, roughness: .31 }),
    contact: new T.MeshStandardMaterial({ color: 0x6d90bd, metalness: .73, roughness: .26 }),
    flare: new T.MeshBasicMaterial({ color: 0xa2c8ff }),
    board: new T.MeshStandardMaterial({ color: 0x151922, roughness: .59, metalness: .32 }),
  };
}

type Palette = ReturnType<typeof palette>;

function makeBox(parent: T.Object3D, material: T.Material, size: number[], position: number[]) {
  const mesh = new T.Mesh(new T.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.position.set(position[0], position[1], position[2]);
  parent.add(mesh);
  return mesh;
}

function lathe(points: number[][], material: T.Material, angle = 0, length = TAU) {
  const mesh = new T.Mesh(new T.LatheGeometry(points.map(([r, z]) => new T.Vector2(r, z)), 96, angle, length), material);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function halo(radius: number, width: number, color: number, opacity: number, z = 0) {
  const rings = new T.Group();
  for (let layer = 0; layer < 3; layer++) {
    const tube = new T.Mesh(
      new T.TorusGeometry(radius, width * (1 + 1.9 * layer), 6, 112),
      new T.MeshBasicMaterial({ color, transparent: true, opacity: opacity / (1 + layer * layer * 6), blending: T.AdditiveBlending, depthWrite: false }),
    );
    tube.position.z = z;
    rings.add(tube);
  }
  return rings;
}

function makePortal(colors: Palette) {
  const group = new T.Group();
  group.position.y = .65;
  for (let segment = 0; segment < 8; segment++) {
    const angle = segment * TAU / 8;
    const shell = lathe(
      [[2.73, .47], [2.79, .64], [2.91, .72], [3.16, .72], [3.35, .48], [3.4, -.44], [3.25, -.64], [2.94, -.64], [2.74, -.46], [2.73, .47]],
      segment % 4 === 0 ? colors.charcoal : colors.portalBlue, angle + .013, TAU / 8 - .026,
    );
    group.add(shell);
  }
  for (const z of [-.59, -.3, .33, .58]) {
    const ring = new T.Mesh(new T.TorusGeometry(3.02, z > .35 || z < -.35 ? .04 : .028, 8, 112), colors.edge);
    ring.position.z = z;
    group.add(ring);
  }
  group.add(halo(2.77, .031, royalBlue, 1, .36), halo(2.69, .017, royalBlue, .75, -.39));
  for (let rib = 0; rib < 32; rib++) {
    const a = rib * TAU / 32;
    const strut = makeBox(group, rib % 4 === 0 ? colors.edge : colors.charcoal, [.155, .23, 1.26], [3.25 * Math.cos(a), 3.25 * Math.sin(a), 0]);
    strut.rotation.z = a - Math.PI / 2;
    if (rib % 4 === 0) makeBox(group, colors.flare, [.072, .11, .045], [3.19 * Math.cos(a), 3.19 * Math.sin(a), .63]).rotation.z = a;
  }
  return group;
}

function labelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1c2027";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#42464b";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 480);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8eefb";
  ctx.font = '600 104px "Space Grotesk", Arial';
  ctx.fillText("AERO", 256, 258);
  ctx.font = '500 20px "Space Grotesk", Arial';
  ctx.fillStyle = "#a7a9a8";
  ctx.fillText("TECHNOLOGY", 256, 293);
  ctx.font = '500 15px "Space Grotesk", Arial';
  ctx.fillStyle = "#a5b7df";
  ctx.fillText("SYSTEM CORE", 256, 432);
  ctx.fillStyle = "#2169fa";
  ctx.fillRect(242, 117, 28, 4);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function makeBoard(colors: Palette) {
  const board = new T.Group();
  board.position.set(0, -1.72, -18.8);
  board.rotation.y = -.10;
  makeBox(board, colors.board, [14, .19, 15], [0, -.13, 0]);
  makeBox(board, colors.charcoal, [13.94, .15, 14.94], [0, -.28, 0]);
  const total = 30;
  const positions: number[] = [];
  const pulses: T.Vector3[][] = [];
  for (let side = 0; side < 4; side++) {
    for (let lane = 0; lane < total; lane++) {
      const a = side * Math.PI / 2;
      const across = (lane - (total - 1) / 2) * .117;
      const direction = Math.sign(across);
      const stride = 1.47 + Math.abs(across) * .9;
      const spread = across * 2.4;
      const line = [[across, 1.65], [across, stride + 1.35], [spread, stride + 1.35 + Math.abs(spread - across)], [spread, 6.53 - (lane % 4) * .22]];
      if (lane % 3 === 0) line.push([spread + direction * .3, 6.88 - (lane % 4) * .22]);
      const nodes = line.map(([x, z]) => new T.Vector3(x * Math.cos(a) - z * Math.sin(a), .024, x * Math.sin(a) + z * Math.cos(a)));
      for (let i = 0; i < nodes.length - 1; i++) positions.push(...nodes[i].toArray(), ...nodes[i + 1].toArray());
      if (lane % 3 === 0) pulses.push(nodes);
    }
  }
  const traceGeometry = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const lines = new T.LineSegments(traceGeometry, new T.LineBasicMaterial({ color: 0x326bb7, transparent: true, opacity: .68 }));
  board.add(lines);
  const tile = new T.Object3D();
  const caps = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), colors.ceramic, 112);
  const solder = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), colors.contact, 224);
  for (let i = 0; i < 112; i++) {
    const side = i % 4;
    const index = Math.floor(i / 4);
    const x = (index % 7) * .39 + 3.05;
    const z = (Math.floor(index / 7) - 1.5) * .6 + (index % 2) * .12;
    const rotation = side * Math.PI / 2;
    const cx = x * Math.cos(rotation) - z * Math.sin(rotation);
    const cz = x * Math.sin(rotation) + z * Math.cos(rotation);
    tile.rotation.set(0, -rotation, 0);
    tile.position.set(cx, .105, cz);
    tile.scale.set(.25, .16, .18);
    tile.updateMatrix();
    caps.setMatrixAt(i, tile.matrix);
    for (let k = 0; k < 2; k++) {
      tile.position.set(cx + (k - .5) * .32 * Math.cos(rotation), .049, cz + (k - .5) * .32 * Math.sin(rotation));
      tile.scale.set(.115, .056, .22);
      tile.updateMatrix();
      solder.setMatrixAt(i * 2 + k, tile.matrix);
    }
  }
  board.add(caps, solder);
  for (const [x, z] of [[-5, -4], [4.9, 4.5], [4.8, -3.9], [-4.8, 4.1]]) {
    makeBox(board, colors.charcoal, [1.7, .28, 1.24], [x, .16, z]);
    makeBox(board, colors.ceramic, [1.53, .09, 1.11], [x, .34, z]);
  }
  for (const [x, z] of [[-6.6, -7.1], [6.6, -7.1], [-6.6, 7.1], [6.6, 7.1]]) {
    const screw = new T.Mesh(new T.CylinderGeometry(.17, .2, .064, 18), colors.edge);
    screw.position.set(x, .01, z);
    board.add(screw);
    makeBox(board, colors.charcoal, [.18, .016, .035], [x, .048, z]).rotation.y = x * .33;
  }
  const carrier = makeBox(board, colors.contact, [3.43, .1, 3.43], [0, .16, 0]);
  makeBox(board, colors.charcoal, [3.26, .16, 3.26], [0, .27, 0]);
  const underside = new T.Group();
  board.add(underside);
  makeBox(underside, colors.ceramic, [2.79, .13, 2.79], [0, .39, 0]);
  const core = makeBox(underside, colors.contact, [1.54, .12, 1.54], [0, .53, 0]);
  core.rotation.y = Math.PI / 2;
  makeBox(underside, new T.MeshStandardMaterial({ color: 0x154993, emissive: royalBlue, emissiveIntensity: .7, roughness: .31, metalness: .46 }), [1.36, .04, 1.36], [0, .61, 0]);
  const dieRails = new T.Group();
  underside.add(dieRails);
  for (let i = -4; i <= 4; i++) {
    makeBox(dieRails, colors.contact, [1.125, .01, .013], [0, .637, i * .125]);
    makeBox(dieRails, colors.contact, [.013, .01, 1.125], [i * .125, .637, 0]);
  }
  const lid = new T.Group();
  board.add(lid);
  makeBox(lid, colors.edge, [3.02, .12, 3.02], [0, .65, 0]);
  makeBox(lid, colors.charcoal, [2.99, .16, 2.99], [0, .76, 0]);
  const label = labelTexture();
  const plate = new T.Mesh(new T.PlaneGeometry(2.93, 2.93), new T.MeshStandardMaterial({ map: label, roughness: .59, metalness: .42, emissive: 0xffffff, emissiveMap: label, emissiveIntensity: .32 }));
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = .842;
  lid.add(plate);
  const pin = new T.InstancedMesh(new T.BoxGeometry(.046, .047, .18), colors.contact, 112);
  for (let i = 0; i < 112; i++) {
    const a = (i % 4) * Math.PI / 2;
    const x = (Math.floor(i / 4) - 13.5) * .11;
    const z = 1.65;
    tile.position.set(x * Math.cos(a) - z * Math.sin(a), .272, x * Math.sin(a) + z * Math.cos(a));
    tile.rotation.set(0, -a, 0);
    tile.scale.setScalar(1);
    tile.updateMatrix();
    pin.setMatrixAt(i, tile.matrix);
  }
  board.add(pin);
  const signals = new T.InstancedMesh(new T.BoxGeometry(.047, .035, .26), colors.flare, pulses.length);
  signals.frustumCulled = false;
  board.add(signals);

  function animate({ progress, time }: Edit) {
    const explode = Math.sin(ease(clamp((progress - .74) / .26)) * Math.PI / 2);
    lid.position.y = explode * 1.52;
    lid.position.x = explode * -.52;
    lid.position.z = explode * -.69;
    lid.rotation.y = explode * .16;
    underside.position.y = explode * .26;
    carrier.position.y = .16 + explode * .03;
    pulses.forEach((nodes, i) => {
      const phase = ((i * .139 + progress * 7 + time * .11) % 1) * (nodes.length - 1);
      const n = Math.floor(phase);
      const from = nodes[n];
      const to = nodes[n + 1];
      tile.position.copy(from).lerp(to, phase - n);
      tile.position.y += .033;
      tile.rotation.set(0, Math.atan2(to.x - from.x, to.z - from.z), 0);
      tile.updateMatrix();
      signals.setMatrixAt(i, tile.matrix);
    });
    signals.instanceMatrix.needsUpdate = true;
  }
  return { board, animate };
}

function makeFlow(colors: Palette, density: number) {
  const group = new T.Group();
  const lights: { material: T.MeshBasicMaterial; opacity: number; lane: number }[] = [];
  const flight = (z: number, lane: number, offset: T.Vector3) => {
    const u = clamp((z - .2) / 13);
    const out = clamp((-z - .3) / 19);
    const column = (lane % 6 - 2.5) * .43;
    const row = (Math.floor(lane / 6) - .5) * .68;
    return offset.set(
      column * (1 + u * 1.25 + out * 2.6) + u * u * 7.4,
      .65 + row * (1 + u * 3) - out * 2.28 + Math.sin(z * .29 + lane * .41) * (.13 + u * .23),
      z,
    );
  };
  for (let lane = 0; lane < 12; lane++) {
    const points = Array.from({ length: 43 }, (_, i) => flight(17 - i * .86, lane, new T.Vector3()));
    const curve = new T.CatmullRomCurve3(points);
    for (const [radius, opacity] of [[.006, .67], [.019, .10], [.045, .021]]) {
      const light = new T.Mesh(
        new T.TubeGeometry(curve, 74, radius, 7, false),
        new T.MeshBasicMaterial({ color: lane % 4 === 0 ? 0x4597ff : royalBlue, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }),
      );
      group.add(light);
      lights.push({ material: light.material, opacity, lane });
    }
  }
  const fragmentGeometry = new RoundedBoxGeometry(1, 1, 1, 1, .11);
  const fragments = new T.InstancedMesh(fragmentGeometry, colors.titanium, density);
  const sparks = new T.InstancedMesh(new T.BoxGeometry(.024, .024, .31), colors.flare, Math.round(density * .41));
  const chips = new T.InstancedMesh(fragmentGeometry, colors.charcoal, Math.round(density * .42));
  const dummy = new T.Object3D();
  fragments.frustumCulled = sparks.frustumCulled = chips.frustumCulled = false;
  fragments.instanceMatrix.setUsage(T.DynamicDrawUsage);
  sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  chips.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(fragments, sparks, chips);
  let seed = 319;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
  const particles = Array.from({ length: density }, (_, i) => ({
    phase: random(), lane: i % 12, offset: random(), twist: random() * TAU,
    turn: random(), size: .039 + random() ** 2.6 * .198, x: random() * 2 - 1, y: random() * 2 - 1,
  }));
  particles.forEach((_, i) => {
    const gray = .31 + random() * .65;
    fragments.setColorAt(i, new T.Color(gray, gray * .97, gray));
  });

  function animate({ progress, time }: Edit) {
    for (const { material, opacity, lane } of lights) {
      material.opacity = opacity * (.8 + .2 * Math.cos(time * 2.4 - lane * .65));
    }
    particles.forEach((p, i) => {
      const fraction = (p.phase + progress * .91 + time * (.038 + p.turn * .014)) % 1;
      const z = 18 - fraction * 38;
      flight(z, p.lane, dummy.position);
      const loose = clamp((z - 1.2) / 9) ** 1.35;
      dummy.position.x += p.x * (4.8 * loose + .13);
      dummy.position.y += p.y * (2.8 * loose + .14);
      const appear = Math.min(1, fraction * 20, (1 - fraction) * 18);
      const size = p.size * appear;
      dummy.rotation.set(z * .27 + p.twist, z * p.turn * .19, z * .17 + p.twist);
      dummy.scale.set(size * (1 + p.offset), size * .38, size * 1.43);
      dummy.updateMatrix();
      fragments.setMatrixAt(i, dummy.matrix);
      if (i < sparks.count) {
        const sz = 18 - (((p.phase + .22 + progress * 1.18 + time * .08) % 1) * 38);
        flight(sz, p.lane, dummy.position);
        dummy.rotation.set(0, sz > 1 ? .36 : 0, 0);
        dummy.scale.set(.8, .8, .45 + p.offset * 1.7);
        dummy.updateMatrix();
        sparks.setMatrixAt(i, dummy.matrix);
      }
      if (i < chips.count) {
        flight(z - .08, p.lane, dummy.position);
        dummy.position.x += p.x * (7 * loose + .4);
        dummy.position.y += p.y * (4 * loose + .3);
        dummy.rotation.set(z * .31 + p.twist, z * p.turn, z * .11);
        dummy.scale.set(size * 1.9, size * .55, size * 1.8);
        dummy.updateMatrix();
        chips.setMatrixAt(i, dummy.matrix);
      }
    });
    fragments.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = chips.instanceMatrix.needsUpdate = true;
  }

  return { group, animate };
}

const keyframes = [
  { t: 0, eye: [7.7, 2.15, 16.2], aim: [-5.42, .28, -.3], fov: 39 },
  { t: .19, eye: [3.7, 1.64, 10], aim: [-1.18, .63, -.8], fov: 45 },
  { t: .37, eye: [.34, .92, 2.7], aim: [.16, .5, -7.2], fov: 48 },
  { t: .48, eye: [-.13, .71, -3.5], aim: [.05, -1.01, -15.7], fov: 50 },
  { t: .66, eye: [2.4, 3.35, -11.55], aim: [-.16, -1.16, -18.4], fov: 44 },
  { t: .82, eye: [3.5, 3.18, -14.9], aim: [-.22, -.77, -18.9], fov: 43 },
  { t: 1, eye: [4.65, 1.65, -15.12], aim: [-.12, -.36, -19], fov: 43 },
];

function path(values: number[][]) {
  return new T.CatmullRomCurve3(values.map(([x, y, z]) => new T.Vector3(x, y, z)));
}

export function createPortalScene(canvas: HTMLCanvasElement, compact: boolean) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "default" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.2 : 1.55));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.19;
  const scene = new T.Scene();
  scene.background = new T.Color(black);
  scene.fog = new T.FogExp2(black, .044);
  const room = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, .055);
  scene.environment = environment.texture;
  scene.environmentIntensity = .64;
  room.dispose();
  pmrem.dispose();
  const camera = new T.PerspectiveCamera(40, 1, .07, 80);
  const colors = palette();
  const portal = makePortal(colors);
  const chipset = makeBoard(colors);
  const flow = makeFlow(colors, compact ? 154 : 300);
  scene.add(portal, chipset.board, flow.group);

  const bevelLight = new T.DirectionalLight(0xd6e4ff, 2.1);
  bevelLight.position.set(-3, 5.7, 5.4);
  const ambient = new T.HemisphereLight(0xc5cbdd, 0x20395b, 1.02);
  const portalLight = new T.PointLight(royalBlue, 84, 14, 1.8);
  portalLight.position.set(1.8, .66, 2.25);
  const boardLight = new T.PointLight(royalBlue, 73, 11, 2);
  boardLight.position.set(1, 1.9, -17.1);
  scene.add(bevelLight, ambient, portalLight, boardLight);
  const floor = new T.Mesh(new T.PlaneGeometry(110, 102), new T.MeshStandardMaterial({ color: 0x0b0e16, metalness: .58, roughness: .66 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -3.1, -13);
  scene.add(floor);

  const eyes = path(keyframes.map(({ eye }) => eye));
  const aims = path(keyframes.map(({ aim }) => aim));
  const aim = new T.Vector3();
  let width = 0;
  let height = 0;

  function frame(progress: number, seconds: number) {
    const index = Math.max(0, keyframes.findLastIndex(({ t }) => t <= progress) - (progress === 1 ? 1 : 0));
    const previous = keyframes[index];
    const next = keyframes[index + 1];
    const local = clamp((progress - previous.t) / (next.t - previous.t));
    const p = (index + local) / (keyframes.length - 1);
    eyes.getPoint(p, camera.position);
    aims.getPoint(p, aim);
    if (camera.aspect < .92) {
      const opening = 1 - ease(clamp(progress / .29));
      const macro = ease(clamp((progress - .59) / .27));
      aim.x = T.MathUtils.lerp(aim.x, .03, opening * .97);
      aim.y -= 2.6 * opening + 1.36 * macro;
      camera.position.z += 1.8 * opening + 1.45 * macro;
      camera.position.x += .8 * macro;
    }
    camera.lookAt(aim);
    camera.fov = T.MathUtils.lerp(previous.fov, next.fov, local) + (camera.aspect < .92 ? 12 : 0);
    camera.updateProjectionMatrix();
    const state = { progress, time: seconds };
    portal.visible = progress < .55;
    flow.group.visible = progress < .69;
    chipset.board.visible = progress > .4;
    if (flow.group.visible) flow.animate(state);
    if (chipset.board.visible) chipset.animate(state);
    renderer.render(scene, camera);
  }

  function size(w: number, h: number) {
    if (!w || !h || (width === w && height === h)) return;
    width = w;
    height = h;
    camera.aspect = w / h;
    renderer.setSize(w, h, false);
  }

  function dispose() {
    const geometries = new Set<T.BufferGeometry>();
    const materials = new Set<T.Material>();
    scene.traverse((object) => {
      if (object instanceof T.InstancedMesh) object.dispose();
      if (object instanceof T.Mesh || object instanceof T.LineSegments) {
        geometries.add(object.geometry);
        if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material));
        else materials.add(object.material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => {
      const map = (material as T.MeshStandardMaterial).map;
      if (map) map.dispose();
      material.dispose();
    });
    environment.dispose();
    renderer.dispose();
  }

  return { frame, size, dispose };
}
