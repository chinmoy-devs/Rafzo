'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Digit, useCountdown } from '@/components/motion/Countdown';
import { Magnetic } from '@/components/motion/Pointer';
import { clamp, ease, lerp, seg } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { paletteVars } from '../palette';
import './flash.css';

const COLOURS = paletteVars({
  light: ['#fbeea2', '#2a2404', '#2a2404'],
  dark: ['#191604', '#fbf2bf', '#f5de5c'],
});
const two = (n: number) => String(n).padStart(2, '0');

function Time() {
  const { hours, minutes, seconds } = useCountdown();
  return (
    <div className="flash-time">
      {[hours, minutes, seconds].map((value, i) => (
        <span key={i} className="flex">
          {[...two(value)].map((digit, d) => (
            <Digit key={d} value={digit} />
          ))}
        </span>
      ))}
    </div>
  );
}

/** Flash sale. Starts inside the seconds of a watch and pulls back until the whole watch is in view. */
export function FlashDeal() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useStageProgress(ref);
  const [size, setSize] = useState({ w: 1440, h: 900 });

  useEffect(() => {
    if (!stage.current) return;
    const seen = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    seen.observe(stage.current);
    return () => seen.disconnect();
  }, []);

  const wide = size.w >= 1024;
  const watch = size.h * (wide ? 1.24 : 0.72);
  const digits = watch * 0.122;
  // At the start the two digits of the seconds fill the stage
  const near = Math.min((size.w * 0.82) / (digits * 1.24), (size.h * 0.86) / digits);
  const end = wide ? { x: size.w * 0.235, y: size.h * 0.03, turn: 9 } : { x: 0, y: size.h * -0.17, turn: 7 };

  const zoom = useTransform(progress, (p) => ease.inOut(clamp((p - 0.06) / 0.62)));
  const scale = useTransform(zoom, (z) => Math.exp(lerp(Math.log(near), 0, z)));
  const x = useTransform(zoom, (z) => end.x * ease.soft(z));
  // The seconds are the lowest of three rows, so the watch hangs higher until the camera is back
  const y = useTransform(zoom, (z) => end.y * z - digits * 1.06 * Math.exp(lerp(Math.log(near), 0, z)) * (1 - z));
  const rotate = useTransform(zoom, (z) => end.turn * ease.in(z));
  const iris = useTransform(zoom, (z) => 1 + 11 * Math.pow(1 - clamp(z / 0.62), 2.2));

  const rise = (i: number) => (p: number) => 1 - seg(p, 0.52 + i * 0.05, 0.76 + i * 0.05, ease.out);
  const lines = [useTransform(progress, rise(0)), useTransform(progress, rise(1)), useTransform(progress, rise(2))];
  const lineY = [
    useTransform(lines[0], (v) => `${v * 115}%`),
    useTransform(lines[1], (v) => `${v * 115}%`),
    useTransform(lines[2], (v) => `${v * 115}%`),
  ];
  const restOpacity = useTransform(progress, (p) => seg(p, 0.7, 0.88));
  const restY = useTransform(restOpacity, (v) => (1 - v) * 40);

  return (
    <section ref={ref} aria-label="Flash sale" className="relative h-[270svh] motion-reduce:h-svh">
      <div ref={stage} className="palette flash sticky top-0 h-svh min-h-[560px] overflow-hidden" style={COLOURS}>
        <motion.div aria-hidden="true" className="flash-watch" style={{ x, y, scale, rotate }}>
          <Image src="/assets/film/watch.webp" alt="" fill sizes="(min-width: 1024px) 62vh, 36vh" />
          <div className="flash-glass">
            <motion.div className="flash-iris" style={{ scale: iris }} />
            <Time />
          </div>
        </motion.div>

        <div className="relative z-10 h-full max-w-[1600px] mx-auto px-5 lg:px-20 pb-7 lg:pb-0 flex flex-col justify-end lg:justify-center">
          <h2 className="font-semibold tracking-[-0.05em] leading-[0.98] text-[clamp(48px,8vw,136px)]" style={{ fontFamily: 'var(--font-geist-sans)' }}>
            <span className="sr-only">Upgrade Your Tech</span>
            {['Upgrade', 'Your', 'Tech'].map((word, i) => (
              <span key={word} aria-hidden="true" className="inline-block lg:block overflow-hidden align-bottom pb-[0.16em] -mb-[0.12em] pr-[0.2em]">
                <motion.span className="inline-block" style={{ y: lineY[i] }}>
                  {word}
                </motion.span>
              </span>
            ))}
          </h2>
          <motion.div style={{ opacity: restOpacity, y: restY }}>
            <p className="palette-soft mt-3 lg:mt-7 max-w-[27em] text-base lg:text-xl leading-relaxed">
              Get exclusive deals on selected electronics before the offer ends with exclusive discounts on our latest hardware.
            </p>
            <div className="mt-5 lg:mt-9">
              <Magnetic>
                <Link href="/shop" className="inline-flex items-center gap-2.5 h-12 lg:h-14 px-6 lg:px-8 rounded-full bg-[var(--accent)] text-[var(--bg)] text-base lg:text-lg font-medium whitespace-nowrap">
                  Shop Flash Sale
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </Magnetic>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
