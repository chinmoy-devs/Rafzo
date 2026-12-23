'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { useStageProgress } from '@/lib/motion/hooks';

interface Picture {
  src: string;
  colour: string;
  zoom: number;
}

const FIGMA = '/assets/figma/';
const phone: Picture = { src: `${FIGMA}imgImage55.png`, colour: '#bcd9ff', zoom: 1.5 };
const laptop: Picture = { src: `${FIGMA}imgImage56.png`, colour: '#ffb596', zoom: 1.7 };
const earbuds: Picture = { src: `${FIGMA}imgImage66.png`, colour: '#0582ff', zoom: 1.25 };
const watch: Picture = { src: '/assets/film/smartwatch.webp', colour: '#ffe14d', zoom: 1.7 };
const speaker: Picture = { src: `${FIGMA}imgMagnificSleekSpeakerOnMinimalistSurface775651.png`, colour: '#cdec8c', zoom: 1.8 };

const STORY: (string | Picture)[] = [
  'Our company brings together the latest electronics,',
  earbuds,
  'innovative gadgets',
  watch,
  'and trusted brands to deliver a seamless shopping experience, from smartphones',
  phone,
  'and laptops',
  laptop,
  'to smart accessories and home technology.',
  speaker,
];
const PIECES = STORY.flatMap<string | Picture>((part) => (typeof part === 'string' ? part.split(' ') : [part]));

function Piece({ piece, index, progress }: { piece: string | Picture; index: number; progress: MotionValue<number> }) {
  const start = index / (PIECES.length + 5);
  const range = [start, start + 5 / (PIECES.length + 5)];
  const opacity = useTransform(progress, range, [0.14, 1]);
  const scale = useTransform(progress, range, [0, 1]);
  const rotate = useTransform(progress, range, [-35, 0]);

  if (typeof piece === 'string') return <motion.span style={{ opacity }}>{piece}</motion.span>;
  return (
    <motion.span className="about-pill" style={{ scale, rotate, backgroundColor: piece.colour }} aria-hidden="true">
      <Image src={piece.src} alt="" fill sizes="240px" className="object-contain" style={{ transform: `scale(${piece.zoom})` }} />
    </motion.span>
  );
}

/** Large text that lights up word by word; pictures pop up between the words. */
export function CompanyStory() {
  const ref = useRef<HTMLParagraphElement>(null);
  const progress = useStageProgress(ref, ['start 0.8', 'end 0.55']);
  return (
    <section className="w-full max-w-[1440px] mx-auto px-5 lg:px-20 py-28 sm:py-44">
      <p ref={ref} className="about-story">
        {PIECES.map((piece, i) => (
          <React.Fragment key={i}>
            <Piece piece={piece} index={i} progress={progress} />{' '}
          </React.Fragment>
        ))}
      </p>
    </section>
  );
}
