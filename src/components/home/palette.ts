import { CSSProperties } from 'react';
import { MotionValue } from 'framer-motion';
import './palette.css';

/** [background, text, accent] */
export type Tones = [string, string, string];
export interface Palette {
  light: Tones;
  dark: Tones;
}

/** Inline CSS variables, animated or fixed. */
export const vars = (values: Record<`--${string}`, MotionValue | number | string>) => values as CSSProperties;

export const paletteVars = ({ light, dark }: Palette) =>
  vars({
    '--bg-light': light[0], '--ink-light': light[1], '--accent-light': light[2],
    '--bg-dark': dark[0], '--ink-dark': dark[1], '--accent-dark': dark[2],
  });
