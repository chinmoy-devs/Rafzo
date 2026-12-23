'use client';

import React from 'react';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';
import { FlashDeal } from './flash/FlashDeal';
import { ArrivalsIntro } from './arrivals/ArrivalsIntro';
import { ArrivalsStage, NewArrivalItem } from './arrivals/ArrivalsStage';

const NEW_ARRIVALS: NewArrivalItem[] = [
  {
    id: 'new-1',
    name: 'SonicWave Max',
    lines: ['SonicWave', 'Max'],
    shift: -0.26,
    light: ['#c3daec', '#0f2437', '#175487'],
    dark: ['#0b1c2c', '#e0eefa', '#86c0ee'],
    category: 'Headphone',
    price: 380,
    ratingCount: '(1.8K)',
    image: '/assets/figma/imgRectangle896.png',
    description:
      'Immersive spatial acoustics with advanced active noise cancellation and memory foam ear cushions.',
  },
  {
    id: 'new-2',
    name: 'AreoBook Ultra 15G',
    lines: ['AreoBook', 'Ultra 15G'],
    shift: -0.1,
    light: ['#e2ddd0', '#26261d', '#595c35'],
    dark: ['#1b1b14', '#f1ecdf', '#cdc793'],
    category: 'Laptop',
    price: 999,
    ratingCount: '(1.8K)',
    image: '/assets/figma/imgRectangle897.png',
    description:
      'Ultra-thin aerospace aluminum unibody with 120Hz Liquid Retina display and all-day battery life.',
  },
  {
    id: 'new-3',
    name: 'PulseBuds Pro',
    lines: ['PulseBuds', 'Pro'],
    shift: 0.12,
    light: ['#fbc7a4', '#38101f', '#a52a12'],
    dark: ['#2b0f20', '#ffe6d8', '#ff8f5e'],
    category: 'Earbuds',
    price: 260,
    ratingCount: '(1.8K)',
    image: '/assets/figma/imgRectangle898.png',
    description:
      'Custom low-distortion drivers with adaptive transparency mode and seamless instant pairing.',
  },
  {
    id: 'new-4',
    name: 'AeroPhone 16 Pro',
    lines: ['AeroPhone', '16 Pro'],
    shift: 0,
    cutout: true,
    light: ['#d3dae3', '#10151c', '#0258b8'],
    dark: ['#0d1219', '#eaf1f9', '#4ba3ff'],
    category: 'Smartphone',
    price: 1199,
    ratingCount: '(2.4K)',
    image: '/assets/figma/imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png',
    description:
      'Aerospace-grade titanium chassis with next-gen neural processing and cinema-grade photonic cameras.',
  },
];

export const NewArrivalsSection: React.FC = () => {
  const { addToCart } = useCart();
  const handleAddToCart = (item: NewArrivalItem) => {
    const prod: Product = {
      _id: item.id,
      name: item.name,
      slug: item.name.toLowerCase().replace(/\s+/g, '-'),
      tagline: 'Flagship New Arrival Hardware',
      price: item.price,
      originalPrice: item.price + 100,
      discountPercentage: 15,
      category: 'audio',
      brand: 'Rafzo Acoustics',
      rating: 5.0,
      reviewsCount: 1800,
      stock: 20,
      thumbnail: item.image,
      images: [item.image],
      description: item.description,
      highlights: ['Premium Craftsmanship', 'Industry Leading Drivers', 'Fast Delivery'],
      specs: { Model: item.name, Price: `$${item.price}` },
      colors: [{ name: 'Default', hex: '#111827' }],
    };
    addToCart(prod, 1);
  };

  return (
    <section className="w-full bg-white dark:bg-[#020d18] text-slate-900 dark:text-white">
      <ArrivalsIntro />

      <ArrivalsStage items={NEW_ARRIVALS} onAdd={handleAddToCart} />

      <FlashDeal />
    </section>
  );
};
