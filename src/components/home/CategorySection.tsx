'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Magnetic } from '@/components/motion/Pointer';
import { TextReveal } from '@/components/motion/TextReveal';
import { clamp, lerp } from '@/lib/film/math';
import { Palette, vars } from './palette';
import { useBlendedPalette, useStory } from './useStory';
import './category/category.css';

/** The accent of each palette is the colour of the product's disc. */
interface CategoryItem extends Palette {
  id: string;
  name: string;
  count: number;
  image: string;
  slug: string;
  /** Size of the name in vw, so that every name spans the stage. */
  fit: number;
  /** Evens out the empty space around the cutouts. */
  zoom: number;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: '1',
    name: 'Smartwatches',
    count: 225,
    image: '/assets/film/smartwatch.webp',
    slug: 'wearables',
    fit: 11.9,
    zoom: 1.12,
    light: ['#d3f3e4', '#062a1d', '#35c98d'],
    dark: ['#06201a', '#dcf8ec', '#1fa873'],
  },
  {
    id: '2',
    name: 'Earbuds',
    count: 585,
    image: '/assets/figma/imgImage66.png',
    slug: 'audio',
    fit: 19.6,
    zoom: 0.86,
    light: ['#d3e7ff', '#04214a', '#0582ff'],
    dark: ['#061a33', '#dcebff', '#0a74e0'],
  },
  {
    id: '3',
    name: 'Headphones',
    count: 776,
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    slug: 'audio',
    fit: 13.6,
    zoom: 1.4,
    light: ['#fff0b8', '#2f2400', '#ffc93c'],
    dark: ['#241c04', '#fff3cd', '#e5ae1c'],
  },
  {
    id: '4',
    name: 'Speakers',
    count: 925,
    image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png',
    slug: 'audio',
    fit: 17.2,
    zoom: 1.08,
    light: ['#ffe0d2', '#3b1206', '#ff7a4a'],
    dark: ['#2a1009', '#ffe6db', '#e8602f'],
  },
];

interface CategorySectionProps {
  onSelectCategory?: (slug: string) => void;
  /** Home page: wait pinned behind the speaker film, which opens onto this section. */
  afterFilm?: boolean;
}

/** Place on the ring: 0 is the front, a quarter turn is one product. */
function useOrbit(position: MotionValue<number>, index: number) {
  const depth = (p: number) => Math.cos(((index - p) * Math.PI) / 2);
  const near = (p: number) => Math.pow((depth(p) + 1) / 2, 1.75);
  const x = useTransform(position, (p) => `${Math.sin(((index - p) * Math.PI) / 2) * 41}vw`);
  const y = useTransform(position, (p) => `${(depth(p) - 1) * 7}svh`);
  const scale = useTransform(position, (p) => lerp(0.24, 1, near(p)));
  // The one at the back would only peek out from behind the front product
  const opacity = useTransform(position, (p) => clamp((depth(p) + 0.75) * 2.5));
  const zIndex = useTransform(position, (p) => Math.round(depth(p) * 10) + 10);
  return { x, y, scale, opacity, zIndex };
}

function Disc({ item, index, position }: { item: CategoryItem; index: number; position: MotionValue<number> }) {
  const orbit = useOrbit(position, index);
  return (
    <motion.div
      className="category-disc"
      style={{ ...orbit, ...vars({ '--disc-light': item.light[2], '--disc-dark': item.dark[2] }) }}
    />
  );
}

