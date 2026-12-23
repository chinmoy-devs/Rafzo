import * as THREE from 'three';
import { Studio } from './studio';

/** The lemon watch of the flash sale, seen from the front. Its screen is left black: the site puts the timer there. */
const canvas = document.createElement('canvas');
document.body.append(canvas);
const studio = new Studio(canvas);
const { scene, renderer, camera } = studio;

// The shared studio has blue lights, which turn yellow into green. This one is neutral.
const room = new THREE.Scene();
room.add(new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), new THREE.MeshBasicMaterial({ color: 0x8d8573, side: THREE.BackSide })));
const box = (w: number, h: number, at: [number, number, number], power: number, tint = 0xffffff) => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
  mesh.position.set(...at);
  mesh.lookAt(0, 0, 0);
  room.add(mesh);
};
box(10, 5, [-3, 10, 3], 5);
box(3, 14, [-10, 1, 3], 6);
box(2, 14, [10, 0, 2], 5, 0xfff1d0);
box(9, 3, [0, -10, 3], 1.4, 0xffe9b0);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(room, 0.03).texture;
scene.environmentIntensity = 0.62;
studio.rim.color.set(0xfff0cc);
studio.rim.intensity = 1.1;
studio.key.intensity = 1.5;
renderer.toneMappingExposure = 1.02;

const lemon = new THREE.MeshPhysicalMaterial({ color: 0xf2d94e, metalness: 0.25, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 });
const rubber = new THREE.MeshPhysicalMaterial({ color: 0xf0d64a, roughness: 0.62, sheen: 0.4, sheenRoughness: 0.5, side: THREE.DoubleSide });
const hole = new THREE.MeshStandardMaterial({ color: 0x8f7a17, roughness: 0.9 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x020202, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.55 });

const roundRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = w / 2, y = h / 2, k = r * 0.42;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.bezierCurveTo(x - k, -y, x, -y + k, x, -y + r);
  s.lineTo(x, y - r);
  s.bezierCurveTo(x, y - k, x - k, y, x - r, y);
  s.lineTo(-x + r, y);
  s.bezierCurveTo(-x + k, y, -x, y - k, -x, y - r);
  s.lineTo(-x, -y + r);
  s.bezierCurveTo(-x, -y + k, -x + k, -y, -x + r, -y);
  return s;
};
const slab = (w: number, h: number, r: number, depth: number, bevel: number, mat: THREE.Material) =>
  new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, r), {
      depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 14, curveSegments: 28,
    }),
    mat
  );

const watch = new THREE.Group();
scene.add(watch);
const body = slab(2, 2.4, 0.42, 0.28, 0.17, lemon);
body.position.z = -0.45;
const face = slab(1.8, 2.2, 0.4, 0.04, 0.06, glass);
face.position.z = 0.1;
watch.add(body, face);

/** Half of the strap: leaves the case, then bends around the wrist. */
const strap = (dir: 1 | -1) => {
  const N = 60, M = 32;
  const at = (t: number) => {
    const a = t * 1.75;
    return { y: dir * (0.98 + Math.sin(a) * 1.75), z: -0.3 - (1 - Math.cos(a)) * 1.75, ny: dir * Math.sin(a), nz: Math.cos(a) };
  };
  const pos: number[] = [], index: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = at(t);
    const half = 0.84 - 0.13 * THREE.MathUtils.smoothstep(t, 0, 0.45);
    for (let j = 0; j < M; j++) {
      const a = (j / M) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.28) * half;
      const n = Math.sign(s) * Math.pow(Math.abs(s), 0.5) * 0.12;
      pos.push(x, p.y + p.ny * n, p.z + p.nz * n);
      if (i < N) {
        const k = i * M + j, k2 = i * M + ((j + 1) % M);
        index.push(k, k2, k + M, k2, k2 + M, k + M);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  watch.add(new THREE.Mesh(geo, rubber));
  if (dir < 0) {
    for (const t of [0.4, 0.52, 0.64]) {
      const p = at(t);
      const dot = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.09, 6, 16), hole);
      dot.position.set(0, p.y + p.ny * 0.085, p.z + p.nz * 0.085);
      dot.rotation.z = Math.PI / 2;
      watch.add(dot);
    }
  }
};
strap(1);
strap(-1);

const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 48), lemon);
crown.rotation.z = Math.PI / 2;
crown.position.set(1.05, 0.5, -0.16);
watch.add(crown);
for (let i = 0; i < 28; i++) {
  const a = (i / 28) * Math.PI * 2;
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.02), hole);
  rib.position.set(1.055, 0.5 + Math.cos(a) * 0.21, -0.16 + Math.sin(a) * 0.21);
  rib.rotation.x = -a;
  watch.add(rib);
}
const button = slab(0.5, 0.16, 0.07, 0.02, 0.03, lemon);
button.rotation.set(0, Math.PI / 2, Math.PI / 2);
button.position.set(0.99, -0.4, -0.16);
watch.add(button);

const DISTANCE = 12, PPU = 250, BOX: [number, number] = [1.3, 2.62];
const api = {
  keys: ['watch'],
  shoot() {
    const [bw, bh] = BOX;
    const near = DISTANCE / 50, k = near / DISTANCE;
    renderer.setPixelRatio(1);
    renderer.setSize(bw * 2 * PPU * 2, bh * 2 * PPU * 2, false);
    camera.position.set(0, 0, DISTANCE);
    camera.projectionMatrix.makePerspective(-bw * k, bw * k, bh * k, -bh * k, near, DISTANCE * 4);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    studio.render();
    // Glass in shares of the picture, for the timer that lies on it
    const f = DISTANCE / (DISTANCE - 0.2);
    return { ppu: PPU, data: canvas.toDataURL('image/png').slice(22), extra: { glass: [(1.8 * f) / (bw * 2), (2.2 * f) / (bh * 2)] } };
  },
};
(window as unknown as { baker: typeof api }).baker = api;
