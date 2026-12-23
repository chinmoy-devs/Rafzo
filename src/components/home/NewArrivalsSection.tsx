'use client';

import React, { useMemo } from 'react';
import { useCart } from '@/lib/context/CartContext';
import { useCatalog } from '@/lib/context/CatalogContext';
import { toCartProduct } from '@/lib/data/catalog';
import { FlashDeal } from './flash/FlashDeal';
import { ArrivalsIntro } from './arrivals/ArrivalsIntro';
import { ArrivalsStage, NewArrivalItem } from './arrivals/ArrivalsStage';

const NEW_ARRIVALS = [
  { slug: 'sonicwave-max', shift: -0.26 },
  { slug: 'areobook-ultra-15g', shift: -0.1 },
  { slug: 'pulsebuds-pro', shift: 0.12 },
  { slug: 'aerophone-16-pro', shift: 0 },
];

export const NewArrivalsSection: React.FC = () => {
  const { addToCart } = useCart();
  const { get } = useCatalog();
  const items = useMemo(() => NEW_ARRIVALS.map(({ slug, shift }): NewArrivalItem => ({ ...get(slug), shift })), [get]);

  return (
    <section className="w-full bg-white dark:bg-[#020d18] text-slate-900 dark:text-white">
      <ArrivalsIntro />

      <ArrivalsStage items={items} onAdd={(item) => addToCart(toCartProduct(item))} />

      <FlashDeal />
    </section>
  );
};
