'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { useCart } from '@/lib/context/CartContext';
import {
  Flame,
  Percent,
  Copy,
  Check,
  ShoppingBag,
  Star,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface DealProduct {
  id: string;
  name: string;
  category: string;
  discountPct: number;
  salePrice: number;
  originalPrice: number;
  image: string;
  rating: number;
  soldCount: number;
}

const DEALS: DealProduct[] = [
  {
    id: 'deal-1',
    name: 'AeroBook Ultra 15G Laptop',
    category: 'Laptop',
    discountPct: 50,
    salePrice: 749.5,
    originalPrice: 1499.0,
    image: '/assets/figma/imgRectangle891.png',
    rating: 4.9,
    soldCount: 142,
  },
  {
    id: 'deal-2',
    name: 'AirPods Pro 2nd Gen',
    category: 'Headphones',
    discountPct: 35,
    salePrice: 227.49,
    originalPrice: 349.99,
    image: '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png',
    rating: 4.8,
    soldCount: 310,
  },
  {
    id: 'deal-3',
    name: 'SonicWave Max Hi-Res Headphone',
    category: 'Audio',
    discountPct: 40,
    salePrice: 173.4,
    originalPrice: 289.0,
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    rating: 4.9,
    soldCount: 88,
  },
  {
    id: 'deal-4',
    name: 'PulseWatch Pro Smartwatch',
    category: 'Wearables',
    discountPct: 30,
    salePrice: 139.3,
    originalPrice: 199.0,
    image: '/assets/figma/imgSmartWatchRealisticImageBlack1.png',
    rating: 4.7,
    soldCount: 204,
  },
  {
    id: 'deal-5',
    name: 'EchoSound Oval 3D Speaker',
    category: 'Audio',
    discountPct: 45,
    salePrice: 48.95,
    originalPrice: 89.0,
    image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png',
    rating: 4.6,
    soldCount: 520,
  },
  {
    id: 'deal-6',
    name: 'AeroPhone 16 Pro Flagship',
    category: 'Smartphones',
    discountPct: 20,
    salePrice: 959.2,
    originalPrice: 1199.0,
    image: '/assets/figma/imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png',
    rating: 4.9,
    soldCount: 640,
  },
];

const COUPONS = [
  { code: 'RAFZO50', discount: '50% OFF', desc: 'Valid on AeroBook and Flagship Audio hardware', minSpend: '$500' },
  { code: 'TECH25', discount: '25% OFF', desc: 'Sitewide discount on all wearable tech & accessories', minSpend: '$150' },
  { code: 'AUDIO30', discount: '30% OFF', desc: 'Exclusive audiophile lossless gear voucher', minSpend: '$200' },
];

export default function DiscountPage() {
  const { addToCart } = useCart();
  const [copiedCode, setCopiedCode] = useState<string>('');

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 14,
    minutes: 42,
    seconds: 18,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="discount" />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="Discount & Flash Deals"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Discount' },
        ]}
        subtitle="Limited-time promotional pricing on premium audio, next-gen laptops, and flagship smartphones."
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-16 space-y-16">
        {/* Giant Flash Sale Banner from Figma 98:1646 */}
        <div className="keep-dark relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#031326] via-[#042042] to-[#020d18] border border-[#0582ff]/50 p-8 sm:p-14 shadow-[0_0_50px_rgba(5,130,255,0.2)]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#0582ff]/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 font-bold text-xs uppercase tracking-wider">
              <Flame className="w-4 h-4 fill-current" />
              <span>Limited Time Mega Sale</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Up to <span className="text-[#0582ff]">50% OFF</span> Selected Tech
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal">
              Shop laptops, audio accessories, and everyday smart gadgets at unbeatable prices.
              Grab exclusive voucher codes below for checkout.
            </p>

            {/* Countdown timer blocks */}
            <div className="flex items-center gap-3 pt-2">
              {[
                { val: timeLeft.days, label: 'Days' },
                { val: timeLeft.hours, label: 'Hours' },
                { val: timeLeft.minutes, label: 'Mins' },
                { val: timeLeft.seconds, label: 'Secs' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="w-16 sm:w-20 py-3 rounded-xl bg-[#020d18]/80 border border-[#449df6]/40 text-center shadow-lg backdrop-blur-sm"
                >
                  <span className="text-xl sm:text-2xl font-extrabold text-[#0582ff] block">
                    {String(item.val).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Voucher Codes Row */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0582ff]" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Exclusive Promo Vouchers</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COUPONS.map((coupon) => (
              <div
                key={coupon.code}
                className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 p-6 flex flex-col justify-between space-y-4 shadow-sm dark:shadow-xl hover:border-[#0582ff] transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-extrabold text-[#0582ff]">
                      {coupon.discount}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Min spend {coupon.minSpend}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 font-normal">
                    {coupon.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="font-mono text-sm font-bold tracking-widest text-slate-900 dark:text-white bg-slate-100 dark:bg-[#020d18] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                    {coupon.code}
                  </span>
                  <button
                    onClick={() => handleCopyCode(coupon.code)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0582ff]/10 hover:bg-[#0582ff] text-[#0582ff] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {copiedCode === coupon.code ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Discount Deals Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Flash Deal Products</h3>
            <Link
              href="/shop"
              className="text-xs sm:text-sm text-[#0582ff] hover:underline font-semibold flex items-center gap-1"
            >
              <span>View All Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {DEALS.map((deal) => (
              <div
                key={deal.id}
                className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 overflow-hidden flex flex-col justify-between hover:border-[#0582ff] transition-all duration-300 shadow-sm dark:shadow-xl group hover:shadow-[0_0_25px_rgba(5,130,255,0.2)]"
              >
                {/* Image Stage */}
                <div className="relative w-full h-[240px] bg-slate-50 dark:bg-gradient-to-b dark:from-[#07172c] dark:to-[#041221] p-4 flex items-center justify-center">
                  <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-xs font-extrabold bg-rose-500 text-white shadow-md">
                    -{deal.discountPct}% OFF
                  </span>

                  <div className="relative w-full h-full group-hover:scale-105 transition-transform duration-500">
                    <Image
                      src={deal.image}
                      alt={deal.name}
                      fill
                      className="object-contain p-2"
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-[#0582ff] uppercase tracking-wider">
                      {deal.category}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base line-clamp-1">
                      {deal.name}
                    </h4>
                    <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400 text-xs font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{deal.rating}</span>
                      <span className="text-slate-400 dark:text-slate-500">({deal.soldCount} claimed)</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">
                        ${deal.salePrice.toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 line-through ml-2">
                        ${deal.originalPrice.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        addToCart({
                          _id: deal.id,
                          name: deal.name,
                          slug: deal.name.toLowerCase().replace(/\s+/g, '-'),
                          tagline: `-${deal.discountPct}% Mega Sale`,
                          category: deal.category,
                          price: deal.salePrice,
                          originalPrice: deal.originalPrice,
                          discountPercentage: deal.discountPct,
                          brand: 'Rafzo',
                          rating: deal.rating,
                          reviewsCount: deal.soldCount,
                          stock: 20,
                          images: [deal.image],
                          thumbnail: deal.image,
                          description: 'Limited-time special mega discount.',
                          highlights: ['Flash Sale Deal', 'Official Warranty'],
                          specs: {},
                          colors: [{ name: 'Default', hex: '#0582ff' }],
                        })
                      }
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white text-xs font-semibold shadow-[0_0_12px_rgba(5,130,255,0.3)] transition-all cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Claim Deal</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
