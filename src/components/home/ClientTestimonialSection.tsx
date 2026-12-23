'use client';

import React, { useRef } from 'react';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { Star } from 'lucide-react';
import { TextReveal } from '@/components/motion/TextReveal';
import { ease } from '@/lib/film/math';
import type { Review } from '@/lib/data/reviews';
import { useStageProgress } from '@/lib/motion/hooks';
import { Palette, paletteVars, vars } from './palette';
import './testimonials/testimonials.css';

/** The cards take these colours in turn. */
const COLOURS: Palette[] = [
  { light: ['#c3daec', '#0f2437', '#175487'], dark: ['#12304a', '#e0eefa', '#86c0ee'] },
  { light: ['#fbeea2', '#2a2404', '#6b5b00'], dark: ['#4f3f05', '#fbf2bf', '#f5de5c'] },
  { light: ['#fbc7a4', '#38101f', '#a52a12'], dark: ['#45182f', '#ffe6d8', '#ff9a6e'] },
  { light: ['#e2ddd0', '#26261d', '#595c35'], dark: ['#30302a', '#f1ecdf', '#cdc793'] },
  { light: ['#0258b8', '#ffffff', '#ffe14d'], dark: ['#0a4fa3', '#ffffff', '#ffe14d'] },
  { light: ['#c5ecd9', '#062a1d', '#0b6a46'], dark: ['#0c3a2a', '#dcf8ec', '#5fe0ab'] },
];

/** How far each column of the wall drifts while the section passes, in px. */
const DRIFT = [60, -130, 150];

function Column({ reviews, index, progress }: { reviews: Review[]; index: number; progress: MotionValue<number> }) {
  const drift = useTransform(progress, (p) => `${(0.5 - p) * 2 * DRIFT[index]}px`);
  return (
    <motion.div className="reviews-column" style={vars({ '--drift': drift })}>
      {reviews.map((review, n) => n % DRIFT.length === index && (
        <figure key={n} className="palette reviews-card" style={{ ...paletteVars(COLOURS[n % COLOURS.length]), ...vars({ '--n': n }) }}>
          <div role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" style={{ color: 'var(--accent)', opacity: i < review.rating ? 1 : 0.28 }} />
            ))}
          </div>
          <blockquote className="reviews-quote">{review.quote}</blockquote>
          <figcaption className="mt-auto pt-6 flex items-end justify-between gap-4">
            <span>
              <span className="block text-lg font-medium">{review.name}</span>
              <span className="palette-soft block text-[15px]">{review.role}</span>
              <span className="palette-soft block text-[15px]">{review.product}</span>
            </span>
            <span className="palette-soft text-[15px] whitespace-nowrap">{review.date}</span>
          </figcaption>
        </figure>
      ))}
    </motion.div>
  );
}

/** Wall of reviews. It lies back in 3D when it comes in, then stands up to be read. */
export const ClientTestimonialSection: React.FC<{ reviews: Review[] }> = ({ reviews }) => {
  const ref = useRef<HTMLDivElement>(null);
  const standing = useStageProgress(ref, ['start end', 'start 0.25']);
  const passing = useStageProgress(ref, ['start end', 'end start'], 0.5);
  const lean = useTransform(standing, (p) => 1 - ease.soft(p));

  return (
    <section
      id="testimonials"
      className="w-full overflow-clip bg-white dark:bg-[#020d18] text-slate-900 dark:text-white pt-20 lg:pt-32 pb-24 lg:pb-44"
    >
      <div className="max-w-[1600px] mx-auto px-5 lg:px-20">
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5 lg:gap-16 items-end">
          <TextReveal
            text="What Our Clients Say"
            className="text-[clamp(44px,6.6vw,108px)] font-semibold tracking-[-0.05em] leading-[0.98] [font-family:var(--font-geist-sans)] text-slate-900 dark:text-white"
          />
          <p className="text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-[30em] lg:pb-3">
            Unedited reviews and genuine experiences from audio connoisseurs, creative professionals, and tech enthusiasts.
          </p>
        </div>

        <div ref={ref} className="reviews mt-10 lg:mt-20">
          <motion.div className="reviews-wall" style={vars({ '--lean': lean })}>
            {DRIFT.map((_, i) => (
              <Column key={i} reviews={reviews} index={i} progress={passing} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