function Product({ item, index, position, onPick }: { item: CategoryItem; index: number; position: MotionValue<number>; onPick: () => void }) {
  const orbit = useOrbit(position, index);
  const rotate = useTransform(position, (p) => clamp(index - p, -1, 1) * 24);
  return (
    <motion.div className="category-product cursor-pointer" style={{ ...orbit, rotate }} onClick={onPick}>
      <div style={{ animationDelay: `${index * -1.4}s` }}>
        <Image
          src={item.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 46vw, 90vw"
          className="object-contain"
          style={{ transform: `scale(${item.zoom})` }}
        />
      </div>
    </motion.div>
  );
}

function Word({ item, index, position }: { item: CategoryItem; index: number; position: MotionValue<number> }) {
  const x = useTransform(position, (p) => `calc(-50% + ${(index - p) * 108}vw)`);
  const visibility = useTransform(position, (p) => (Math.abs(index - p) < 0.98 ? 'visible' : 'hidden'));
  return (
    <motion.span className="category-word" style={{ x, y: '-50%', visibility, ...vars({ '--fit': item.fit }) }}>
      {item.name}
    </motion.span>
  );
}

function Tab({ item, index, open, position, onPick }: { item: CategoryItem; index: number; open: boolean; position: MotionValue<number>; onPick: () => void }) {
  const scaleX = useTransform(position, (p) => clamp(p - index + 1));
  return (
    <button type="button" onClick={onPick} aria-pressed={open} aria-label={item.name} className="py-3 text-left cursor-pointer">
      <span className="category-bar">
        <motion.span style={{ scaleX }} />
      </span>
      <span className={`hidden sm:flex items-baseline justify-between gap-3 pt-3 transition-opacity duration-300 ${open ? '' : 'opacity-70 hover:opacity-100'}`}>
        <span className="text-lg lg:text-xl font-medium">{item.name}</span>
        <span className="text-sm lg:text-base tabular-nums">{item.count}</span>
      </span>
    </button>
  );
}

export const CategorySection: React.FC<CategorySectionProps> = ({ onSelectCategory, afterFilm = false }) => {
  const storyRef = useRef<HTMLDivElement>(null);
  const { position, active, goTo } = useStory(storyRef, CATEGORIES.length);
  const colours = useBlendedPalette(position, CATEGORIES);
  const current = CATEGORIES[active];

  return (
    <section id="categories" className={`relative w-full ${afterFilm ? 'film-next' : 'h-[340svh] motion-reduce:h-svh'}`}>
      <div ref={storyRef} className="category-story pointer-events-none" />
      <motion.div className="palette category sticky top-0 h-svh min-h-[560px] overflow-hidden" style={colours}>
        <div aria-hidden="true">
          <div className="absolute inset-0 isolate">
            {CATEGORIES.map((item, i) => (
              <Disc key={item.id} item={item} index={i} position={position} />
            ))}
          </div>
          <div className="absolute inset-0 isolate select-none pointer-events-none">
            {CATEGORIES.map((item, i) => (
              <Word key={item.id} item={item} index={i} position={position} />
            ))}
          </div>
          <div className="absolute inset-0 isolate">
            {CATEGORIES.map((item, i) => (
              <Product
                key={item.id}
                item={item}
                index={i}
                position={position}
                onPick={() => (i === active ? onSelectCategory?.(item.slug) : goTo(i))}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 h-full max-w-[1600px] mx-auto px-5 lg:px-20 pt-[100px] lg:pt-[112px] pb-5 lg:pb-8 flex flex-col justify-between pointer-events-none">
          <TextReveal text="Shop By Category" className="text-3xl lg:text-[44px] font-normal tracking-tight leading-none" />

          <div className="pointer-events-auto">
            <div className="flex items-center justify-between gap-4 pb-3 lg:pb-5">
              <p className="text-base lg:text-xl font-medium tabular-nums">{current.count} products</p>
              <Magnetic>
                <Link
                  href="/shop"
                  onClick={(e) => {
                    if (!onSelectCategory) return;
                    e.preventDefault();
                    onSelectCategory(current.slug);
                  }}
                  aria-label={`View all ${current.name}`}
                  className="palette-button inline-flex items-center gap-2.5 h-12 lg:h-14 px-6 lg:px-8 rounded-full text-base lg:text-lg font-medium whitespace-nowrap"
                >
                  View All
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </Magnetic>
            </div>
            <div className="grid grid-cols-4 gap-2 lg:gap-6">
              {CATEGORIES.map((item, i) => (
                <Tab key={item.id} item={item} index={i} open={i === active} position={position} onPick={() => goTo(i)} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
