'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';

interface FeaturedItem {
  id: string;
  name: string;
  category: 'smartphones' | 'laptops' | 'audio' | 'gaming' | 'wearables' | 'cameras' | 'accessories';
  price: number;
  originalPrice: number;
  badge?: string;
  badgeType?: 'blue' | 'white';
  secondBadge?: string;
  image: string;
}

const FEATURED_ITEMS: FeaturedItem[] = [
  {
    id: 'feat-1',
    name: 'Smartphones',
    category: 'smartphones',
    price: 799,
    originalPrice: 1065,
    badge: '25% OFF',
    badgeType: 'blue',
    image: '/assets/figma/imgImage55.png',
  },
  {
    id: 'feat-2',
    name: 'Laptops',
    category: 'laptops',
    price: 999,
    originalPrice: 1299,
    image: '/assets/figma/imgImage56.png',
  },
  {
    id: 'feat-3',
    name: 'Headphones',
    category: 'audio',
    price: 129,
    originalPrice: 175,
    badge: 'Trending',
    badgeType: 'white',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
  },
  {
    id: 'feat-4',
    name: 'Smartwatches',
    category: 'wearables',
    price: 299,
    originalPrice: 399,
    badge: '25% OFF',
    badgeType: 'blue',
    image: '/assets/figma/imgSmartWatchRealisticImageBlack1.png',
  },
  {
    id: 'feat-5',
    name: 'Speakers',
    category: 'audio',
    price: 179,
    originalPrice: 239,
    badge: '25% OFF',
    badgeType: 'blue',
    secondBadge: 'Best Seller',
    image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png',
  },
  {
    id: 'feat-6',
    name: 'Cameras',
    category: 'cameras',
    price: 899,
    originalPrice: 1199,
    image: '/assets/figma/imgRealisticDigitalPhotoCameraTripod1.png',
  },
  {
    id: 'feat-7',
    name: 'Wireless Mouse',
    category: 'accessories',
    price: 599,
    originalPrice: 799,
    badge: 'Best Seller',
    badgeType: 'white',
    image: '/assets/figma/imgImage58.png',
  },
  {
    id: 'feat-8',
    name: 'Gaming',
    category: 'gaming',
    price: 499,
    originalPrice: 665,
    badge: '25% OFF',
    badgeType: 'blue',
    image: '/assets/figma/imgImage59.png',
  },
];

