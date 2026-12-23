import * as THREE from 'three';

import { LED, SpeakerPart } from '../../src/lib/film/speakerPose';

export const V = (x: number, y: number) => new THREE.Vector2(x, y);

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const lathe = (pts: THREE.Vector2[], mat: THREE.Material, seg = 96) =>
  new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat);

export const tube = (r: number, h: number, mat: THREE.Material, y = 0, seg = 48) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  m.position.y = y;
  return m;
};

function fabricTexture() {
  const tex = canvasTexture(64, 64, (c) => {
    c.fillStyle = '#1f2227';
    c.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const over = (x + y) % 2 === 0;
        const g = c.createLinearGradient(x * 16, y * 16, x * 16 + (over ? 16 : 0), y * 16 + (over ? 0 : 16));
        g.addColorStop(0, '#111317');
        g.addColorStop(0.5, over ? '#565b64' : '#474c55');
        g.addColorStop(1, '#111317');
        c.fillStyle = g;
        c.fillRect(x * 16 + 1, y * 16 + 1, 14, 14);
      }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(46, 19);
  return tex;
}

/** Text running around the woofer ring, so the roll is easy to read. */
function ringLabel() {
  return canvasTexture(1024, 1024, (c) => {
    c.translate(512, 512);
    c.fillStyle = 'rgba(255,255,255,0.92)';
    c.font = '700 40px "Geist", "Segoe UI", Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const text = 'RAFZO  •  DEEP BASS  •  RAFZO  •  DEEP BASS  •  ';
    for (let i = 0; i < text.length; i++) {
      c.save();
      c.rotate((i / text.length) * Math.PI * 2);
      c.fillText(text[i], 0, -466);
      c.restore();
    }
  });
}

function buildWoofer() {
  const root = new THREE.Group();
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xb9c2cf, metalness: 1, roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181d, metalness: 0.7, roughness: 0.42 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x0c0d10, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const cone = new THREE.MeshPhysicalMaterial({
    color: 0x0573f0,
    metalness: 0.75,
    roughness: 0.34,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    side: THREE.DoubleSide,
  });
  const copper = new THREE.MeshStandardMaterial({ color: 0xe08a4a, metalness: 1, roughness: 0.3 });

  // Frame ring with a rounded outer edge
  g.add(lathe([V(0.72, 0.02), V(0.72, 0.1), V(0.86, 0.1), V(0.895, 0.08), V(0.9, 0.04), V(0.9, -0.02), V(0.88, -0.06), V(0.72, -0.06), V(0.72, 0.02)], dark));
  g.add(lathe([V(0.735, 0.1), V(0.735, 0.115), V(0.75, 0.115), V(0.75, 0.1)], metal));
  // Rubber surround
  const surround = new THREE.Mesh(new THREE.TorusGeometry(0.665, 0.075, 20, 96), rubber);
  surround.rotation.x = Math.PI / 2;
  surround.position.y = 0.075;
  g.add(surround);
  // Cone and dust cap
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    pts.push(V(0.2 + 0.4 * t, -0.2 + 0.27 * Math.pow(t, 1.5)));
  }
  g.add(lathe(pts, cone));
  for (const r of [0.33, 0.43, 0.53]) {
    const t = (r - 0.2) / 0.4;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 8, 80), cone);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = -0.2 + 0.27 * Math.pow(t, 1.5) + 0.004;
    g.add(rib);
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.29, 48, 20, 0, Math.PI * 2, 0, Math.PI / 4), metal);
  dome.position.y = -0.375;
  dome.scale.y = 0.98;
  g.add(dome);
  // Screws
  const screwGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 6);
  const screws = new THREE.InstancedMesh(screwGeo, metal, 8);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    m.setPosition(Math.cos(a) * 0.775, 0.108, Math.sin(a) * 0.775);
    screws.setMatrixAt(i, m);
  }
  const ring = new THREE.Group();
  ring.add(screws);
  const label = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.875, 96),
    new THREE.MeshBasicMaterial({ map: ringLabel(), transparent: true, depthWrite: false })
  );
  const uv = label.geometry.attributes.uv;
  const pos = label.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 1.8 + 0.5, pos.getY(i) / 1.8 + 0.5);
  label.rotation.x = -Math.PI / 2;
  label.position.y = 0.112;
  ring.add(label);
  // Basket, coil and magnet behind the cone
  for (let i = 0; i < 6; i++) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.035), dark);
    strut.position.set(0, -0.25, 0.62);
    strut.rotation.x = 0.8;
    const arm = new THREE.Group();
    arm.rotation.y = (i / 6) * Math.PI * 2;
    arm.add(strut);
    g.add(arm);
  }
  g.add(tube(0.27, 0.14, copper, -0.3));
  g.add(tube(0.44, 0.13, metal, -0.42), tube(0.46, 0.1, dark, -0.5));
  root.add(g, ring);
  root.userData = { ring, face: g };
  return root;
}

