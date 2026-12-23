import { clamp, lerp } from './math';

/** Geometry shared by the sprite baker (design/3d) and the player. Radius of the speaker = 1. */
export type SpeakerPart = 'base' | 'cells' | 'woofer' | 'lens' | 'sleeve' | 'cap';

export const ORDER: SpeakerPart[] = ['base', 'cells', 'woofer', 'lens', 'sleeve', 'cap'];
/** Height of each layer's origin in the closed speaker and in the exploded view. */
export const REST: Record<SpeakerPart, number> = { base: 0, cells: 0.79, woofer: 2.36, lens: 2.48, sleeve: 0.79, cap: 3.41 };
export const EXPLODED: Record<SpeakerPart, number> = { base: 0, cells: 1.25, woofer: 3.45, lens: 4.3, sleeve: 5.5, cap: 8.55 };
/** Visual middle of each layer above its origin. */
export const MIDDLE: Record<SpeakerPart, number> = { base: 0.4, cells: 0.52, woofer: -0.2, lens: 0.38, sleeve: 1.31, cap: 0.22 };

export const CLOSED_CENTER = 1.93;
export const EXPLODED_CENTER = 4.5;
export const PITCH = 0.15;
export const LED = { y: 0.42, w: 0.105, h: 0.32 };
export const WOOFER_RADIUS = 0.9;

/** Camera distance divided by the height of the view (24 degree lens). */
export const CAMERA = 0.5 / Math.tan((12 * Math.PI) / 180);

/** Frames baked along each move. */
export const FRAMES = { open: 18, tip: 14, flat: 16 };

/** The whole speaker while it opens, `e` from 0 (closed) to 1 (exploded). */
export function openPose(e: number, portrait: boolean) {
  const yaw = e * (portrait ? -0.35 : -0.55);
  const pitch = lerp(PITCH, portrait ? 0.5 : 0.16, e);
  // 45 degrees on a wide screen. A phone has no room for that, so it leans about half as much
  const roll = e * (portrait ? -0.46 : -0.9);
  const open = clamp((e - 0.06) / 0.94);
  // Direction of the speaker's own up axis: turned by roll (z), pitch (x), then yaw (y)
  const x = -Math.sin(roll);
  const y = Math.cos(roll) * Math.cos(pitch);
  const z = Math.cos(roll) * Math.sin(pitch);
  const axis = {
    x: x * Math.cos(yaw) + z * Math.sin(yaw),
    y,
    z: -x * Math.sin(yaw) + z * Math.cos(yaw),
  };
  const pivot = lerp(CLOSED_CENTER, EXPLODED_CENTER, open);
  /** Distance of a layer's middle from the pivot, along the axis. */
  const along = (part: SpeakerPart) => lerp(REST[part], EXPLODED[part], open) + MIDDLE[part] - pivot;
  return { yaw, pitch, roll, open, axis, along };
}
