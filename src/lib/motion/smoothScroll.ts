import type Lenis from 'lenis';

/** The one Lenis instance, registered by <SmoothScroll />. Null on reduced motion. */
let instance: Lenis | null = null;

export const setLenis = (lenis: Lenis | null) => {
  instance = lenis;
};

/** Scrolls through Lenis when it runs, so native smooth scrolling never fights it. */
export function smoothScrollTo(target: number | string, offset = 0) {
  if (instance) {
    instance.scrollTo(target, { offset, duration: 1.4 });
    return;
  }
  const top =
    typeof target === 'number'
      ? target
      : (document.querySelector(target)?.getBoundingClientRect().top ?? 0) + window.scrollY;
  window.scrollTo({ top: top + offset });
}

/** Scrolls to a 0-1 progress point of a tall section that holds a sticky stage. */
export function scrollToStage(section: HTMLElement | null, progress: number) {
  if (!section) return;
  const top = section.getBoundingClientRect().top + window.scrollY;
  smoothScrollTo(top + progress * (section.offsetHeight - window.innerHeight));
}

/** Moves without an animation. For pinned stages that look the same before and after the jump. */
export function jumpTo(top: number) {
  if (instance) instance.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: 'instant' });
}
