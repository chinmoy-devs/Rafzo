import { RefObject, useState } from 'react';
import { MotionValue, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion';
import { ease, seg } from '@/lib/film/math';
import { usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import { scrollToStage } from '@/lib/motion/smoothScroll';
import { Palette, vars } from './palette';

const START = 0.05;
const END = 0.95;
/** Share of each step that is spent moving; the rest is a pause to look. */
const MOVE = 0.78;

/**
 * Scroll story with one stop per item. `position` runs from 0 to count - 1 and rests on every item.
 * With reduced motion nothing follows the scroll, and goTo() swaps the item at once.
 */
export function useStory(ref: RefObject<HTMLElement | null>, count: number) {
  const reduced = usePrefersReducedMotion();
  const [reached, setReached] = useState(0);
  const [chosen, setChosen] = useState(0);
  const progress = useStageProgress(ref);
  const step = (END - START) / (count - 1);

  const scrolled = useTransform(progress, (p) => {
    let position = 0;
    for (let k = 0; k < count - 1; k++) {
      position += seg(p, START + k * step, START + (k + MOVE) * step, ease.inOut);
    }
    return position;
  });
  const picked = useMotionValue(0);
  useMotionValueEvent(scrolled, 'change', (p) => setReached(Math.round(p)));

  const goTo = (i: number) => {
    if (reduced) {
      picked.set(i);
      setChosen(i);
    } else scrollToStage(ref.current, i === 0 ? 0 : START + (i - 1 + MOVE) * step + 0.03);
  };
  return { position: reduced ? picked : scrolled, active: reduced ? chosen : reached, goTo };
}

/** Colours of a stage that blend from one item to the next. */
export function useBlendedPalette(position: MotionValue<number>, items: Palette[]) {
  const stops = items.map((_, i) => i);
  return vars({
    '--bg-light': useTransform(position, stops, items.map((item) => item.light[0])),
    '--ink-light': useTransform(position, stops, items.map((item) => item.light[1])),
    '--accent-light': useTransform(position, stops, items.map((item) => item.light[2])),
    '--bg-dark': useTransform(position, stops, items.map((item) => item.dark[0])),
    '--ink-dark': useTransform(position, stops, items.map((item) => item.dark[1])),
    '--accent-dark': useTransform(position, stops, items.map((item) => item.dark[2])),
  });
}
