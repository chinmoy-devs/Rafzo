'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useTransform } from 'framer-motion';
import { ArrowRight, Plus, Star } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';
import { TextReveal } from '@/components/motion/TextReveal';
import { ease, seg } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';
import { Palette, paletteVars, vars } from './palette';
import { MegaSale } from './sale/MegaSale';

const PROMO: Palette = {
  light: ['#0582ff', '#ffffff', '#ffe14d'],
  dark: ['#0258b8', '#ffffff', '#ffe14d'],
};

const BEST_SELLERS = [
  {
    name: 'AirBeat Pro 2',
    price: 149,
    oldPrice: 186,
    label: 'Earbuds',
    category: 'audio',
    image: '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png',
    colours: { light: ['#fbc7a4', '#38101f', '#a52a12'], dark: ['#6b2a3f', '#ffe6d8', '#ff9a6e'] } as Palette,
  },
  {
    name: 'BoomBox Mini',
    price: 189,
    oldPrice: 215,
    label: 'Speaker',
    category: 'audio',
    image: '/assets/figma/imgMagnificPhotoADarkskinnedWomansHandAged25TouchesA835381.png',
    // The arm is cut off at the edge of the photo, so it has to stay inside the panel
    over: -4,
    colours: { light: ['#e2ddd0', '#26261d', '#595c35'], dark: ['#55544a', '#f1ecdf', '#cdc793'] } as Palette,
  },
  {
    name: 'PulseFit S2',
    price: 159,
    oldPrice: 195,
    label: 'Smartwatch',
    category: 'wearables',
    image: '/assets/figma/imgRealisticFitnessTrackers1.png',
    colours: { light: ['#a9e5ca', '#062a1d', '#0b6a46'], dark: ['#1b7f5b', '#dcf8ec', '#5fe0ab'] } as Palette,
  },
];

/** Panel that grows from the floor, with a product that overshoots its top. */
function Panel({ index, colours, image, over = 19, children }: { index: number; colours: Palette; image: string; over?: number; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useStageProgress(ref, ['start end', 'start 0.35']);
  const grow = useTransform(progress, (p) => 0.18 + 0.82 * seg(p, index * 0.09, 0.62 + index * 0.09, ease.out));
  const y = useTransform(progress, (p) => `${(1 - seg(p, 0.12 + index * 0.09, 0.73 + index * 0.09, ease.out)) * 62}%`);
  const rotate = useTransform(progress, (p) => (1 - seg(p, 0.12 + index * 0.09, 0.73 + index * 0.09, ease.out)) * (index % 2 ? 22 : -22));

  return (
    <div ref={ref} className="seller-panel" style={paletteVars(colours)}>
      <motion.div className="palette" style={vars({ '--grow': grow })} />
      <motion.div className="seller-product" style={{ y, rotate, ...vars({ '--over': over }) }}>
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 90vw" className="object-contain object-top" />
      </motion.div>
      {children}
    </div>
  );
}

export const BestSellingBentoSection: React.FC = () => {
  const { addToCart } = useCart();

  const handleAdd = (name: string, price: number, image: string, cat: Product['category']) => {
    const prod: Product = {
      _id: `bento-${name.toLowerCase().replace(/\s+/g, '-')}`,
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      tagline: 'Best Selling Flagship Hardware',
      price,
      originalPrice: price + 40,
      discountPercentage: 20,
      category: cat,
      brand: 'Rafzo BestSellers',
      rating: 4.9,
      reviewsCount: 1400,
      stock: 25,
      thumbnail: image,
      images: [image],
      description: `${name} is engineered with signature Rafzo precision acoustics and durable architecture.`,
      highlights: ['Authentic Sealed', 'Express 24h Shipping', '2-Year Warranty'],
      specs: { Model: name, Price: `$${price}` },
      colors: [{ name: 'Default', hex: '#0B0F19' }],
    };
    addToCart(prod, 1);
  };

  return (
    <div className="w-full bg-white dark:bg-[#020d18] text-slate-900 dark:text-white">
      <MegaSale />

      <section className="overflow-clip max-w-[1600px] mx-auto px-5 lg:px-20 pt-20 lg:pt-32 pb-20 lg:pb-32">
        <div className="grid lg:grid-cols-[1.7fr_1fr] gap-5 lg:gap-16 items-end">
          <TextReveal
            text="Explore Best Selling Product"
            className="text-[clamp(40px,5.6vw,92px)] font-semibold tracking-[-0.05em] leading-none [font-family:var(--font-geist-sans)] text-slate-900 dark:text-white"
          />
          <div className="lg:pb-2">
            <p className="text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-[30em]">
              Discover the products our customers love the most. From powerful laptops and smartphones to precision gear.
            </p>
            <Link
              href="/shop"
              onClick={(e) => {
                // The home page has its own product list
                if (!document.querySelector('#featured')) return;
                e.preventDefault();
                smoothScrollTo('#featured');
              }}
              className="group mt-4 inline-flex items-center gap-2 text-lg font-medium text-[#0258b8] dark:text-[#4ba3ff]"
            >
              View All
              <ArrowRight size={20} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="mt-24 lg:mt-32 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 lg:gap-x-6 gap-y-20">
          <Link href="/shop" className="seller block">
            <Panel index={0} colours={PROMO} image="/assets/figma/imgImage66.png">
              <span className="absolute top-5 left-5 px-3.5 py-1 rounded-full bg-white !text-[#0258b8] text-base font-semibold">Sale</span>
            </Panel>
            <h3 className="mt-5 text-2xl font-medium tracking-tight">Wireless Earbuds</h3>
            <p className="mt-1 text-xl font-medium text-[#0258b8] dark:text-[#4ba3ff]">Up to 40% OFF</p>
          </Link>

          {BEST_SELLERS.map((item, i) => (
            <article key={item.name} className="seller">
              <Panel index={i + 1} colours={item.colours} image={item.image} over={item.over}>
                <button
                  type="button"
                  onClick={() => handleAdd(item.name, item.price, item.image, item.category as Product['category'])}
                  aria-label={`Add ${item.name} to cart`}
                  className="absolute bottom-4 right-4 w-13 h-13 rounded-full grid place-items-center bg-white !text-[#04214a] hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                >
                  <Plus size={24} aria-hidden="true" />
                </button>
              </Panel>
              <div className="mt-5 flex items-baseline justify-between gap-3">
                <h3 className="text-2xl font-medium tracking-tight">{item.name}</h3>
                <p className="flex items-baseline gap-2 tabular-nums">
                  <s className="text-base text-slate-500 dark:text-slate-400">${item.oldPrice}</s>
                  <span className="text-xl font-medium text-[#0258b8] dark:text-[#4ba3ff]">${item.price}</span>
                </p>
              </div>
              <div className="mt-1 flex items-center justify-between text-base text-slate-600 dark:text-slate-300">
                <span>{item.label}</span>
                <span className="flex items-center gap-1.5">
                  <Star size={16} fill="#ffb400" strokeWidth={0} aria-hidden="true" />
                  (1.4K)
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
