'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { useBlendedPalette } from '@/components/home/useStory';
import { Palette } from '@/components/home/palette';
import { ease, lerp, seg } from '@/lib/film/math';
import { usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';

const COLOURS: Palette[] = [
  { light: ['#ffe14d', '#201a00', '#201a00'], dark: ['#4d3d00', '#ffe882', '#ffe882'] },
  { light: ['#cdec8c', '#1b2a04', '#1b2a04'], dark: ['#23400a', '#dcff96', '#dcff96'] },
];
const MISSION = 'To deliver reliable electronics, exceptional value, and a smooth shopping experience for every customer.';
const VISION = 'To become a trusted destination for innovative technology and smarter everyday living.';

/** The V between the legs of an M, 100 units high. `k` widens its arms to the width of a real V. */
const vShape = (k: number) => {
  const [w, arm] = [lerp(116, 100, k), lerp(20, 21, k)];
  const [left, right, mid] = [58 - w / 2, 58 + w / 2, 58];
  const foot = lerp(9.5, 11.5, k);
  const crotch = lerp(72, 74, k);
  return `${left},0 ${left + arm},0 ${mid},${crotch} ${right - arm},0 ${right},0 ${mid + foot},100 ${mid - foot},100`;
};

/** "Mission" turns into "Vision": the M loses its legs, and one s folds away. */
export function MissionVision() {
  const section = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const progress = useStageProgress(section, ['start start', 'end end'], 0);
  const morph = useTransform(progress, (p) => seg(p, 0.3, 0.62, ease.inOut));
  const palette = useBlendedPalette(morph, COLOURS);
  const missionOpacity = useTransform(progress, [0.27, 0.38], [1, 0]);
  const missionY = useTransform(progress, [0.27, 0.38], [0, -40]);
  const visionOpacity = useTransform(progress, [0.52, 0.64], [0, 1]);
  const visionY = useTransform(progress, [0.52, 0.64], [40, 0]);

  const draw = (k: number) => {
    const el = word.current;
    if (!el) return;
    el.querySelectorAll('rect').forEach((leg) => leg.setAttribute('height', String(100 * Math.max(0, 1 - k * 1.3))));
    el.querySelector('polygon')!.setAttribute('points', vShape(k));
    const spare = el.querySelector<HTMLElement>('.mission-spare')!;
    spare.style.transform = `scaleX(${1 - k})`;
    spare.style.opacity = String(1 - k * k);
    spare.style.marginRight = `${-spare.offsetWidth * k}px`;
    // A V leans away from the next letter, so that one moves closer
    el.querySelector('svg')!.style.marginRight = `${lerp(0.035, -0.075, k)}em`;
  };
  useMotionValueEvent(morph, 'change', draw);
  useEffect(() => draw(morph.get()), [morph]);

  if (reduced) {
    return (
      <motion.section className="mission palette" style={palette}>
        <div className="mission-stage !h-auto !py-24 !gap-16">
          {[
            ['Our Mission', MISSION],
            ['Our Vision', VISION],
          ].map(([title, text]) => (
            <div key={title} className="mission-copy">
              <h2 className="about-title mb-6 text-[clamp(56px,11vw,160px)] !text-[var(--ink)]">{title}</h2>
              <p style={{ gridArea: 'auto' }}>{text}</p>
            </div>
          ))}
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section ref={section} className="mission palette" style={palette}>
      <div className="mission-stage">
        <h2 className="sr-only">Our Mission and Our Vision</h2>
        <div ref={word} className="mission-word" aria-hidden="true">
          <svg viewBox="0 0 116 100">
            <rect x="0" y="0" width="19" height="100" />
            <rect x="97" y="0" width="19" height="100" />
            <polygon points={vShape(0)} />
          </svg>
          <span>is</span>
          <span className="mission-spare">s</span>
          <span>ion</span>
        </div>
        <div className="mission-copy">
          <motion.p style={{ opacity: missionOpacity, y: missionY }}>
            <span className="sr-only">Our Mission: </span>
            {MISSION}
          </motion.p>
          <motion.p style={{ opacity: visionOpacity, y: visionY }}>
            <span className="sr-only">Our Vision: </span>
            {VISION}
          </motion.p>
        </div>
      </div>
    </motion.section>
  );
}
