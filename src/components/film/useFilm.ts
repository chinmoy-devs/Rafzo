'use client';

import { RefObject, useEffect, useState } from 'react';
import { useMediaQuery, usePrefersReducedMotion } from '@/lib/motion/hooks';

type Mount = (section: HTMLElement, onReady: () => void) => Promise<() => void>;

/**
 * Loads a film once its section is about to be seen and removes it on unmount.
 * `load` must be a stable function. Returns true when the first frame is on the canvas.
 */
export function useFilm(ref: RefObject<HTMLElement | null>, load: () => Promise<Mount>) {
  const reduced = usePrefersReducedMotion();
  // Wide and portrait screens use different pictures, so crossing the line loads the film again
  const wide = useMediaQuery('(min-width: 1024px)');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (!section || reduced) return;
    let cancelled = false;
    let unmount: (() => void) | undefined;

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        load()
          .then((mount) => (cancelled ? undefined : mount(section, () => !cancelled && setReady(true))))
          .then((stop) => {
            if (cancelled) stop?.();
            else unmount = stop;
          })
          .catch((error) => {
            console.warn('The film is off, showing the still version.', error);
            if (!cancelled) document.documentElement.dataset.film = 'off';
          });
      },
      { rootMargin: '150% 0px' }
    );
    near.observe(section);

    return () => {
      cancelled = true;
      near.disconnect();
      unmount?.();
      setReady(false);
    };
  }, [ref, load, reduced, wide]);

  return ready;
}
