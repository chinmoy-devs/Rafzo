'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';

export const BestSellingBentoSection: React.FC = () => {
  const { addToCart } = useCart();

  const handleAdd = (name: string, price: number, image: string, cat: string) => {
    const prod: Product = {
      _id: `bento-${name.toLowerCase().replace(/\s+/g, '-')}`,
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      tagline: 'Best Selling Flagship Hardware',
      price,
      originalPrice: price + 40,
      discountPercentage: 20,
      category: (cat as any) || 'audio',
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
    <section className="w-full bg-[#020d18] py-20 border-t border-blue-950/40">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20 space-y-8">
        {/* Row 1: Mega Sale Card (Left) + Explore Best Selling Banner (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card 1: Mega Sale 70% */}
          <div className="keep-dark lg:col-span-4 h-[397px] rounded-[12px] overflow-hidden relative border border-[#449df6]/40 p-6 flex flex-col justify-between group shadow-xl bg-[#020d18]">
            <div className="absolute inset-0 z-0">
              <Image
                src="/assets/figma/imgImage63.png"
                alt="Mega Sale Texture"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40" />
            </div>

            {/* Hand holding dark phone from Figma */}
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <div className="relative w-[196px] h-[301px] group-hover:scale-105 transition-transform duration-500">
                <Image
                  src="/assets/figma/imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png"
                  alt="Mega Sale Phone"
                  fill
                  className="object-contain"
                />
              </div>
            </div>

            <div className="relative z-20">
              <h3 className="text-3xl font-serif text-white tracking-wide">
                Mega Sale
              </h3>
            </div>

            <div className="relative z-20 self-end text-right">
              <span className="text-lg font-medium text-white block">Save Up to</span>
              <span className="text-5xl font-black text-[#ffd220] block font-sans">
                70%
              </span>
              <span className="text-lg font-medium text-white block">OFF</span>
            </div>
          </div>

          {/* Card 2: Explore Best Selling Product Banner */}
          <div className="keep-dark lg:col-span-8 h-[397px] rounded-[12px] border border-[#449df6] overflow-hidden relative p-8 lg:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl bg-[#020d18]">
            <div className="absolute inset-0 z-0">
              <Image
                src="/assets/figma/imgRectangle889.png"
                alt="Banner Background"
                fill
                className="object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#020d18]/90 via-[#020d18]/60 to-transparent" />
            </div>

            {/* Left Content */}
            <div className="relative z-10 max-w-md space-y-4 text-white">
              <h3 className="text-3xl sm:text-4xl lg:text-[50px] font-normal leading-[1.1] tracking-tight">
                Explore Best <br />
                Selling Product
              </h3>
              <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
                Discover the products our customers love the most. From powerful laptops and smartphones to precision gear.
              </p>

              <div className="pt-2">
                <Link
                  href="#featured"
                  className="inline-flex items-center gap-2 text-lg font-medium text-white hover:text-cyan-400 transition-colors group"
                >
                  <span>View All</span>
                  <div className="w-6 h-6 relative group-hover:translate-x-1 transition-transform">
                    <Image
                      src="/assets/figma/imgFrame6.svg"
                      alt="Arrow"
                      width={24}
                      height={24}
                    />
                  </div>
                </Link>
              </div>
            </div>

            {/* Right Product Composition Image from Figma */}
            <div className="relative z-10 w-[320px] sm:w-[375px] h-[260px] sm:h-[304px]">
              <Image
                src="/assets/figma/imgImage64.png"
                alt="Best Selling Products"
                fill
                className="object-contain filter drop-shadow-2xl"
              />
            </div>
          </div>
        </div>

        {/* Row 2: 4 Cards (Sale Earbuds, AirBeat Pro 2, BoomBox Mini, PulseFit S2) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Sale Promo Card */}
          <div className="keep-dark h-[469px] rounded-[12px] border border-[#449df6] overflow-hidden relative p-6 flex flex-col justify-between bg-[#051121] shadow-xl group">
            <div className="absolute inset-0 z-0">
              <Image
                src="/assets/figma/imgRectangle889.png"
                alt="Background"
                fill
                className="object-cover opacity-75"
              />
            </div>

            {/* Top Badge & Indicator */}
            <div className="relative z-20 flex items-center justify-between">
              <span className="px-3 py-1 rounded-[50px] bg-white text-[#0258b8] text-base font-semibold">
                Sale
              </span>
              <div className="w-16 h-4 relative">
                <Image
                  src="/assets/figma/imgGroup1000005790.svg"
                  alt="Indicator"
                  width={64}
                  height={16}
                />
              </div>
            </div>

            {/* Middle Title and Discount */}
            <div className="relative z-20 space-y-2 text-white">
              <div className="w-full h-px relative opacity-40">
                <Image
                  src="/assets/figma/imgLine79.svg"
                  alt="Line"
                  fill
                  className="object-cover"
                />
              </div>
              <h4 className="text-[22px] font-medium tracking-wide">
                Wireless Earbuds
              </h4>
              <p className="text-[25px] font-medium">
                Up to <span className="text-[#ffd220] font-bold">40%</span> OFF
              </p>
              <div className="w-full h-px relative opacity-40">
                <Image
                  src="/assets/figma/imgLine79.svg"
                  alt="Line"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            {/* Bottom Floating White Earbuds */}
            <div className="relative z-10 w-full h-[220px] flex items-center justify-center">
              <Image
                src="/assets/figma/imgImage66.png"
                alt="Wireless Earbuds"
                fill
                className="object-contain group-hover:scale-108 transition-transform duration-500 filter drop-shadow-xl"
              />
            </div>
          </div>

          {/* Card 2: AirBeat Pro 2 */}
          <div
            onClick={() => handleAdd('AirBeat Pro 2', 149, '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png', 'audio')}
            className="flex flex-col space-y-4 group cursor-pointer"
          >
            <div className="relative h-[330px] rounded-[12px] overflow-hidden bg-slate-100 dark:bg-[#0a172c] border border-slate-200 dark:border-blue-900/40">
              <Image
                src="/assets/figma/imgImage76.png"
                alt="Texture"
                fill
                className="object-cover opacity-20 dark:opacity-60"
              />
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <Image
                  src="/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png"
                  alt="AirBeat Pro 2"
                  fill
                  className="object-contain p-4 group-hover:scale-108 transition-transform duration-500"
                />
              </div>
            </div>

            <div className="space-y-1 text-slate-900 dark:text-white">
              <div className="flex items-center gap-3">
                <span className="text-xl font-medium text-[#0582ff]">$149</span>
                <span className="text-sm text-slate-400 dark:text-[#c7c7c8] line-through font-light">$186</span>
              </div>
              <h4 className="text-[26px] font-normal tracking-wide capitalize">
                AirBeat Pro 2
              </h4>
              <p className="text-base text-slate-600 dark:text-slate-300 font-light">Earbuds</p>

              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-4 h-4 relative">
                      <Image src="/assets/figma/imgFrame8.svg" alt="Star" width={16} height={16} />
                    </div>
                  ))}
                </div>
                <span className="text-base text-slate-500 dark:text-slate-300">(1.4K)</span>
              </div>
            </div>
          </div>

          {/* Card 3: BoomBox Mini */}
          <div
            onClick={() => handleAdd('BoomBox Mini', 189, '/assets/figma/imgMagnificPhotoADarkskinnedWomansHandAged25TouchesA835381.png', 'audio')}
            className="flex flex-col space-y-4 group cursor-pointer"
          >
            <div className="relative h-[330px] rounded-[12px] overflow-hidden bg-slate-100 dark:bg-[#0a172c] border border-slate-200 dark:border-blue-900/40">
              <Image
                src="/assets/figma/imgImage76.png"
                alt="Texture"
                fill
                className="object-cover opacity-20 dark:opacity-60"
              />
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <Image
                  src="/assets/figma/imgMagnificPhotoADarkskinnedWomansHandAged25TouchesA835381.png"
                  alt="BoomBox Mini"
                  fill
                  className="object-contain p-4 group-hover:scale-108 transition-transform duration-500"
                />
              </div>
            </div>

            <div className="space-y-1 text-slate-900 dark:text-white">
              <div className="flex items-center gap-3">
                <span className="text-xl font-medium text-[#0582ff]">$189</span>
                <span className="text-sm text-slate-400 dark:text-[#c7c7c8] line-through font-light">$215</span>
              </div>
              <h4 className="text-[26px] font-normal tracking-wide capitalize">
                BoomBox Mini
              </h4>
              <p className="text-base text-slate-600 dark:text-slate-300 font-light">Speaker</p>

              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-4 h-4 relative">
                      <Image src="/assets/figma/imgFrame8.svg" alt="Star" width={16} height={16} />
                    </div>
                  ))}
                </div>
                <span className="text-base text-slate-500 dark:text-slate-300">(1.4K)</span>
              </div>
            </div>
          </div>

          {/* Card 4: PulseFit S2 */}
          <div
            onClick={() => handleAdd('PulseFit S2', 159, '/assets/figma/imgRealisticFitnessTrackers1.png', 'wearables')}
            className="flex flex-col space-y-4 group cursor-pointer"
          >
            <div className="relative h-[330px] rounded-[12px] overflow-hidden bg-slate-100 dark:bg-[#0a172c] border border-slate-200 dark:border-blue-900/40">
              <Image
                src="/assets/figma/imgImage76.png"
                alt="Texture"
                fill
                className="object-cover opacity-20 dark:opacity-60"
              />
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <Image
                  src="/assets/figma/imgRealisticFitnessTrackers1.png"
                  alt="PulseFit S2"
                  fill
                  className="object-contain p-4 group-hover:scale-108 transition-transform duration-500"
                />
              </div>
            </div>

            <div className="space-y-1 text-slate-900 dark:text-white">
              <div className="flex items-center gap-3">
                <span className="text-xl font-medium text-[#0582ff]">$159</span>
                <span className="text-sm text-slate-400 dark:text-[#c7c7c8] line-through font-light">$195</span>
              </div>
              <h4 className="text-[26px] font-normal tracking-wide capitalize">
                PulseFit S2
              </h4>
              <p className="text-base text-slate-600 dark:text-slate-300 font-light">Smartwatch</p>

              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-4 h-4 relative">
                      <Image src="/assets/figma/imgFrame8.svg" alt="Star" width={16} height={16} />
                    </div>
                  ))}
                </div>
                <span className="text-base text-slate-500 dark:text-slate-300">(1.4K)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
