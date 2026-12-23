import { clamp, ease, lerp, seg } from './math';
import { HEADPHONES_FRAMES, HEADPHONES_LENGTH } from './headphonesPose';
import { runScrollLoop } from './scrollLoop';
import { SpriteCanvas, loadSprites, releaseSprites } from './sprites';

/** [appears, gone] for each of the three chapters, in screens of scroll. */
const CHAPTERS = [
  [-0.15, 0.95],
  [1.0, 1.95],
  [2.0, 9],
];

export async function mountHeadphonesFilm(section: HTMLElement, onReady?: () => void) {
  const all = (name: string) => [...section.querySelectorAll<HTMLElement>(`[data-film="${name}"]`)];
  const stage = all('stage')[0];
  const word = all('word')[0];
  const letters = [...word.children] as HTMLElement[];
  const chapters = all('chapter');
  const bars = all('bar');
  const callouts = all('callout');

  const portrait = stage.clientWidth < 1024;
  const set = await loadSprites(
    portrait
      ? (await import('./sprites/headphones-portrait.json')).default
      : (await import('./sprites/headphones-wide.json')).default
  );
  const name = portrait ? 'p' : 'w';
  const frames = portrait ? HEADPHONES_FRAMES.portrait : HEADPHONES_FRAMES.wide;
  const canvas = new SpriteCanvas(all('canvas')[0] as HTMLCanvasElement);
  const pointer = { x: 0, y: 0 };

  let W = 1, H = 1, size = 1;
  const layout = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    canvas.resize(W, H);
    size = Math.min(H * (portrait ? 0.16 : 0.225), W * (portrait ? 0.25 : 0.16));
  };

  const update = (s: number, time: number) => {
    const p = clamp((s + 1) / (HEADPHONES_LENGTH + 1));
    const unit = size * (lerp(0.72, 1, seg(s, -1, 0.3)) + 0.16 * seg(s, 0.8, 1.35) * (1 - seg(s, 1.85, 2.4)));
    const x = portrait ? W / 2 : W * lerp(0.58, 0.67, seg(s, -0.4, 0.5));
    const y = H * (portrait ? 0.37 : 0.52) + (1 - seg(s, -1, 0, ease.out)) * H * 0.18 + Math.sin(time * 1.1) * H * 0.006;

    // Neighbouring frames melt into each other only halfway between them, so the picture stays sharp
    const f = clamp(p * (frames - 1) + pointer.x * 3, 0, frames - 1);
    const i = Math.min(frames - 2, Math.floor(f));
    const mix = f - i;
    canvas.clear();
    const melt = seg(mix, 0.38, 0.62);
    if (melt < 1) canvas.draw(set, `phones-${name}-${i}`, x, y, unit);
    if (melt > 0) canvas.draw(set, `phones-${name}-${i + 1}`, x, y, unit, { alpha: melt });

    word.style.transform = `translate3d(${lerp(7, -7, p)}vw,0,0)`;
    letters.forEach((l, k) => {
      const t = seg(s, -0.75 + k * 0.07, -0.15 + k * 0.07, ease.out);
      l.style.transform = `translateY(${(1 - t) * 105}%)`;
    });

    chapters.forEach((el, k) => {
      const [a, b] = CHAPTERS[k];
      const show = seg(s, a, a + 0.22, ease.out);
      const gone = seg(s, b - 0.2, b);
      const opacity = show * (1 - gone);
      el.style.opacity = String(opacity);
      el.style.transform = `translateY(${(1 - show) * 40 - gone * 40}px)`;
      el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    });
    bars.forEach((el, k) => (el.style.transform = `scaleX(${seg(s, k, k + 1, ease.linear)})`));

    const from = set.anchors![`phones-${name}-${i}`];
    const to = set.anchors![`phones-${name}-${i + 1}`];
    callouts.forEach((el, k) => {
      const key = el.dataset.anchor!;
      const [a, b] = CHAPTERS[k];
      const show = seg(s, a + 0.3, a + 0.55, ease.out) * (1 - seg(s, b - 0.3, b - 0.1));
      el.style.opacity = String(show);
      if (!show) return;
      el.style.setProperty('--draw', String(show));
      const ax = lerp(from[key][0], to[key][0], mix);
      const ay = lerp(from[key][1], to[key][1], mix);
      el.style.transform = `translate3d(${x + ax * unit}px,${y + ay * unit}px,0)`;
    });
  };

  const stop = runScrollLoop({ section, stage, from: -1, to: HEADPHONES_LENGTH, layout, update }, pointer);
  onReady?.();
  return () => {
    stop();
    releaseSprites(set);
  };
}
