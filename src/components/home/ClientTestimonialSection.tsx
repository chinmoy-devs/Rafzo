'use client';

import React, { useRef } from 'react';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { Star } from 'lucide-react';
import { TextReveal } from '@/components/motion/TextReveal';
import { ease } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { Palette, paletteVars, vars } from './palette';
import './testimonials/testimonials.css';

interface Review extends Palette {
  name: string;
  role: string;
  date: string;
  product: string;
  quote: string;
}

const REVIEWS: Review[] = [
  {
    name: 'Olivia M.',
    role: 'Product Designer',
    date: '2 months ago',
    product: 'SonicWave Max Hi-Res Headphone',
    light: ['#c3daec', '#0f2437', '#175487'],
    dark: ['#12304a', '#e0eefa', '#86c0ee'],
    quote:
      'The frame looks even better in person. Lightweight, premium, and incredibly comfortable. From the very first glance, we felt a perfect balance of beauty and function throughout the space. Every element feels carefully selected, combining refined design with everyday comfort.',
  },
  {
    name: 'Marcus Chen',
    role: 'Sound Engineer',
    date: '3 weeks ago',
    product: 'Rafzo Acoustics Studio Drivers',
    light: ['#fbeea2', '#2a2404', '#6b5b00'],
    dark: ['#4f3f05', '#fbf2bf', '#f5de5c'],
    quote:
      'Acoustic separation on the Rafzo headphones is beyond anything I have tested in this price tier. Zero latency with gaming setups, clinical midrange reproduction, and the battery holds up effortlessly for days of active mixing.',
  },
  {
    name: 'Sophia Vance',
    role: 'Visual Effects Lead',
    date: '1 month ago',
    product: 'AreoBook Ultra 15G Laptop',
    light: ['#fbc7a4', '#38101f', '#a52a12'],
    dark: ['#45182f', '#ffe6d8', '#ff9a6e'],
    quote:
      'The AreoBook Ultra display calibration is stunning for video editing and color grading. The unibody aluminum chassis stays completely cool and silent under heavy rendering and compiling workflows.',
  },
  {
    name: 'Liam K.',
    role: 'Software Architect',
    date: '4 days ago',
    product: 'AeroPhone 16 Pro Flagship',
    light: ['#e2ddd0', '#26261d', '#595c35'],
    dark: ['#30302a', '#f1ecdf', '#cdc793'],
    quote:
      'Seamless checkout and my package arrived within 24 hours. The encrypted tamper-evident security seal and doorstep open-box inspection gave complete peace of mind before signing.',
  },
  {
    name: 'Elena Rostova',
    role: 'Spatial Designer',
    date: '2 weeks ago',
    product: 'PulseBuds Pro ANC',
    light: ['#0258b8', '#ffffff', '#ffe14d'],
    dark: ['#0a4fa3', '#ffffff', '#ffe14d'],
    quote:
      'Spatial audio imaging on PulseBuds Pro is mind-blowing. The active transparency mode sounds as natural as having nothing in my ears during long commutes, and the fit stays secure while jogging.',
  },
  {
    name: 'Daniel Lee',
    role: 'Music Producer',
    date: '1 month ago',
    product: 'AeroCylinder 3D Speaker',
    light: ['#c5ecd9', '#062a1d', '#0b6a46'],
    dark: ['#0c3a2a', '#dcf8ec', '#5fe0ab'],
    quote:
      'The 7-day return policy made it completely risk-free to test out the flagship speaker. Ended up keeping it because the sub-bass and room-filling 360-degree acoustics are unmatched at this scale.',
  },
];

/** How far each column of the wall drifts while the section passes, in px. */
const DRIFT = [60, -130, 150];

function Column({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const drift = useTransform(progress, (p) => `${(0.5 - p) * 2 * DRIFT[index]}px`);
  return (
    <motion.div className="reviews-column" style={vars({ '--drift': drift })}>
      {REVIEWS.filter((_, i) => i % DRIFT.length === index).map((review) => (
        <figure key={review.name} className="palette reviews-card" style={{ ...paletteVars(review), ...vars({ '--n': REVIEWS.indexOf(review) }) }}>
          <div role="img" aria-label="5 out of 5 stars" className="flex gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" style={{ color: 'var(--accent)' }} />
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
export const ClientTestimonialSection: React.FC = () => {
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
              <Column key={i} index={i} progress={passing} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