export const FeaturedProductsSection: React.FC = () => {
  const { addToCart } = useCart();
  const [activeFilter, setActiveFilter] = useState('All Product');

  const filterList = ['All Product', 'Headphones', 'Laptop', 'Speaker', 'Keyboard'];

  const filteredItems = FEATURED_ITEMS.filter((item) => {
    if (activeFilter === 'All Product') return true;
    if (activeFilter === 'Headphones') return item.name === 'Headphones';
    if (activeFilter === 'Laptop') return item.name === 'Laptops';
    if (activeFilter === 'Speaker') return item.name === 'Speakers';
    if (activeFilter === 'Keyboard') return item.name === 'Wireless Mouse' || item.name === 'Gaming';
    return true;
  });

  const handleAdd = (item: FeaturedItem) => {
    const prod: Product = {
      _id: item.id,
      name: `Rafzo ${item.name} Pro`,
      slug: `rafzo-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
      tagline: 'High Performance Electronic Hardware',
      price: item.price,
      originalPrice: item.originalPrice,
      discountPercentage: 25,
      category: (item.category as any) || 'accessories',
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
    <section id="featured" className="relative w-full bg-[#020d18] py-20 border-t border-blue-950/40 overflow-hidden">
      {/* Ambient background glow */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none -z-0 opacity-25"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(5,130,255,0.3) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-20 relative z-10">
        {/* Header & Filter Pills with Staggered Scroll Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pb-12"
        >
          <h2 className="text-3xl sm:text-5xl lg:text-[55px] font-normal text-white tracking-tight">
            Featured Products
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {filterList.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`relative px-5 py-2.5 rounded-[50px] text-base transition-colors font-medium cursor-pointer ${
                  activeFilter === f
                    ? 'text-white'
                    : 'border border-slate-300 dark:border-[#566677] text-slate-700 dark:text-white hover:border-[#0582ff] hover:text-[#0582ff] bg-white dark:bg-transparent shadow-sm dark:shadow-none'
                }`}
              >
                {/* Sliding active pill indicator (Framer Motion layoutId) */}
                {activeFilter === f && (
                  <motion.div
                    layoutId="activeFilterPill"
                    className="absolute inset-0 bg-[#0582ff] rounded-[50px] shadow-lg shadow-[#0582ff]/40 -z-10"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{f}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* 8 Product Grid with Wave Entrance & Parallax 3D Hover */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 45, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{
                  duration: 0.5,
                  delay: (idx % 4) * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="flex flex-col justify-between group cursor-pointer"
              >
                {/* Image Frame with glowing blue border from Figma */}
                <div className="relative h-[347px] rounded-[12px] border border-slate-200 dark:border-[#449df6] overflow-hidden p-4 flex items-center justify-center bg-[#f8fafc] dark:bg-[#071324] transition-all duration-300 group-hover:border-[#0582ff] group-hover:shadow-2xl group-hover:shadow-[#449df6]/25">
                  {/* Background Texture from Figma (subtle in dark mode, crisp clean light in light mode) */}
                  <div className="absolute inset-0 z-0">
                    <Image
                      src="/assets/figma/imgRectangle889.png"
                      alt="Card Background"
                      fill
                      className="object-cover opacity-0 dark:opacity-80 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 hidden dark:block" />
                  </div>

                  {/* Top Badges */}
                  <div className="absolute top-4 inset-x-4 flex items-center justify-between z-20 pointer-events-none">
                    {item.badge && (
                      <span
                        className={`px-3 py-1 rounded-[50px] text-xs font-medium tracking-wide shadow-md ${
                          item.badgeType === 'blue'
                            ? 'bg-[#0258b8] text-white'
                            : 'bg-white text-black border border-slate-200 dark:border-transparent'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.secondBadge && (
                      <span className="px-3 py-1 rounded-[50px] text-xs font-medium tracking-wide bg-white text-black border border-slate-200 dark:border-transparent shadow-md ml-auto">
                        {item.secondBadge}
                      </span>
                    )}
                  </div>

                  {/* Product Center Image with 3D Hover Float */}
                  <motion.div
                    className="relative w-full h-[250px] z-10 flex items-center justify-center"
                    whileHover={{ scale: 1.08, y: -4 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain p-2 filter drop-shadow-[0_15px_30px_rgba(0,102,255,0.35)]"
                      sizes="300px"
                    />
                  </motion.div>
                </div>

                {/* Bottom Information & Add to Cart Pill */}
                <div className="pt-4 space-y-3">
                  <div className="flex items-center justify-between text-slate-900 dark:text-white">
                    <h3 className="text-[26px] font-normal tracking-wide capitalize">
                      {item.name}
                    </h3>
                    <span className="text-base font-semibold text-[#0582ff]">
                      ${item.price}
                    </span>
                  </div>

                  <div>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      whileHover={{ scale: 1.03 }}
                      onClick={() => handleAdd(item)}
                      className="inline-flex items-center gap-2.5 px-4 py-2 border border-slate-300 dark:border-transparent bg-white hover:bg-slate-50 dark:bg-white dark:hover:bg-slate-100 text-slate-900 dark:text-[#020d18] rounded-[500px] text-base font-normal shadow-sm dark:shadow-md hover:shadow-md transition-all cursor-pointer group/btn"
                    >
                      <div className="w-5 h-5 relative">
                        <Image
                          src="/assets/figma/imgFrame7.svg"
                          alt="Cart"
                          width={20}
                          height={20}
                        />
                      </div>
                      <span>Add to Cart</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* View All Product Button with Scroll Trigger */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex justify-center pt-14"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveFilter('All Product')}
            className="inline-flex items-center gap-3 px-7 py-3.5 rounded-[50px] bg-[#0582ff] hover:bg-blue-600 text-white font-medium text-lg shadow-xl shadow-[#0582ff]/30 transition-all cursor-pointer"
          >
            <span>View All Product</span>
            <div className="w-6 h-6 relative">
              <Image
                src="/assets/figma/imgFrame6.svg"
                alt="Arrow"
                width={24}
                height={24}
              />
            </div>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};
