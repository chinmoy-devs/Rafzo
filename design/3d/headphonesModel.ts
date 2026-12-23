import * as THREE from 'three';
import { V, canvasTexture, lathe, tube } from './speakerModel';

export interface HeadphonesModel {
  root: THREE.Group;
  cups: { hinge: THREE.Group; cushion: THREE.Group; side: number }[];
  /** Points that callouts can hold on to. */
  anchors: { cushion: THREE.Object3D; arm: THREE.Object3D; band: THREE.Object3D };
}

/** Sweeps a rounded bar along a flat arc in the XY plane. `size` returns [thickness, width]. */
function sweep(path: (t: number) => [number, number], size: (t: number) => [number, number], mat: THREE.Material) {
  const N = 72, M = 28;
  const pos: number[] = [], index: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = path(t);
    const [x0, y0] = path(Math.max(0, t - 0.004));
    const [x1, y1] = path(Math.min(1, t + 0.004));
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    const [th, wd] = size(t);
    for (let j = 0; j < M; j++) {
      const a = (j / M) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const n = (Math.sign(c) * Math.pow(Math.abs(c), 0.55) * th) / 2;
      const z = (Math.sign(s) * Math.pow(Math.abs(s), 0.55) * wd) / 2;
      pos.push(x + nx * n, y + ny * n, z);
      if (i < N) {
        const k = i * M + j, k2 = i * M + ((j + 1) % M);
        index.push(k, k + M, k2, k2, k + M, k2 + M);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

export function buildHeadphones(): HeadphonesModel {
  const root = new THREE.Group();
  const soft = new THREE.MeshPhysicalMaterial({ color: 0x1b1e23, metalness: 0.2, roughness: 0.46, clearcoat: 0.45, clearcoatRoughness: 0.45, side: THREE.DoubleSide });
  const gloss = new THREE.MeshPhysicalMaterial({ color: 0x0f1115, metalness: 0.6, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc3ccd8, metalness: 1, roughness: 0.22, side: THREE.DoubleSide });
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x0582ff, metalness: 0.7, roughness: 0.3, clearcoat: 0.7, side: THREE.DoubleSide });
  const grain = canvasTexture(128, 128, (c) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.16)`;
      c.beginPath();
      c.arc((i * 73.13) % 128, (i * 37.71) % 128, 1.6, 0, 7);
      c.fill();
    }
  }, false);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(14, 5);
  const leather = new THREE.MeshPhysicalMaterial({ color: 0x17191d, roughness: 0.62, bumpMap: grain, bumpScale: 0.6, clearcoat: 0.18, clearcoatRoughness: 0.6 });

  // Headband: shell outside, padding inside
  const arc = (rx: number, ry: number, from: number) => (t: number): [number, number] => {
    const a = Math.PI - from - t * (Math.PI - 2 * from);
    return [Math.cos(a) * rx, 0.95 + Math.sin(a) * ry];
  };
  root.add(sweep(arc(1.24, 1.32, 0.12), (t) => [0.085, 0.26 + 0.14 * Math.sin(Math.PI * t)], soft));
  root.add(sweep(arc(1.16, 1.235, 0.42), (t) => {
    const k = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.35);
    return [0.02 + 0.14 * k, 0.1 + 0.29 * k];
  }, leather));

  const cups = [-1, 1].map((side) => {
    // Slider that joins the band and the yoke
    const slider = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.62, 0.13), steel);
    slider.position.set(side * 1.232, 0.93, 0);
    root.add(slider);
    const joint = tube(0.1, 0.16, gloss, 0, 32);
    joint.position.set(side * 1.232, 0.68, 0);
    root.add(joint);

    const hinge = new THREE.Group();
    hinge.position.set(side * 1.232, 0, 0);
    root.add(hinge);
    // Yoke: half ring that holds the cup
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.665, 0.036, 16, 64, Math.PI), steel);
    yoke.rotation.y = Math.PI / 2;
    hinge.add(yoke);
    for (const z of [-0.665, 0.665]) {
      const pin = tube(0.06, 0.1, gloss, 0, 24);
      pin.rotation.x = Math.PI / 2;
      pin.position.z = z * 0.985;
      hinge.add(pin);
    }

    // The cup is turned on a lathe, then laid on its side. +y of `cup` points away from the head.
    const cup = new THREE.Group();
    cup.rotation.z = -side * Math.PI / 2;
    cup.scale.set(1.06, 1, 0.95);
    hinge.add(cup);
    cup.add(lathe([V(0, -0.17), V(0.5, -0.17), V(0.585, -0.16), V(0.6, -0.12), V(0.6, 0.02), V(0.575, 0.12), V(0.5, 0.2), V(0.4, 0.235), V(0.395, 0.22), V(0, 0.22)], soft));
    cup.add(lathe([V(0, 0.236), V(0.36, 0.236), V(0.385, 0.228), V(0.39, 0.215)], gloss));
    const accent = new THREE.Mesh(new THREE.TorusGeometry(0.393, 0.009, 12, 96), steel);
    accent.rotation.x = Math.PI / 2;
    accent.position.y = 0.233;
    cup.add(accent);
    const logo = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 48),
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: canvasTexture(512, 512, (c) => {
          c.fillStyle = 'rgba(214,226,240,.9)';
          c.font = '800 118px "Geist", "Segoe UI", Arial, sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('RAFZO', 256, 262);
        }),
      })
    );
    logo.rotation.set(-Math.PI / 2, 0, side * Math.PI / 2);
    logo.position.y = 0.24;
    cup.add(logo);
    // Driver, seen when the cushion moves away
    cup.add(lathe([V(0.08, -0.13), V(0.2, -0.15), V(0.34, -0.2), V(0.37, -0.2)], blue));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 16), steel);
    dome.position.y = -0.15;
    dome.scale.y = 0.5;
    cup.add(dome);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 14, 72), gloss);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.185;
    cup.add(rim);

    const cushion = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.165, 28, 96), leather);
    ring.rotation.x = Math.PI / 2;
    ring.scale.z = 0.92;
    cushion.add(ring);
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.3, 48), new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.95, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = 0.04;
    cushion.add(mesh);
    cushion.position.y = -0.29;
    cup.add(cushion);
    return { hinge, cushion, side };
  });

  const anchor = (parent: THREE.Object3D, x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  return {
    root,
    cups,
    anchors: {
      cushion: anchor(cups[1].cushion, 0, -0.1, 0.52),
      arm: anchor(root, 1.26, 0.86, 0.06),
      band: anchor(root, 0.62, 2.12, 0.18),
    },
  };
}
