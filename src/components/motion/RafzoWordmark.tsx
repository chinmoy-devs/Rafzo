'use client';

import React from 'react';
import { MotionValue, motion, useTransform } from 'framer-motion';

/** The RAFZO wordmark, one path per letter so each can move on its own. */
export const LETTERS = [
  'M-4.95911e-05 -0.20003H103.668C139.708 -0.20003 165.996 8.27997 182.532 25.24C199.068 41.776 207.336 67.428 207.336 102.196V129.544C207.336 175.76 192.072 205.016 161.544 217.312V218.584C178.504 223.672 190.376 234.06 197.16 249.748C204.368 265.436 207.972 286.424 207.972 312.712V390.94C207.972 403.66 208.396 414.048 209.244 422.104C210.092 429.736 212.212 437.368 215.604 445H144.372C141.828 437.792 140.132 431.008 139.284 424.648C138.436 418.288 138.012 406.84 138.012 390.304V308.896C138.012 288.544 134.62 274.34 127.836 266.284C121.476 258.228 110.24 254.2 94.128 254.2H69.96V445H-4.95911e-05V-0.20003ZM95.4 190.6C109.392 190.6 119.78 186.996 126.564 179.788C133.772 172.58 137.376 160.496 137.376 143.536V109.192C137.376 93.08 134.408 81.42 128.472 74.212C122.96 67.004 114.056 63.4 101.76 63.4H69.96V190.6H95.4Z',
  'M323.292 -0.20003H418.056L490.56 445H420.6L407.88 356.596V357.868H328.38L315.66 445H250.788L323.292 -0.20003ZM399.612 297.448L368.448 77.392H367.176L336.648 297.448H399.612Z',
  'M537.221 -0.20003H722.297V63.4H607.181V187.42H697.493V251.02H607.181V445H537.221V-0.20003Z',
  'M754.574 382.672L884.318 63.4H760.934V-0.20003H959.366V62.128L829.622 381.4H959.366V445H754.574V382.672Z',
  'M1112.84 451.36C1078.49 451.36 1052.2 441.608 1033.97 422.104C1015.74 402.6 1006.62 375.04 1006.62 339.424V105.376C1006.62 69.76 1015.74 42.2 1033.97 22.696C1052.2 3.19198 1078.49 -6.56002 1112.84 -6.56002C1147.18 -6.56002 1173.47 3.19198 1191.7 22.696C1209.93 42.2 1219.05 69.76 1219.05 105.376V339.424C1219.05 375.04 1209.93 402.6 1191.7 422.104C1173.47 441.608 1147.18 451.36 1112.84 451.36ZM1112.84 387.76C1137 387.76 1149.09 373.132 1149.09 343.876V100.924C1149.09 71.668 1137 57.04 1112.84 57.04C1088.67 57.04 1076.58 71.668 1076.58 100.924V343.876C1076.58 373.132 1088.67 387.76 1112.84 387.76Z',
];

function Letter({ d, index, progress }: { d: string; index: number; progress: MotionValue<number> }) {
  const start = index * 0.12;
  const y = useTransform(progress, [start, start + 0.5], [470, 0]);
  return <motion.path d={d} fill="url(#rafzo-wordmark-fill)" style={{ y }} />;
}

/** Letters climb out of the baseline one by one as `progress` runs 0 to 1. */
export function RafzoWordmark({
  progress,
  className,
}: {
  progress: MotionValue<number>;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 1220 452" fill="none" role="img" aria-label="Rafzo">
      <defs>
        <linearGradient
          id="rafzo-wordmark-fill"
          x1="609.924"
          y1="75"
          x2="609.924"
          y2="427"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="white" stopOpacity="0.2" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
      </defs>
      <g style={{ mixBlendMode: 'hard-light' }}>
        {LETTERS.map((d, i) => (
          <Letter key={i} d={d} index={i} progress={progress} />
        ))}
      </g>
    </svg>
  );
}
