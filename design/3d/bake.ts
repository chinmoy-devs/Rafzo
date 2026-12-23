import * as THREE from 'three';
import {
  CAMERA, CLOSED_CENTER, FRAMES, MIDDLE, ORDER, PITCH, REST, SpeakerPart, openPose,
} from '../../src/lib/film/speakerPose';
import { HEADPHONES_FRAMES, HEADPHONES_LENGTH, headphonesPose } from '../../src/lib/film/headphonesPose';
import { buildHeadphones } from './headphonesModel';
import { buildSpeaker } from './speakerModel';
import { Studio } from './studio';

/**
 * Renders the 3D models into transparent pictures, one per call. Run by design/3d/bake.mjs.
 * Every shot is taken at twice its final size and carries the pixel its anchor lands on.
 */
interface Shot {
  key: string;
  /** Final pixels per model unit. */
  ppu: number;
  /** World units shown around the anchor: half width, half height. */
  box: [number, number];
  draw: () => THREE.Vector3;
  extra?: () => Record<string, [number, number]>;
}

const canvas = document.createElement('canvas');
document.body.append(canvas);
const studio = new Studio(canvas);
const speaker = buildSpeaker();
const phones = buildHeadphones();
const rig = new THREE.Group();
phones.root.position.y = -0.95;
rig.add(phones.root);
studio.scene.add(rig, ...ORDER.map((p) => speaker.parts[p]));

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const turn = (axis: THREE.Vector3, a: number) => new THREE.Quaternion().setFromAxisAngle(axis, a);

const only = (...parts: SpeakerPart[]) => {
  rig.visible = false;
  ORDER.forEach((p) => (speaker.parts[p].visible = parts.includes(p)));
  speaker.live.slot.visible = speaker.live.marks.visible = false;
  speaker.live.ring.visible = speaker.live.face.visible = true;
};
/** Puts a layer at its place on the axis and returns its middle. */
const put = (part: SpeakerPart, q: THREE.Quaternion, along: number) => {
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const mid = up.clone().multiplyScalar(along);
  speaker.parts[part].quaternion.copy(q);
  speaker.parts[part].position.copy(mid).addScaledVector(up, -MIDDLE[part]);
  return mid;
};
const upright = turn(X, PITCH);
const openQ = (e: number, portrait: boolean) => {
  const p = openPose(e, portrait);
  return turn(Y, p.yaw).multiply(turn(X, p.pitch)).multiply(turn(Z, p.roll));
};
const facing = turn(X, Math.PI / 2 - 0.12);