export interface SpeakerModel {
  parts: Record<SpeakerPart, THREE.Group>;
  led: THREE.MeshBasicMaterial;
  /** Pieces that turn or light up: drawn by the player, or baked on a layer of their own. */
  live: { slot: THREE.Object3D; marks: THREE.Object3D; ring: THREE.Object3D; face: THREE.Object3D };
}

export function buildSpeaker(): SpeakerModel {
  const shell = new THREE.MeshPhysicalMaterial({ color: 0x24272c, metalness: 0.35, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.55 });
  const gloss = new THREE.MeshPhysicalMaterial({ color: 0x15171b, metalness: 0.5, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const inner = new THREE.MeshStandardMaterial({ color: 0x0b0d11, metalness: 0.4, roughness: 0.65 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xaab3c0, metalness: 1, roughness: 0.3 });

  // --- Base: foot, lower band, light slot ---
  const base = new THREE.Group();
  base.add(tube(0.86, 0.08, inner, 0.04, 96));
  base.add(lathe([V(0, 0.08), V(0.9, 0.08), V(0.975, 0.095), V(1, 0.14), V(1, 0.77), V(0.99, 0.79), V(0.93, 0.79), V(0.93, 0.7), V(0, 0.7)], shell));
  const led = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const pill = (w: number, h: number) => {
    const s = new THREE.Shape();
    const r = w / 2;
    s.absarc(0, h / 2 - r, r, 0, Math.PI, false);
    s.absarc(0, -h / 2 + r, r, Math.PI, Math.PI * 2, false);
    s.closePath();
    return s;
  };
  const ringShape = pill(LED.w, LED.h);
  ringShape.holes.push(pill(LED.w * 0.62, LED.h - LED.w * 0.38) as unknown as THREE.Path);
  const slot = new THREE.Mesh(new THREE.ShapeGeometry(ringShape, 20), led);
  slot.position.set(0, LED.y, 1.004);
  base.add(slot);

  // --- Power cells and amplifier board ---
  const cells = new THREE.Group();
  const wrap = new THREE.MeshPhysicalMaterial({ color: 0x0566e0, roughness: 0.32, metalness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const x = Math.cos(a) * 0.52;
    const z = Math.sin(a) * 0.52;
    const cell = tube(0.225, 0.8, wrap, 0.48, 32);
    const top = tube(0.21, 0.03, steel, 0.895, 32);
    const tip = tube(0.075, 0.05, steel, 0.93, 20);
    for (const m of [cell, top, tip]) {
      m.position.x = x;
      m.position.z = z;
    }
    cells.add(cell, top, tip);
  }
  cells.add(tube(0.84, 0.07, inner, 0.04, 72), tube(0.2, 0.86, inner, 0.45, 24));
  const board = lathe([V(0.22, 0.97), V(0.8, 0.97), V(0.8, 1.01), V(0.22, 1.01), V(0.22, 0.97)], new THREE.MeshStandardMaterial({ color: 0x08345f, roughness: 0.45, metalness: 0.3 }), 72);
  cells.add(board);
  const chip = new THREE.BoxGeometry(1, 1, 1);
  [[0.5, 0.1, 0.24, 0.17], [-0.42, 0.34, 0.18, 0.18], [0.05, -0.52, 0.3, 0.14], [-0.5, -0.24, 0.14, 0.2], [0.2, 0.52, 0.16, 0.12]].forEach(([x, z, w, d], i) => {
    const m = new THREE.Mesh(chip, i % 2 ? steel : inner);
    m.scale.set(w, 0.06, d);
    m.position.set(x, 1.04, z);
    cells.add(m);
  });

  const woofer = buildWoofer();

  // --- Acoustic lens: stacked rings that spread the sound all around ---
  const lens = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const r = 0.86 - i * 0.012;
    lens.add(lathe([V(0.56, i * 0.14), V(r, i * 0.14), V(r + 0.01, i * 0.14 + 0.02), V(r, i * 0.14 + 0.04), V(0.56, i * 0.14 + 0.04), V(0.56, i * 0.14)], gloss, 80));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = tube(0.03, 0.6, steel, 0.3, 12);
    post.position.x = Math.cos(a) * 0.68;
    post.position.z = Math.sin(a) * 0.68;
    lens.add(post);
  }
  lens.add(lathe([V(0.01, 0.02), V(0.05, 0.14), V(0.14, 0.32), V(0.34, 0.5), V(0.56, 0.58)], new THREE.MeshPhysicalMaterial({ color: 0x0573f0, metalness: 0.7, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }), 72));
  const tweeter = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), steel);
  tweeter.position.y = 0.6;
  lens.add(tube(0.36, 0.05, inner, 0.6), tweeter);

  // --- Woven sleeve ---
  const sleeve = new THREE.Group();
  const weave = fabricTexture();
  const fabric = new THREE.MeshStandardMaterial({ map: weave, bumpMap: weave, bumpScale: 1.2, roughness: 0.88, metalness: 0.08 });
  const H = 2.62;
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.985, 0.985, H, 128, 1, true), fabric);
  outer.position.y = H / 2;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, H, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.8, side: THREE.BackSide }));
  back.position.y = H / 2;
  sleeve.add(outer, back);
  for (const y of [0, H - 0.03]) sleeve.add(lathe([V(0.945, y), V(0.995, y), V(0.995, y + 0.03), V(0.945, y + 0.03), V(0.945, y)], gloss));

  // --- Top cap with touch surface ---
  const cap = new THREE.Group();
  cap.add(lathe([V(0.93, 0), V(1, 0), V(1, 0.36), V(0.985, 0.41), V(0.95, 0.44), V(0.86, 0.45), V(0.85, 0.425), V(0, 0.425)], shell));
  cap.add(lathe([V(0, 0.02), V(0.93, 0.02), V(0.93, 0)], inner));
  const top = new THREE.Mesh(
    new THREE.CircleGeometry(0.845, 96),
    new THREE.MeshPhysicalMaterial({ color: 0x1b1e23, metalness: 0.85, roughness: 0.42, clearcoat: 0.3 })
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.427;
  cap.add(top);
  const icon = new THREE.MeshBasicMaterial({ color: 0x8b95a3 });
  const marks = new THREE.Group();
  cap.add(marks);
  const mark = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), icon);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.431, z);
    marks.add(m);
  };
  mark(0.1, 0.018, -0.5, 0);
  mark(0.1, 0.018, 0.5, 0);
  mark(0.018, 0.1, 0.5, 0);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.185, 64), icon);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.431;
  marks.add(halo);

  return {
    parts: { base, cells, woofer, lens, sleeve, cap },
    led,
    live: { slot, marks, ring: woofer.userData.ring, face: woofer.userData.face },
  };
}
