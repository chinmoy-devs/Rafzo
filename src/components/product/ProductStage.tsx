'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useMotionValueEvent } from 'framer-motion';
import { ArrowLeft, Heart } from 'lucide-react';
import { paletteVars, vars } from '@/components/home/palette';
import { useCart } from '@/lib/context/CartContext';
import type { CatalogProduct } from '@/lib/data/catalog';
import { clamp, ease, lerp, seg } from '@/lib/film/math';
import { usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import { ProductPicture } from './ProductPicture';

interface Pose {
  /** Shift from the middle of the stage, in vw and svh. */
  x: number;
  y: number;
  scale: number;
  turn: number;
  /** How far the picture is zoomed in on its focus. */
  zoom: number;
}

/** The first one is the opening picture, then one per highlight. */
const WIDE: Pose[] = [
  { x: 0, y: 5, scale: 0.86, turn: 0, zoom: 0 },
  { x: 21, y: -3, scale: 1.1, turn: -10, zoom: 0 },
  { x: 22, y: -3, scale: 1.05, turn: 5, zoom: 1 },
  { x: 21, y: -3, scale: 1.1, turn: 12, zoom: 0 },
];
const NARROW: Pose[] = [
  { x: 0, y: 5, scale: 0.84, turn: 0, zoom: 0 },
  { x: 0, y: -10, scale: 0.86, turn: -10, zoom: 0 },
  { x: 0, y: -10, scale: 0.86, turn: 5, zoom: 0.4 },
  { x: 0, y: -10, scale: 0.86, turn: 12, zoom: 0 },
];

/** Scroll position 0-1 -> pose 0-3, with a rest at every pose. */
const poseAt = (p: number) => seg(p, 0.03, 0.22, ease.inOut) + seg(p, 0.42, 0.55, ease.inOut) + seg(p, 0.74, 0.87, ease.inOut);

export function ProductStage({ product }: { product: CatalogProduct }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const progress = useStageProgress(section, undefined, 0);
  const { toggleWishlist, isInWishlist } = useCart();
  const liked = isInWishlist(product.slug);

  const draw = useCallback(
    (p: number) => {
      const el = stage.current;
      if (!el) return;
      const poses = window.innerWidth >= 1024 ? WIDE : NARROW;
      const at = poseAt(p);
      const k = Math.min(Math.floor(at), poses.length - 2);
      const mix = (key: keyof Pose) => lerp(poses[k][key], poses[k + 1][key], at - k);

      // Photos stand upright in their frame; only cutouts turn
      const turn = mix('turn') * (product.photo ? 0.3 : 1);
      el.querySelector<HTMLElement>('.product-body')!.style.transform =
        `translate3d(${mix('x')}vw, ${mix('y')}svh, 0) rotate(${turn}deg) scale(${mix('scale')})`;
      const zoom = 1 + mix('zoom') * (product.photo ? 1.3 : product.small ? 0.25 : 0.4);
      const picture = el.querySelector<HTMLElement>('.product-body .product-photo img, .product-body .product-cutout')!;
      picture.style.transform = `scale(${zoom})`;
      el.querySelector<HTMLElement>('.product-disc')!.style.transform =
        `translate3d(${mix('x')}vw, ${mix('y')}svh, 0) scale(${1 + at * 0.24})`;
      el.style.setProperty('--out', String(seg(p, 0.02, 0.17, ease.linear)));

      el.querySelectorAll<HTMLElement>('.product-say').forEach((say, i) => {
        const distance = clamp(at - (i + 1), -1, 1);
        say.style.setProperty('--d', String(distance));
        say.style.visibility = Math.abs(distance) < 0.98 ? 'visible' : 'hidden';
      });
    },
    [product.photo, product.small]
  );

  useMotionValueEvent(progress, 'change', draw);
  useEffect(() => {
    const redraw = () => draw(progress.get());
    redraw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, [draw, progress]);

  const longest = Math.max(...product.lines.map((line) => line.length));

  return (
    <section ref={section} className={`product-story ${reduced ? 'product-still' : ''}`}>
      <div
        ref={stage}
        className={`palette product-stage ${product.small ? 'product-small' : ''}`}
        style={{ ...paletteVars(product), ...vars({ '--chars': product.name.length, '--longest': longest }) }}
      >
        <span className="product-disc" aria-hidden="true" />

        <h1 className="product-name">
          <span className="sr-only">{product.name}</span>
          {product.lines.map((line, l) => (
            <span key={line} aria-hidden="true">
              {[...line].map((letter, i) => (
                <b key={i} style={vars({ '--i': i + l * 3 })}>
                  {letter === ' ' ? '\u00a0' : letter}
                </b>
              ))}
            </span>
          ))}
        </h1>

        <div className="product-place">
          <div className="product-body">
            <div className="product-arrive">
              <ProductPicture product={product} priority sizes={product.small ? '640px' : '(min-width: 1024px) 1200px, 130vw'} />
            </div>
          </div>
        </div>

        {!reduced &&
          product.highlights.map(({ title, note }) => (
            <div key={title} className="product-say">
              <h2>
                <span>{title}</span>
              </h2>
              <p>{note}</p>
            </div>
          ))}

        <div className="product-top">
          <Link href="/shop" className="product-back">
            <ArrowLeft size={20} aria-hidden="true" />
            Shop
          </Link>
          <div className="flex items-center gap-2">
            {product.badges?.map((badge) => (
              <span key={badge} className="product-badge">
                {badge}
              </span>
            ))}
            <button
              type="button"
              className="product-heart"
              aria-pressed={liked}
              aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={() => toggleWishlist(product.slug)}
            >
              <Heart size={21} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
