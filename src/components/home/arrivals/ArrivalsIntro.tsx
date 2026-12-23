'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import { Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { Palette, paletteVars, vars } from '../palette';
import './intro.css';

interface Tile extends Palette {
  image: string;
  /** Cutouts stand on their colour and stick out of the tile; photos fill it. */
  cutout?: boolean;
  /** Offset from the middle, in vw and svh. */
  x: number;
  y: number;
  /** Width in vw. */
  w: number;
  ratio: number;
  turn: number;
}

/** In the order in which they pass. They keep to the corners, clear of the headline. */
const TILES: Tile[] = [
  { image: '/assets/figma/imgRectangle896.png', x: -29, y: -27, w: 20, ratio: 1.15, turn: -5, light: ['#9cc3e0', '#0f2437', '#175487'], dark: ['#23506f', '#e0eefa', '#86c0ee'] },
  { image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png', cutout: true, x: 31, y: 28, w: 17, ratio: 1, turn: 6, light: ['#ffd25a', '#2f2400', '#6b5200'], dark: ['#d9a21b', '#221900', '#221900'] },
  { image: '/assets/figma/imgRectangle897.png', x: 28, y: -29, w: 21, ratio: 1.2, turn: 4, light: ['#cfc8b4', '#26261d', '#595c35'], dark: ['#5b594c', '#f1ecdf', '#cdc793'] },
  { image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png', cutout: true, x: -32, y: 27, w: 15, ratio: 0.85, turn: -7, light: ['#ff9a73', '#3b1206', '#3b1206'], dark: ['#d9562a', '#ffffff', '#ffffff'] },
  { image: '/assets/figma/imgRectangle898.png', x: -24, y: -31, w: 20, ratio: 1.1, turn: 5, light: ['#fbc7a4', '#38101f', '#a52a12'], dark: ['#7a2f49', '#ffe6d8', '#ff8f5e'] },
  { image: '/assets/film/smartwatch.webp', cutout: true, x: 33, y: 25, w: 17, ratio: 1, turn: -6, light: ['#9fe3c5', '#062a1d', '#0b6a46'], dark: ['#1b7f5b', '#e4fbf1', '#7cf0c0'] },
  { image: '/assets/figma/imgImage59.png', cutout: true, x: 25, y: -30, w: 18, ratio: 1, turn: 6, light: ['#cdec8c', '#1b2a04', '#3f5f0c'], dark: ['#5c8019', '#f4ffdc', '#dcff96'] },
  { image: '/assets/figma/imgImage55.png', cutout: true, x: -28, y: 29, w: 16, ratio: 0.9, turn: -4, light: ['#bcd9ff', '#04214a', '#0258b8'], dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'] },
];

export function ArrivalsIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  // Already moving while the stage slides in
  const progress = useStageProgress(ref, ['start 0.7', 'end end'], 0.42);
  const lookX = useMotionValue(0);
  const lookY = useMotionValue(0);
  const x = useSpring(lookX, { stiffness: 60, damping: 18 });
  const y = useSpring(lookY, { stiffness: 60, damping: 18 });

  return (
    <div ref={ref} className="arrivals-intro">
      <motion.div
        className="arrivals-intro-stage"
        style={vars({ '--p': progress, '--look-x': x, '--look-y': y })}
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return;
          lookX.set((e.clientX / window.innerWidth) * 2 - 1);
          lookY.set((e.clientY / window.innerHeight) * 2 - 1);
        }}
      >
        <div className="arrivals-intro-space" aria-hidden="true">
          {TILES.map((tile, i) => (
            <div
              key={tile.image}
              className="palette arrivals-intro-tile"
              style={{
                ...paletteVars(tile),
                ...vars({ '--at': 0.28 + i * 0.08, '--x': tile.x, '--y': tile.y, '--w': tile.w, '--ratio': tile.ratio, '--turn': tile.turn }),
              }}
            >
              <Image
                src={tile.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 30vw, 50vw"
                className={tile.cutout ? 'object-contain scale-[1.28]' : 'object-cover rounded-[inherit]'}
              />
            </div>
          ))}
        </div>

        <div className="relative px-5 text-center">
          <TextReveal
            text="New Arrivals"
            className="text-[clamp(64px,12vw,220px)] font-semibold tracking-[-0.06em] leading-[0.9] [font-family:var(--font-geist-sans)]"
          />
          <Reveal delay={0.3} y={24}>
            <p className="mt-5 lg:mt-7 mx-auto max-w-[34ch] sm:max-w-[44ch] text-base lg:text-lg text-balance leading-relaxed">
              Discover the latest tech and newest gadgets, carefully selected to upgrade your everyday digital experience.
            </p>
          </Reveal>
        </div>
      </motion.div>
    </div>
  );
}
