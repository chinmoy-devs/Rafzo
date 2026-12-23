'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { Plus, ArrowRight, Star } from 'lucide-react';
import { Magnetic } from '@/components/motion/Pointer';
import { clamp, ease, seg } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { CatalogProduct, productPath } from '@/lib/data/catalog';
import { vars } from '../palette';
import { useBlendedPalette, useStory } from '../useStory';
import './arrivals.css';

/** The colours of each product are taken from its photo. */
export interface NewArrivalItem extends CatalogProduct {
  /** Slides the photo inside a closed bar so that its subject stays in view (share of the photo width). */
  shift: number;
}

const BarLink = motion.create(Link);

function Bar({
  item,
  index,
  open,
  position,
  entrance,
  onSelect,
}: {
  item: NewArrivalItem;
  index: number;
  open: boolean;
  position: MotionValue<number>;
  entrance: MotionValue<number>;
  onSelect: () => void;
}) {
  const w = useTransform(position, (p) => clamp(1 - Math.abs(p - index)));
  // Closed bars get shorter with distance, like the levels of an equalizer
  const h = useTransform(position, (p) => 1 - 0.21 * Math.pow(Math.abs(p - index), 0.65));
  const y = useTransform(entrance, (e) => `${(1 - seg(e, 0.2 + index * 0.07, 0.75 + index * 0.08, ease.out)) * 110}%`);

  return (
    <BarLink
      href={productPath(item.slug)}
      draggable={false}
      // A closed bar opens first; the open one leads to its product
      onClick={(e) => {
        if (open || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        onSelect();
      }}
      aria-label={open ? `See ${item.name}` : `Show ${item.name}`}
      className="arrivals-bar"
      style={{ y, ...vars({ '--w': w, '--h': h, '--shift': item.shift }) }}
    >
      {!item.photo ? (
        <>
          <span className="arrivals-photo arrivals-cutout" />
          <span className="arrivals-phone">
            <div>
              <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 36vw, 70vw" className="object-contain object-bottom" />
            </div>
          </span>
        </>
      ) : (
        <span className="arrivals-photo">
          <div>
            <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 36vw, 70vw" className="object-cover" />
          </div>
        </span>
      )}
      <span aria-hidden="true" className="arrivals-tag">
        {item.name}
      </span>
    </BarLink>
  );
}

function Details({ item, index, open, position }: { item: NewArrivalItem; index: number; open: boolean; position: MotionValue<number> }) {
  const d = useTransform(position, (p) => clamp(p - index, -1, 1));
  const opacity = useTransform(d, (v) => seg(v, -0.4, -0.05) - seg(v, 0.05, 0.35));
  const y = useTransform(d, (v) => v * -46);

  return (
    <>
      <motion.p aria-hidden={!open} style={{ opacity, y }} className="col-start-1 row-start-1 text-base lg:text-xl font-medium">
        {item.label}
      </motion.p>
      <motion.h3 aria-hidden={!open} className={`arrivals-name !row-start-2 ${open ? '' : 'pointer-events-none'}`} style={vars({ '--d': d })}>
        <Link href={productPath(item.slug)} tabIndex={open ? undefined : -1} className="block w-fit">
          <span className="sr-only">{item.name}</span>
          {item.lines.map((line, l) => (
            <span key={line} aria-hidden="true" className="arrivals-line">
              {[...line].map((letter, i) => (
                <b key={i} style={vars({ '--i': i + l * 4 })}>
                  {letter}
                </b>
              ))}
            </span>
          ))}
        </Link>
      </motion.h3>
      <motion.div aria-hidden={!open} style={{ opacity, y }} className="col-start-1 row-start-3 pt-2 lg:pt-5 space-y-2 lg:space-y-4">
        <p className="palette-soft text-sm lg:text-lg leading-relaxed max-w-[27em]">{item.description}</p>
        <div className="flex items-center gap-1 text-sm lg:text-base">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" style={{ color: 'var(--accent)' }} />
          ))}
          <span className="palette-soft ml-2">({item.ratingCount})</span>
        </div>
      </motion.div>
    </>
  );
}

function Digit({ digits, column, position }: { digits: string[]; column: number; position: MotionValue<number> }) {
  // Each column turns a little later than the one before it
  const roll = useTransform(position, (p) => {
    const k = Math.floor(p);
    return k + seg(p - k, column * 0.1, 0.6 + column * 0.1);
  });
  const width = useTransform(roll, (r) => {
    const k = Math.floor(r);
    const has = (i: number) => (digits[i]?.trim() ? 1 : 0);
    return has(k) + (has(k + 1) - has(k)) * (r - k);
  });
  return (
    <motion.span style={vars({ '--roll': roll, '--digit': width })}>
      {digits.map((digit, i) => (
        <i key={i}>{digit}</i>
      ))}
    </motion.span>
  );
}

function Price({ items, active, position }: { items: NewArrivalItem[]; active: number; position: MotionValue<number> }) {
  const places = Math.max(...items.map((item) => String(item.price).length));
  const padded = items.map((item) => String(item.price).padStart(places));
  return (
    <p>
      <span className="sr-only">${items[active].price}</span>
      <span aria-hidden="true" className="arrivals-price">
        $
        {Array.from({ length: places }, (_, c) => (
          <Digit key={c} column={c} digits={padded.map((price) => price[c])} position={position} />
        ))}
      </span>
    </p>
  );
}

/** Pinned stage. Scrolling opens one product after another; a click on a bar goes straight to it. */
export function ArrivalsStage({ items, onAdd }: { items: NewArrivalItem[]; onAdd: (item: NewArrivalItem) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { position, active, goTo } = useStory(ref, items.length);
  const entrance = useStageProgress(ref, ['start end', 'start start']);
  const colours = useBlendedPalette(position, items);

  return (
    <div ref={ref} className="relative motion-safe:h-[430vh]">
      <motion.div className="palette arrivals sticky top-0 h-svh min-h-[600px] overflow-hidden" style={colours}>
        <div className="h-full max-w-[1600px] mx-auto px-5 lg:px-20 pt-[104px] lg:pt-[max(124px,16vh)] pb-6 lg:pb-[9vh] flex flex-col lg:flex-row-reverse gap-5 lg:gap-[4vw]">
          <div className="arrivals-bars flex-1 lg:flex-none min-h-0 lg:w-[56%]">
            {items.map((item, i) => (
              <Bar
                key={item.slug}
                item={item}
                index={i}
                open={i === active}
                position={position}
                entrance={entrance}
                onSelect={() => goTo(i)}
              />
            ))}
          </div>

          <div className="lg:flex-1 min-w-0 flex flex-col justify-end">
            <div className="grid items-end">
              {items.map((item, i) => (
                <Details key={item.slug} item={item} index={i} open={i === active} position={position} />
              ))}
            </div>

            <div className="mt-4 lg:mt-8 flex lg:flex-col items-center lg:items-start justify-between gap-4 lg:gap-7">
              <Price items={items} active={active} position={position} />
              <div className="flex items-center gap-7">
                <Magnetic>
                  <button
                    type="button"
                    onClick={() => onAdd(items[active])}
                    className="palette-button inline-flex items-center gap-2.5 h-12 lg:h-14 px-6 lg:px-8 rounded-full text-base lg:text-lg font-medium whitespace-nowrap active:scale-95 transition-transform cursor-pointer"
                  >
                    Add to Cart
                    <Plus size={20} aria-hidden="true" />
                  </button>
                </Magnetic>
                <Link href="/shop" className="group hidden xl:inline-flex items-center gap-2 text-lg font-medium whitespace-nowrap">
                  Explore More
                  <ArrowRight size={20} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
