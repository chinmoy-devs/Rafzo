'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Magnetic } from '@/components/motion/Pointer';
import { ease, lerp, seg } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { vars } from '../palette';
import './sale.css';

/** Products that drift through the sky. The larger `speed`, the closer it feels. */
const FLOATERS = [
  { src: '/assets/figma/imgImage66.png', at: 'left-[-4%] lg:left-[28%] top-[42%] lg:top-[66%] w-[34vw] lg:w-[12.5vw]', speed: 95, turn: -26 },
  { src: '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png', at: 'right-[-4%] lg:right-[20%] top-[50%] lg:top-[60%] w-[32vw] lg:w-[14vw]', speed: 130, turn: 30 },
  { src: '/assets/figma/imgImage81.png', at: 'left-[21%] top-[4%] w-[9vw] hidden lg:block', speed: 50, turn: 40 },
  { src: '/assets/figma/imgImage82.png', at: 'right-[17%] top-[6%] w-[11vw] hidden lg:block', speed: 64, turn: -30 },
];

function Floater({ src, at, speed, turn, progress }: (typeof FLOATERS)[number] & { progress: MotionValue<number> }) {
  const y = useTransform(progress, (p) => `${(1 - p) * speed}svh`);
  const rotate = useTransform(progress, (p) => (1 - p) * turn * 2 - turn * 0.35);
  return (
    <motion.div className={`sale-floater ${at}`} style={{ y, rotate }}>
      <Image src={src} alt="" width={600} height={600} sizes="(min-width: 1024px) 17vw, 34vw" className="w-full h-auto" />
    </motion.div>
  );
}

/** The discount counts up while a hand with a phone rises and pushes the number apart. */
export function MegaSale() {
  const ref = useRef<HTMLElement>(null);
  // Starts while the sky is still coming in, so there is less to scroll
  const progress = useStageProgress(ref, ['start 0.75', 'end end']);

  const percent = useTransform(progress, (p) => Math.round(70 * seg(p, 0.12, 0.72, ease.out)));
  const part = useTransform(progress, (p) => seg(p, 0.42, 0.86, ease.inOut));
  const phoneY = useTransform(progress, (p) => `${(1 - seg(p, 0.3, 0.92, ease.out)) * 104}%`);
  const phoneTurn = useTransform(progress, (p) => lerp(16, 0, seg(p, 0.3, 0.95, ease.out)));
  const skyY = useTransform(progress, (p) => `${lerp(5, -5, p)}%`);
  const textY = useTransform(progress, (p) => (1 - seg(p, 0.35, 0.75, ease.out)) * 60);
  const textOpacity = useTransform(progress, (p) => seg(p, 0.35, 0.6));

  return (
    <section ref={ref} aria-label="Mega Sale" className="relative h-[210svh] motion-reduce:h-svh">
      <div className="sale sticky top-0 h-svh min-h-[560px] overflow-hidden">
        <motion.div className="sale-sky" style={{ y: skyY }}>
          <Image src="/assets/figma/imgImage63.png" alt="" fill sizes="100vw" className="object-cover" />
        </motion.div>
        <div className="sale-stars" />

        <motion.div aria-hidden="true" className="sale-number tabular-nums" style={vars({ '--part': part })}>
          <motion.span>{percent}</motion.span>
          <span className="text-[#ffe14d]">%</span>
        </motion.div>

        <div aria-hidden="true">
          {FLOATERS.map((floater) => (
            <Floater key={floater.src} {...floater} progress={progress} />
          ))}
          <motion.div className="sale-phone" style={{ x: '-50%', y: phoneY, rotate: phoneTurn, transformOrigin: '50% 100%' }}>
            <Image
              src="/assets/figma/imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png"
              alt=""
              fill
              sizes="(min-width: 1024px) 63vh, 90vw"
              className="object-contain object-bottom"
            />
          </motion.div>
        </div>

        <motion.div
          className="relative z-10 h-full max-w-[1600px] mx-auto px-5 lg:px-20 pt-[92px] pb-6 lg:pb-12 flex flex-col justify-between lg:justify-end"
          style={{ y: textY, opacity: textOpacity }}
        >
          <h2 className="text-[34px] lg:text-[64px] leading-none" style={{ fontFamily: '"Berkshire Swash", cursive, serif' }}>
            Mega Sale
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-4 lg:mt-4">
            <p className="text-lg lg:text-2xl font-medium">Save up to 70% off</p>
            <Magnetic>
              <Link href="/discount" className="inline-flex items-center gap-2.5 h-12 lg:h-14 px-6 lg:px-8 rounded-full bg-white !text-[#04214a] text-base lg:text-lg font-medium whitespace-nowrap">
                Shop the Sale
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
