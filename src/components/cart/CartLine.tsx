'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { useCatalog } from '@/lib/context/CatalogContext';
import { productPath } from '@/lib/data/catalog';
import { CartItem, Product } from '@/lib/types';
import { EASE_OUT, usePrefersReducedMotion } from '@/lib/motion/hooks';
import { Digit } from '@/components/motion/Countdown';
import { Palette, paletteVars } from '@/components/home/palette';
import { Money } from './Money';

const PALETTES: Palette[] = [
  { light: ['#bcd9ff', '#04214a', '#0258b8'], dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'] },
  { light: ['#e2ddd0', '#26261d', '#595c35'], dark: ['#5b594c', '#f6f1e4', '#d8d29c'] },
  { light: ['#9fe3c5', '#062a1d', '#0b6a46'], dark: ['#1b7f5b', '#e4fbf1', '#7cf0c0'] },
  { light: ['#ffb596', '#3b1206', '#3b1206'], dark: ['#b8431c', '#ffffff', '#ffffff'] },
  { light: ['#cdec8c', '#1b2a04', '#3f5f0c'], dark: ['#4f7014', '#f4ffdc', '#dcff96'] },
  { light: ['#cfd8e3', '#10151c', '#0258b8'], dark: ['#4c5c70', '#f1f6fc', '#a9d1ff'] },
];

export const lineKey = (item: CartItem) => `${item.product._id}|${item.selectedColor ?? ''}`;

/** The same product keeps its colour, whatever else is in the cart. */
const paletteOf = (item: CartItem) => PALETTES[[...lineKey(item)].reduce((sum, c) => sum + c.charCodeAt(0), 0) % PALETTES.length];

/** Photos fill their frame; cutouts stand free on the colour. */
export const isPhoto = ({ photo, thumbnail }: Product) => photo ?? /imgRectangle|^https?:/.test(thumbnail);

export function CartLine({ item, compact = false }: { item: CartItem; compact?: boolean }) {
  const { updateQuantity, removeFromCart, setIsCartOpen } = useCart();
  const reduced = usePrefersReducedMotion();
  const { products } = useCatalog();
  const { product, quantity, selectedColor } = item;
  const photo = isPhoto(product);
  // A product that has left the shop has no page
  const href = products.some(({ slug }) => slug === product.slug) ? productPath(product.slug) : '';

  return (
    <motion.li
      layout={reduced ? false : 'position'}
      initial={reduced ? false : { opacity: 0, y: 60, rotate: -2 }}
      animate={{ opacity: 1, y: 0, x: 0, rotate: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, x: 220, rotate: 9, transition: { duration: 0.35, ease: 'easeIn' } }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
      className="palette cart-line"
      style={paletteVars(paletteOf(item))}
    >
      <div className={`cart-line-image ${photo ? 'overflow-hidden rounded-[18px]' : ''}`}>
        <Image src={product.thumbnail} alt="" fill sizes="220px" className={photo ? 'object-cover' : 'object-contain cart-line-cutout'} />
        {href && <Link href={href} tabIndex={-1} aria-hidden="true" onClick={() => setIsCartOpen(false)} className="absolute inset-0 z-10" />}
      </div>

      <div className={`min-w-0 grid gap-x-4 gap-y-3 ${compact ? '' : 'sm:grid-cols-[1fr_auto]'}`}>
        <div className="min-w-0">
          <h2 className={`font-semibold tracking-[-0.03em] leading-tight text-balance ${compact ? 'text-lg' : 'text-[clamp(20px,2.2vw,32px)]'}`}>
            {href ? (
              <Link href={href} onClick={() => setIsCartOpen(false)} className="hover:underline underline-offset-4 decoration-2">
                {product.name}
              </Link>
            ) : (
              product.name
            )}
          </h2>
          <p className="palette-soft mt-1 text-base">
            {selectedColor && selectedColor !== 'Default' && `${selectedColor}, `}
            <Money value={product.price} /> each
          </p>
        </div>
        <Money value={product.price * quantity} className={`font-semibold tracking-[-0.03em] tabular-nums ${compact ? 'text-xl' : 'text-[clamp(22px,2.2vw,32px)] sm:justify-self-end'}`} />
        <div className={`flex items-center justify-between gap-3 ${compact ? '' : 'sm:col-span-2'}`}>
          <div className="cart-step" role="group" aria-label={`Quantity of ${product.name}`}>
            <button type="button" onClick={() => updateQuantity(product._id, quantity - 1, selectedColor)} disabled={quantity <= 1} aria-label="One less">
              <Minus size={18} aria-hidden="true" />
            </button>
            <span className="flex justify-center min-w-7 text-lg tabular-nums" aria-live="polite" aria-label={String(quantity)}>
              {[...String(quantity)].map((d, i, all) => (
                <Digit key={all.length - i} value={d} />
              ))}
            </span>
            <button type="button" onClick={() => updateQuantity(product._id, quantity + 1, selectedColor)} disabled={quantity >= product.stock} aria-label="One more">
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeFromCart(product._id, selectedColor)}
            aria-label={`Remove ${product.name}`}
            className="inline-flex items-center gap-2 h-11 px-3 -mr-1 rounded-full text-base font-medium hover:underline underline-offset-4 cursor-pointer"
          >
            <Trash2 size={18} aria-hidden="true" />
            {!compact && <span className="max-sm:hidden">Remove</span>}
          </button>
        </div>
      </div>
    </motion.li>
  );
}
