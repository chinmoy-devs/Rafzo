import { clamp } from './math';

interface Options {
  section: HTMLElement;
  stage: HTMLElement;
  /** Range of the film in screens of scroll. */
  from: number;
  to: number;
  layout: () => void;
  update: (s: number, time: number) => void;
  /** True where nothing moves unless the page scrolls, so frames can be skipped. */
  isStill?: (s: number) => boolean;
}

/** Mouse position from -1 to 1, smoothed. Touch leaves it at rest. */
export interface Pointer {
  x: number;
  y: number;
}

/** Runs a film while its section is on screen. The film follows the scroll with a little weight. */
export function runScrollLoop({ section, stage, from, to, layout, update, isStill }: Options, pointer: Pointer) {
  let top = 0, height = 1;
  let current = NaN, frame = 0, last = 0, clock = 0, onScreen = false;
  const aim = { x: 0, y: 0 };

  const measure = () => {
    top = section.getBoundingClientRect().top + window.scrollY;
    height = stage.clientHeight || 1;
  };
  const goalNow = () => clamp((window.scrollY - top) / height, from, to);

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    pointer.x += (aim.x - pointer.x) * (1 - Math.exp(-dt * 5));
    pointer.y += (aim.y - pointer.y) * (1 - Math.exp(-dt * 5));
    const goal = goalNow();
    const settled = Math.abs(current - goal) < 0.0004;
    if (!(settled && current === goal && isStill?.(goal))) {
      current = settled ? goal : goal + (current - goal) * Math.exp(-dt * 16);
      update(current, clock);
    }
    frame = onScreen ? requestAnimationFrame(tick) : 0;
  };

  const refresh = () => {
    measure();
    layout();
    current = goalNow();
    update(current, clock);
  };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    aim.x = (e.clientX / window.innerWidth) * 2 - 1;
    aim.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  refresh();
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen || frame) return;
    // Sections above may have changed height since the last visit
    measure();
    current = goalNow();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }, { rootMargin: '10% 0px' });
  seen.observe(section);
  const resized = new ResizeObserver(refresh);
  resized.observe(stage);
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.fonts?.ready.then(() => frame !== -1 && refresh());

  return () => {
    cancelAnimationFrame(frame);
    frame = -1;
    onScreen = false;
    seen.disconnect();
    resized.disconnect();
    window.removeEventListener('pointermove', onPointer);
  };
}
