import { clamp, ease, lerp, seg } from './math';

/** Screens of scroll while the headphones section is pinned. The film starts one screen earlier. */
export const HEADPHONES_LENGTH = 3;
export const HEADPHONES_FRAMES = { wide: 108, portrait: 72 };

/** Pose of the headphones after `s` screens. Shared by the baker and the player. */
export function headphonesPose(s: number) {
  const p = clamp((s + 1) / (HEADPHONES_LENGTH + 1));
  return {
    pitch: lerp(0.32, 0.06, seg(s, -1, 1)),
    yaw: lerp(-2.5, 0.95, p),
    roll: lerp(-0.22, 0, seg(s, -1, 0.6)),
    /** Chapter 2 opens the cushions, chapter 3 swivels the cups flat. */
    open: seg(s, 0.9, 1.35, ease.inOut) * (1 - seg(s, 1.8, 2.15, ease.inOut)),
    fold: seg(s, 2.0, 2.75, ease.inOut),
  };
}
