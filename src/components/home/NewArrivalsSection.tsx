'use client';

import React from 'react';
import { useCart } from '@/lib/context/CartContext';
import { getProduct, toCartProduct } from '@/lib/data/catalog';
import { FlashDeal } from './flash/FlashDeal';
import { ArrivalsIntro } from './arrivals/ArrivalsIntro';
import { ArrivalsStage, NewArrivalItem } from './arrivals/ArrivalsStage';

const NEW_ARRIVALS: NewArrivalItem[] = [
  { ...getProduct('sonicwave-max'), shift: -0.26 },
  { ...getProduct('areobook-ultra-15g'), shift: -0.1 },
  { ...getProduct('pulsebuds-pro'), shift: 0.12 },
  { ...getProduct('aerophone-16-pro'), shift: 0 },
];

export const NewArrivalsSection: React.FC = () => {
  const { addToCart } = useCart();

  return (
    <section className="w-full bg-white dark:bg-[#020d18] text-slate-900 dark:text-white">
      <ArrivalsIntro />

      <ArrivalsStage items={NEW_ARRIVALS} onAdd={(item) => addToCart(toCartProduct(item))} />

      <FlashDeal />
    </section>
  );
};
