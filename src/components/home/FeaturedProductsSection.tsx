'use client';

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MotionValue, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight, Plus } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { useCatalog } from '@/lib/context/CatalogContext';
import { productPath, toCartProduct } from '@/lib/data/catalog';
import { clamp, ease, lerp, seg } from '@/lib/film/math';
import { EASE_OUT, useMediaQuery, usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import { jumpTo, scrollToStage } from '@/lib/motion/smoothScroll';
import { TextReveal } from '@/components/motion/TextReveal';
import { Palette, paletteVars, vars } from './palette';
import './featured/featured.css';

const FEATURED = ['smartphones', 'laptops', 'headphones', 'smartwatches', 'speakers', 'cameras', 'printers', 'gaming'];
const ALL: Palette = { light: ['#0582ff', '#ffffff', '#ffffff'], dark: ['#0258b8', '#ffffff', '#ffffff'] };

/** Filter label -> product. The first one shows everything. */
const FILTERS: Record<string, string | null> = {
  'All Product': null,
  Headphones: 'headphones',
  Laptop: 'laptops',
  Speaker: 'speakers',
  Gaming: 'gaming',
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
  const { get } = useCatalog();
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [filter, setFilter] = useState('All Product');

  const items = useMemo(() => FEATURED.filter((slug) => !FILTERS[filter] || slug === FILTERS[filter]).map(get), [filter, get]);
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

  /** A drag that ends on a card must not open it. */
  const dragged = useRef(false);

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
        onPointerDownCapture={() => {
          dragged.current = false;
        }}
        onPanStart={() => {
          dragged.current = true;
        }}
        onClickCapture={(e) => {
          if (!dragged.current) return;
          e.preventDefault();
          e.stopPropagation();
        }}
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
            <Spoke key={item.slug} slot={slot} position={position} colours={item} onPick={() => goTo(slot)}>
              {/* The page opens at once, so the wheel does not have to roll to this card first */}
              <Link href={productPath(item.slug)} draggable={false} tabIndex={-1} aria-hidden="true" onClick={(e) => e.stopPropagation()} className="featured-product">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  draggable={false}
                  sizes="(min-width: 1024px) 420px, 76vw"
                  className="object-contain"
                  style={{ transform: `scale(${item.frame[0]}) translate(${item.frame[1]}%, ${item.frame[2]}%)` }}
                />
              </Link>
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
                <h3 className="text-[clamp(22px,3.4svh,32px)] font-semibold tracking-[-0.03em] leading-tight">
                  <Link href={productPath(item.slug)} draggable={false} onClick={(e) => e.stopPropagation()} className="hover:underline underline-offset-4 decoration-2">
                    {item.name}
                  </Link>
                </h3>
                <p className="flex items-baseline gap-2.5 mt-0.5 tabular-nums">
                  <span className="text-xl font-semibold" style={{ color: 'var(--accent)' }}>${item.price}</span>
                  {item.oldPrice && <s className="palette-soft text-base">${item.oldPrice}</s>}
                </p>
                <button
                  type="button"
                  onClick={() => addToCart(toCartProduct(item))}
                  disabled={item.stock === 0}
                  aria-label={item.stock === 0 ? `${item.name} out of stock` : `Add ${item.name} to cart`}
                  className="palette-button mt-[1.6svh] w-full h-12 rounded-full inline-flex items-center justify-center gap-2 text-base font-medium active:scale-[0.97] transition-transform cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                >
                  {item.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  {item.stock > 0 && <Plus size={20} aria-hidden="true" />}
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
