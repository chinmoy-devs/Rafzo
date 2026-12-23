'use client';

import { RefObject, useSyncExternalStore } from 'react';
import { MotionValue, UseScrollOptions, useMotionValue, useScroll, useTransform } from 'framer-motion';

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** False on the server and during hydration, so markup always matches. */
export const usePrefersReducedMotion = () =>
  useMediaQuery('(prefers-reduced-motion: reduce)');

/**
 * Scroll progress of a section. With reduced motion it is frozen at `restAt`,
 * so every transform built on it shows its resting layout instead of moving.
 */
export function useStageProgress(
  target: RefObject<HTMLElement | null>,
  offset: UseScrollOptions['offset'] = ['start start', 'end end'],
  restAt = 1
): MotionValue<number> {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset });
  // Passing it through a function keeps Motion from handing ranges to native
  // ScrollTimeline animations. Those snap back to the element's base value past
  // the last stop, e.g. [0, 0.2] -> [1, 0] turns visible again after 0.2.
  const live = useTransform(scrollYProgress, (p) => p);
  const rest = useMotionValue(restAt);
  return reduced ? rest : live;
}