const shots: Shot[] = [];
const closed = (part: SpeakerPart) => REST[part] + MIDDLE[part] - CLOSED_CENTER;
const middle = () => new THREE.Vector3();
const whole = () => {
  only('base', 'sleeve', 'cap');
  (['base', 'sleeve', 'cap'] as const).forEach((p) => put(p, upright, closed(p)));
  return middle();
};
shots.push({ key: 'closed', ppu: 200, box: [1.2, 2.4], draw: whole });
shots.push({
  key: 'lower', ppu: 560, box: [1.12, 0.85],
  draw: () => {
    whole();
    return new THREE.Vector3(0, 0.62 - CLOSED_CENTER, 0).applyQuaternion(upright);
  },
});
for (const part of ORDER) {
  // Anchored on the middle of the whole speaker, so the stack lines up by itself
  shots.push({ key: `up-${part}`, ppu: 200, box: [1.2, 2.5], draw: () => (only(part), put(part, upright, closed(part)), middle()) });
}
shots.push({ key: 'wheel', ppu: 210, box: [1, 1], draw: () => (only('woofer'), (speaker.live.ring.visible = false), put('woofer', facing, 0)) });
shots.push({ key: 'wheel-ring', ppu: 210, box: [1, 1], draw: () => (only('woofer'), (speaker.live.face.visible = false), put('woofer', facing, 0)) });
for (let i = 0; i < FRAMES.flat; i++) {
  const t = i / (FRAMES.flat - 1);
  shots.push({ key: `flat-${i}`, ppu: 190, box: [1.1, 1.1], draw: () => (only('woofer'), put('woofer', facing.clone().slerp(upright, t), 0)) });
}
for (const portrait of [false, true]) {
  const name = portrait ? 'p' : 'w';
  const ppu = portrait ? 140 : 165;
  for (let i = 0; i < FRAMES.open; i++) {
    const e = i / (FRAMES.open - 1);
    for (const part of ORDER) {
      shots.push({
        key: `open-${name}-${part}-${i}`, ppu, box: [2.2, 2.2],
        draw: () => {
          only(part);
          const pose = openPose(e, portrait);
          const level = 0.14 + (1 - pose.open) * 0.86;
          speaker.led.color.setRGB(level, level, level * 1.06);
          speaker.live.slot.visible = speaker.live.marks.visible = true;
          return put(part, openQ(e, portrait), pose.along(part));
        },
      });
    }
  }
  for (let i = 0; i < FRAMES.tip; i++) {
    const t = i / (FRAMES.tip - 1);
    shots.push({ key: `tip-${name}-${i}`, ppu: portrait ? 160 : 190, box: [1.1, 1.1], draw: () => (only('woofer'), put('woofer', openQ(1, portrait).slerp(facing, t), 0)) });
  }
}
for (const portrait of [false, true]) {
  const count = portrait ? HEADPHONES_FRAMES.portrait : HEADPHONES_FRAMES.wide;
  const point = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    shots.push({
      key: `phones-${portrait ? 'p' : 'w'}-${i}`, ppu: portrait ? 125 : 175, box: [1.95, 2],
      draw: () => {
        only();
        rig.visible = true;
        const pose = headphonesPose(-1 + (i / (count - 1)) * (HEADPHONES_LENGTH + 1));
        rig.rotation.set(pose.pitch, pose.yaw, pose.roll);
        for (const { hinge, cushion, side } of phones.cups) {
          cushion.position.y = -0.29 - pose.open * 0.34;
          hinge.rotation.y = side * (0.08 + pose.fold * 1.25);
        }
        return middle();
      },
      extra: () =>
        Object.fromEntries(
          Object.entries(phones.anchors).map(([k, o]) => {
            o.getWorldPosition(point);
            const f = distance / (distance - point.z);
            return [k, [point.x * f, -point.y * f] as [number, number]];
          })
        ),
    });
  }
}

/** Same lens as in the player: a speaker radius is about 0.18 of the view height. */
const distance = CAMERA / 0.18;
studio.scene.scale.setScalar(1);

const api = {
  keys: shots.map((s) => s.key),
  shoot(key: string) {
    const shot = shots.find((s) => s.key === key)!;
    const anchor = shot.draw();
    studio.scene.updateMatrixWorld(true);
    const [bw, bh] = shot.box;
    const w = Math.round(bw * 2 * shot.ppu) * 2, h = Math.round(bh * 2 * shot.ppu) * 2;
    studio.renderer.setPixelRatio(1);
    studio.renderer.setSize(w, h, false);
    const f = distance / (distance - anchor.z);
    const cam = studio.camera;
    const cx = anchor.x * f, cy = anchor.y * f;
    const near = distance / 50;
    const k = near / distance;
    cam.position.set(0, 0, distance);
    // Off-center view: the picture is centered on the anchor but keeps the real perspective
    cam.projectionMatrix.makePerspective((cx - bw) * k, (cx + bw) * k, (cy + bh) * k, (cy - bh) * k, near, distance * 4);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    studio.render();
    return { ppu: shot.ppu, data: canvas.toDataURL('image/png').slice(22), extra: shot.extra?.() };
  },
};
(window as unknown as { baker: typeof api }).baker = api;
