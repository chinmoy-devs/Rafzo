'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MotionValue, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight, Plus } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';
import { clamp, ease, lerp, seg } from '@/lib/film/math';
import { EASE_OUT, useMediaQuery, usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import { jumpTo, scrollToStage } from '@/lib/motion/smoothScroll';
import { TextReveal } from '@/components/motion/TextReveal';
import { Palette, paletteVars, vars } from './palette';
import './featured/featured.css';

interface FeaturedItem extends Palette {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  badges?: string[];
  image: string;
  /** [zoom, x %, y %] that make every cutout fill the same square, whatever empty space its file has. */
  frame: [number, number, number];
}

const FEATURED_ITEMS: FeaturedItem[] = [
  {
    id: 'feat-1',
    name: 'Smartphones',
    category: 'smartphones',
    price: 799,
    originalPrice: 1065,
    badges: ['25% OFF'],
    image: '/assets/figma/imgImage55.png',
    frame: [1.17, 0, 1.4],
    light: ['#bcd9ff', '#04214a', '#0258b8'],
    dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'],
  },
  {
    id: 'feat-2',
    name: 'Laptops',
    category: 'laptops',
    price: 999,
    originalPrice: 1299,
    image: '/assets/figma/imgImage56.png',
    frame: [1.59, -3.4, 0],
    light: ['#e2ddd0', '#26261d', '#595c35'],
    dark: ['#5b594c', '#f6f1e4', '#d8d29c'],
  },
  {
    id: 'feat-3',
    name: 'Headphones',
    category: 'audio',
    price: 129,
    originalPrice: 175,
    badges: ['Trending'],
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    frame: [1.73, 0.5, -2.7],
    light: ['#ffd25a', '#2f2400', '#6b5200'],
    dark: ['#d9a21b', '#221900', '#221900'],
  },
  {
    id: 'feat-4',
    name: 'Smartwatches',
    category: 'wearables',
    price: 299,
    originalPrice: 399,
    badges: ['25% OFF'],
    image: '/assets/film/smartwatch.webp',
    frame: [1.53, 0, -1.2],
    light: ['#9fe3c5', '#062a1d', '#0b6a46'],
    dark: ['#1b7f5b', '#e4fbf1', '#7cf0c0'],
  },
  {
    id: 'feat-5',
    name: 'Speakers',
    category: 'audio',
    price: 179,
    originalPrice: 239,
    badges: ['25% OFF', 'Best Seller'],
    image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png',
    frame: [1.23, 0, -3.3],
    light: ['#ff9a73', '#3b1206', '#3b1206'],
    dark: ['#d9562a', '#ffffff', '#ffffff'],
  },
  {
    id: 'feat-6',
    name: 'Cameras',
    category: 'cameras',
    price: 899,
    originalPrice: 1199,
    image: '/assets/figma/imgRealisticDigitalPhotoCameraTripod1.png',
    frame: [1.17, -1.1, -7.2],
    light: ['#cfd8e3', '#10151c', '#0258b8'],
    dark: ['#4c5c70', '#f1f6fc', '#a9d1ff'],
  },
  {
    id: 'feat-7',
    name: 'Printers',
    category: 'accessories',
    price: 599,
    originalPrice: 799,
    badges: ['Best Seller'],
    image: '/assets/figma/imgImage58.png',
    frame: [1.15, 0, -2.3],
    light: ['#fbc7a4', '#38101f', '#a52a12'],
    dark: ['#7a2f49', '#ffe6d8', '#ffb596'],
  },
  {
    id: 'feat-8',
    name: 'Gaming',
    category: 'gaming',
    price: 499,
    originalPrice: 665,
    badges: ['25% OFF'],
    image: '/assets/figma/imgImage59.png',
    frame: [1.09, -4.3, 0],
    light: ['#cdec8c', '#1b2a04', '#3f5f0c'],
    dark: ['#5c8019', '#f4ffdc', '#dcff96'],
  },
];
const ALL: Palette = { light: ['#0582ff', '#ffffff', '#ffffff'], dark: ['#0258b8', '#ffffff', '#ffffff'] };

/** Filter label -> product. The first one shows everything. */
const FILTERS: Record<string, string | null> = {
  'All Product': null,
  Headphones: 'Headphones',
  Laptop: 'Laptops',
  Speaker: 'Speakers',
  Gaming: 'Gaming',
};

/** Scroll distance from one card to the next, in svh. */
const STEP = 40;

/** One card on the rim. It knows how far it is from the top of the wheel. */
function Spoke({ slot, position, colours, onPick, children }: { slot: number; position: MotionValue<number>; colours: Palette; onPick: () => void; children: React.ReactNode }) {
  const near = useTransform(position, (p) => ease.soft(clamp(1 - Math.abs(slot - p))));
  const side = useTransform(position, (p) => clamp(slot - p, -1, 1));
  return (
    <motion.div className="featured-spoke" style={vars({ '--slot': slot, '--near': near, '--side': side })} onFocus={(e) => e.target.matches(':focus-visible') && onPick()} onClick={onPick}>
      <div className="palette featured-card" style={paletteVars(colours)}>
        {children}
      </div>
    </motion.div>
  );
}

export const FeaturedProductsSection: React.FC = () => {
  const { addToCart } = useCart();
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [filter, setFilter] = useState('All Product');

  const items = FEATURED_ITEMS.filter((item) => !FILTERS[filter] || item.name === FILTERS[filter]);
  // The last card leads to the shop
  const last = items.length;
  // Wide screens show several cards, so the wheel starts and stops with a card on both sides
  const wide = useMediaQuery('(min-width: 1024px)');
  const edge = wide ? Math.min(1, last / 2) : 0;
  const travel = last - 2 * edge;

  const progress = useStageProgress(ref);
  const scrolled = useTransform(progress, (p) => {
    if (travel <= 0) return edge;
    const at = edge + clamp((p - 0.02) / 0.94) * travel;
    const k = Math.min(Math.floor(at), last - 1);
    // Slows down at every card, without ever stopping
    return k + lerp(at - k, ease.soft(at - k), 0.8);
  });
  const picked = useMotionValue(0);
  const chosen = useTransform(picked, (p) => clamp(p, edge, last - edge));
  const position = reduced ? chosen : scrolled;

  // The cards open like a hand of cards: once when the section comes in, and after every filter
  const entrance = useStageProgress(ref, ['start end', 'start start']);
  const dealt = useMotionValue(1);
  const spread = useTransform(() => (reduced ? 1 : lerp(0.16, 1, seg(entrance.get(), 0.35, 1, ease.out)) * dealt.get()));

  const goTo = (slot: number) => {
    if (reduced) picked.set(slot);
    else if (travel > 0) scrollToStage(ref.current, 0.02 + (clamp(slot - edge, 0, travel) / travel) * 0.94);
  };

  const isFirst = useRef(true);
  useLayoutEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    // The section has a new length. Its pinned stage looks the same from the start, so nobody sees the jump
    picked.set(0);
    const top = ref.current!.getBoundingClientRect().top;
    if (top < 0) jumpTo(top + window.scrollY + 1);
    if (reduced) return;
    const deal = animate(dealt, [0, 1], { duration: 1, ease: EASE_OUT });
    return () => deal.stop();
    // Only a new filter deals the cards again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleAdd = (item: FeaturedItem) => {
    const prod: Product = {
      _id: item.id,
      name: `Rafzo ${item.name} Pro`,
      slug: `rafzo-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
      tagline: 'High Performance Electronic Hardware',
      price: item.price,
      originalPrice: item.originalPrice,
      discountPercentage: 25,
      category: item.category,
      brand: 'Rafzo Tech',
      rating: 4.9,
      reviewsCount: 1420,
      stock: 30,
      thumbnail: item.image,
      images: [item.image],
      description: `Experience exceptional build quality and audio/visual brilliance with the official Rafzo ${item.name}.`,
      highlights: ['Authentic Brand Sealed', '2-Year Official Warranty', 'Express Dispatch'],
      specs: { Category: item.name, Price: `$${item.price}` },
      colors: [{ name: 'Cyber Black', hex: '#0B0F19' }],
    };
    addToCart(prod, 1);
  };

  return (
    <section
      id="featured"
      ref={ref}
      className="relative w-full bg-white dark:bg-[#020d18] text-slate-900 dark:text-white"
      style={{ height: reduced ? '100svh' : `${100 + travel * STEP}svh` }}
    >
      <motion.div
        className="featured sticky top-0 h-svh min-h-[560px] overflow-clip touch-pan-y"
        style={vars({ '--position': position, '--spread': spread })}
        // Sideways swipes and drags roll the wheel too
        onPan={(_, info) => {
          if (!reduced && Math.abs(info.delta.x) > Math.abs(info.delta.y)) window.scrollBy({ top: -info.delta.x * 1.4, behavior: 'instant' });
        }}
      >
        <div className="relative z-10 max-w-[1600px] mx-auto px-5 lg:px-20 pt-[92px] lg:pt-[104px] flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-10">
          <TextReveal
            text="Featured Products"
            className="text-[clamp(34px,4.4vw,72px)] font-semibold tracking-[-0.05em] leading-none whitespace-nowrap [font-family:var(--font-geist-sans)] text-slate-900 dark:text-white"
          />
          <div className="relative flex gap-2 -mx-5 px-5 lg:mx-0 lg:px-0 overflow-x-auto scrollbar-none [scrollbar-width:none]">
            {Object.keys(FILTERS).map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === label}
                onClick={(e) => {
                  setFilter(label);
                  // On a phone the row is longer than the screen
                  const row = e.currentTarget.parentElement!;
                  row.scrollTo({ left: e.currentTarget.offsetLeft - (row.clientWidth - e.currentTarget.offsetWidth) / 2, behavior: 'smooth' });
                }}
                className={`relative h-11 px-5 rounded-full text-base font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  filter === label ? '!text-white' : 'text-slate-700 dark:text-slate-200 hover:text-[#0258b8] dark:hover:text-[#4ba3ff]'
                }`}
              >
                {filter === label && (
                  <motion.span
                    layoutId="featured-filter"
                    className="absolute inset-0 rounded-full bg-[#0258b8]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="featured-wheel">
          {items.map((item, slot) => (
            <Spoke key={item.id} slot={slot} position={position} colours={item} onPick={() => goTo(slot)}>
              <div className="featured-product">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  draggable={false}
                  sizes="(min-width: 1024px) 420px, 76vw"
                  className="object-contain"
                  style={{ transform: `scale(${item.frame[0]}) translate(${item.frame[1]}%, ${item.frame[2]}%)` }}
                />
              </div>
              <div className="relative">
                {item.badges && (
                  <div className="flex gap-1.5 mb-2">
                    {item.badges.map((badge) => (
                      <span key={badge} className="featured-badge">
                        {badge}
                      </span>
                    ))}
                  </div>
                )}
                <h3 className="text-[clamp(22px,3.4svh,32px)] font-semibold tracking-[-0.03em] leading-tight">{item.name}</h3>
                <p className="flex items-baseline gap-2.5 mt-0.5 tabular-nums">
                  <span className="text-xl font-semibold" style={{ color: 'var(--accent)' }}>${item.price}</span>
                  <s className="palette-soft text-base">${item.originalPrice}</s>
                </p>
                <button
                  type="button"
                  onClick={() => handleAdd(item)}
                  aria-label={`Add ${item.name} to cart`}
                  className="palette-button mt-[1.6svh] w-full h-12 rounded-full inline-flex items-center justify-center gap-2 text-base font-medium active:scale-[0.97] transition-transform cursor-pointer"
                >
                  Add to Cart
                  <Plus size={20} aria-hidden="true" />
                </button>
              </div>
            </Spoke>
          ))}

          <Spoke key="all" slot={last} position={position} colours={ALL} onPick={() => goTo(last)}>
            <Link href="/shop" draggable={false} className="absolute inset-0 p-[inherit] flex flex-col justify-between rounded-[inherit]">
              <span className="text-[clamp(44px,8svh,76px)] font-semibold tracking-[-0.05em] leading-[0.95]">
                View All Product
              </span>
              <span className="self-end grid place-items-center w-20 h-20 rounded-full bg-white !text-[#0258b8]">
                <ArrowRight size={36} aria-hidden="true" />
              </span>
            </Link>
          </Spoke>
        </div>
      </motion.div>
    </section>
  );
};
