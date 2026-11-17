'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';

interface NewArrivalItem {
  id: string;
  name: string;
  category: string;
  price: number;
  ratingCount: string;
  image: string;
  description: string;
}

const NEW_ARRIVALS: NewArrivalItem[] = [
  {
    id: 'new-1',
    name: 'SonicWave Max',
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
  const stackContainerRef = useRef<HTMLDivElement>(null);
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Flash Sale Timer
  const [timeLeft, setTimeLeft] = useState({
    hours: 24,
    minutes: 15,
    seconds: 10,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Scroll tracking for stacking 4 cards
  const { scrollYProgress } = useScroll({
    target: stackContainerRef,
    offset: ['start start', 'end end'],
  });

  // Butter-smooth spring damping
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 25,
    mass: 0.25,
  });

  // =========================================================================
  // 4-CARD STACKING CHOREOGRAPHY:
  // Clean tiered tabs (-10px per layer) with generous clearance so the top
  // card stays strictly below the blue divider line with plenty of headroom.
  // =========================================================================

  // CARD 0 (SonicWave Max) transforms
  const card0Y = useTransform(smoothProgress, [0.10, 0.35, 0.62, 0.88], [0, -10, -20, -30]);
  const card0Scale = useTransform(smoothProgress, [0.10, 0.35, 0.62, 0.88], [1, 0.96, 0.92, 0.88]);
  const card0Brightness = useTransform(smoothProgress, [0.10, 0.35, 0.62, 0.88], [1, 0.72, 0.52, 0.38]);
  const card0Filter = useTransform(card0Brightness, (b) => `brightness(${b})`);

  // CARD 1 (AreoBook Ultra 15G) transforms
  const card1Y = useTransform(smoothProgress, [0.10, 0.35, 0.62, 0.88], [500, 0, -10, -20]);
  const card1Scale = useTransform(smoothProgress, [0.10, 0.35, 0.62, 0.88], [1, 1, 0.96, 0.92]);
  const card1Opacity = useTransform(smoothProgress, [0.08, 0.20], [0, 1]);
  const card1Brightness = useTransform(smoothProgress, [0.35, 0.62, 0.88], [1, 0.72, 0.52]);
  const card1Filter = useTransform(card1Brightness, (b) => `brightness(${b})`);

  // CARD 2 (PulseBuds Pro) transforms
  const card2Y = useTransform(smoothProgress, [0.38, 0.62, 0.88], [500, 0, -10]);
  const card2Scale = useTransform(smoothProgress, [0.38, 0.62, 0.88], [1, 1, 0.96]);
  const card2Opacity = useTransform(smoothProgress, [0.36, 0.48], [0, 1]);
  const card2Brightness = useTransform(smoothProgress, [0.62, 0.88], [1, 0.72]);
  const card2Filter = useTransform(card2Brightness, (b) => `brightness(${b})`);

  // CARD 3 (AeroPhone 16 Pro) transforms
  const card3Y = useTransform(smoothProgress, [0.65, 0.88], [500, 0]);
  const card3Opacity = useTransform(smoothProgress, [0.63, 0.75], [0, 1]);

  // Live Stage Tracking (0 to 3)
  useMotionValueEvent(smoothProgress, 'change', (val) => {
    if (val < 0.25) {
      if (activeCardIndex !== 0) setActiveCardIndex(0);
    } else if (val >= 0.25 && val < 0.52) {
      if (activeCardIndex !== 1) setActiveCardIndex(1);
    } else if (val >= 0.52 && val < 0.78) {
      if (activeCardIndex !== 2) setActiveCardIndex(2);
    } else {
      if (activeCardIndex !== 3) setActiveCardIndex(3);
    }
  });

  // Manual Arrow Navigation for 4 cards
  const handleNext = () => {
    if (!stackContainerRef.current) return;
    const rect = stackContainerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY + rect.top;
    const maxScroll = stackContainerRef.current.offsetHeight - window.innerHeight;
    const target =
      activeCardIndex === 0
        ? 0.32
        : activeCardIndex === 1
        ? 0.58
        : 0.88;
    window.scrollTo({
      top: scrollTop + target * maxScroll,
      behavior: 'smooth',
    });
  };

  const handlePrev = () => {
    if (!stackContainerRef.current) return;
    const rect = stackContainerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY + rect.top;
    const maxScroll = stackContainerRef.current.offsetHeight - window.innerHeight;
    const target =
      activeCardIndex === 3
        ? 0.58
        : activeCardIndex === 2
        ? 0.32
        : 0.05;
    window.scrollTo({
      top: scrollTop + target * maxScroll,
      behavior: 'smooth',
    });
  };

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
    <section className="w-full bg-[#020d18] py-16 border-t border-blue-950/40">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Top Rounded Banner with Background from Figma */}
        <div className="keep-dark relative rounded-[20px] overflow-hidden min-h-[340px] flex flex-col items-center justify-center text-center p-8 border border-[#449df6]/30 mb-8 bg-[#020d18]">
          <div className="absolute inset-0 z-0">
            <Image
              src="/assets/figma/imgImage57.png"
              alt="New Arrivals Background"
              fill
              className="object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-black/60" />
          </div>

          <div className="relative z-10 max-w-2xl space-y-4">
            <h2 className="text-4xl sm:text-5xl lg:text-[55px] font-normal text-white tracking-tight">
              New Arrivals Product
            </h2>
            <p className="text-sm sm:text-base text-slate-200 font-light max-w-lg mx-auto leading-relaxed">
              Discover the latest tech and newest gadgets, carefully selected to upgrade your everyday digital experience.
            </p>
          </div>
        </div>

        {/* ============================================================ */}
        {/* DESKTOP 3D CARD STACKING SCROLL SECTION (lg:block - 4 CARDS) */}
        {/* ============================================================ */}
        <div ref={stackContainerRef} className="hidden lg:block relative h-[210vh] w-full">
          {/* Sticky Viewport Stage */}
          <div className="sticky top-0 h-screen w-full flex flex-col justify-center items-center overflow-hidden z-20">
            {/* Main Outer Card Frame: enlarged with min-h-[760px] and p-8 lg:px-12 lg:py-10 */}
            <div className="w-full max-w-[1280px] min-h-[760px] rounded-[20px] border border-slate-200 dark:border-[#449df6] bg-[#f8fafc] dark:bg-[#071324] p-8 lg:px-12 lg:py-10 relative overflow-hidden flex flex-col justify-between shadow-sm dark:shadow-none">
              {/* Header inside frame: generous mb-10 and pb-5 to ensure no card ever touches or crosses the blue line */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-blue-900/50 mb-10 relative z-50">
                <div className="flex items-center gap-3">
                  <span className="text-sm uppercase tracking-widest text-slate-600 dark:text-slate-300 font-medium">
                    New Arrivals Spotlight
                  </span>
                  <div className="flex items-center gap-2 bg-[#eff6ff] dark:bg-[#031d38] border border-[#bfdbfe] dark:border-[#0582ff]/40 px-3.5 py-1.5 rounded-full text-xs text-[#0582ff] dark:text-[#3e9bf8] font-medium shadow-sm dark:shadow-[0_0_12px_rgba(5,130,255,0.2)]">
                    <span className="w-2 h-2 rounded-full bg-[#0582ff] animate-pulse" />
                    <span>
                      {activeCardIndex === 0
                        ? '01/04: SonicWave Max'
                        : activeCardIndex === 1
                        ? '02/04: AreoBook Ultra 15G'
                        : activeCardIndex === 2
                        ? '03/04: PulseBuds Pro'
                        : '04/04: AeroPhone 16 Pro'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0582ff]" />
                  <span>Scroll down to stack cards</span>
                </div>
              </div>

              {/* 3D Stacking Stage: fixed h-[470px] stage with controlled card anchor */}
              <div className="relative w-full h-[470px] my-auto">
                {/* -------------------------------------------------------- */}
                {/* CARD 0: SonicWave Max (z-10, recedes as Card 1 climbs)   */}
                {/* -------------------------------------------------------- */}
                <motion.div
                  style={
                    isClient
                      ? {
                          y: card0Y,
                          scale: card0Scale,
                          filter: card0Filter,
                        }
                      : undefined
                  }
                  className="absolute top-10 left-0 right-0 w-full h-[420px] rounded-[16px] border border-slate-200 dark:border-[#449df6]/60 bg-white dark:bg-[#0a172c] p-6 lg:p-8 flex items-center justify-between gap-10 z-10 origin-top shadow-xl dark:shadow-none"
                >
                  {/* Left: Product Image */}
                  <div className="relative w-[380px] lg:w-[420px] h-[340px] lg:h-[360px] rounded-[12px] border border-slate-200 dark:border-[#449df6]/50 overflow-hidden bg-slate-100 dark:bg-[#071324] shrink-0">
                    <Image
                      src={NEW_ARRIVALS[0].image}
                      alt={NEW_ARRIVALS[0].name}
                      fill
                      className="object-cover"
                      sizes="420px"
                    />
                    <button
                      onClick={() => handleAddToCart(NEW_ARRIVALS[0])}
                      className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      title="Add to Cart"
                    >
                      <Image
                        src="/assets/figma/imgGroup1000005772.svg"
                        alt="Add to Cart"
                        width={48}
                        height={48}
                      />
                    </button>
                  </div>

                  {/* Right: Details */}
                  <div className="flex-1 space-y-4 text-slate-900 dark:text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-[#eff6ff] dark:bg-[#0582ff]/20 text-[#0582ff] dark:text-[#3e9bf8] border border-[#bfdbfe] dark:border-[#0582ff]/30 font-medium">
                        Card 01
                      </span>
                      <span className="text-3xl lg:text-4xl font-semibold text-[#0582ff]">
                        ${NEW_ARRIVALS[0].price}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-3xl lg:text-4xl font-normal tracking-wide capitalize text-slate-900 dark:text-white">
                        {NEW_ARRIVALS[0].name}
                      </h3>
                      <p className="text-lg text-slate-600 dark:text-slate-300 font-light mt-1">
                        {NEW_ARRIVALS[0].category}
                      </p>
                    </div>

                    <p className="text-base text-slate-600 dark:text-slate-300/90 font-light leading-relaxed max-w-xl">
                      {NEW_ARRIVALS[0].description}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="w-4 h-4 relative">
                            <Image
                              src="/assets/figma/imgFrame8.svg"
                              alt="Star"
                              width={16}
                              height={16}
                            />
                          </div>
                        ))}
                      </div>
                      <span className="text-base text-slate-500 dark:text-slate-300">
                        {NEW_ARRIVALS[0].ratingCount}
                      </span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => handleAddToCart(NEW_ARRIVALS[0])}
                        className="inline-flex items-center gap-2.5 px-6 py-2.5 border border-slate-300 dark:border-transparent bg-white hover:bg-slate-50 dark:bg-white dark:hover:bg-slate-100 text-slate-900 dark:text-[#020d18] rounded-[500px] text-base font-medium transition-all active:scale-95 cursor-pointer shadow-sm"
                      >
                        <span>Add to Cart</span>
                        <div className="w-5 h-5 relative">
                          <Image
                            src="/assets/figma/imgFrame7.svg"
                            alt="Cart"
                            width={20}
                            height={20}
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* -------------------------------------------------------- */}
                {/* CARD 1: AreoBook Ultra 15G (z-20, climbs over Card 0)    */}
                {/* -------------------------------------------------------- */}
                <motion.div
                  style={
                    isClient
                      ? {
                          y: card1Y,
                          scale: card1Scale,
                          opacity: card1Opacity,
                          filter: card1Filter,
                        }
                      : undefined
                  }
                  className="absolute top-10 left-0 right-0 w-full h-[420px] rounded-[16px] border border-slate-200 dark:border-[#449df6]/80 bg-white dark:bg-[#0a172c] p-6 lg:p-8 flex items-center justify-between gap-10 z-20 origin-top shadow-xl dark:shadow-none"
                >
                  {/* Left: Product Image */}
                  <div className="relative w-[380px] lg:w-[420px] h-[340px] lg:h-[360px] rounded-[12px] border border-slate-200 dark:border-[#449df6]/50 overflow-hidden bg-slate-100 dark:bg-[#071324] shrink-0">
                    <Image
                      src={NEW_ARRIVALS[1].image}
                      alt={NEW_ARRIVALS[1].name}
                      fill
                      className="object-cover"
                      sizes="420px"
                    />
                    <button
                      onClick={() => handleAddToCart(NEW_ARRIVALS[1])}
                      className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      title="Add to Cart"
                    >
                      <Image
                        src="/assets/figma/imgGroup1000005772.svg"
                        alt="Add to Cart"
                        width={48}
                        height={48}
                      />
                    </button>
                  </div>

                  {/* Right: Details */}
                  <div className="flex-1 space-y-4 text-slate-900 dark:text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-[#eff6ff] dark:bg-[#0582ff]/20 text-[#0582ff] dark:text-[#3e9bf8] border border-[#bfdbfe] dark:border-[#0582ff]/30 font-medium">
                        Card 02
                      </span>
                      <span className="text-3xl lg:text-4xl font-semibold text-[#0582ff]">
                        ${NEW_ARRIVALS[1].price}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-3xl lg:text-4xl font-normal tracking-wide capitalize text-slate-900 dark:text-white">
                        {NEW_ARRIVALS[1].name}
                      </h3>
                      <p className="text-lg text-slate-600 dark:text-slate-300 font-light mt-1">
                        {NEW_ARRIVALS[1].category}
                      </p>
                    </div>

                    <p className="text-base text-slate-600 dark:text-slate-300/90 font-light leading-relaxed max-w-xl">
                      {NEW_ARRIVALS[1].description}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="w-4 h-4 relative">
                            <Image
                              src="/assets/figma/imgFrame8.svg"
                              alt="Star"
                              width={16}
                              height={16}
                            />
                          </div>
                        ))}
                      </div>
                      <span className="text-base text-slate-500 dark:text-slate-300">
                        {NEW_ARRIVALS[1].ratingCount}
                      </span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => handleAddToCart(NEW_ARRIVALS[1])}
                        className="inline-flex items-center gap-2.5 px-6 py-2.5 border border-slate-300 dark:border-transparent bg-white hover:bg-slate-50 dark:bg-white dark:hover:bg-slate-100 text-slate-900 dark:text-[#020d18] rounded-[500px] text-base font-medium transition-all active:scale-95 cursor-pointer shadow-sm"
                      >
                        <span>Add to Cart</span>
                        <div className="w-5 h-5 relative">
                          <Image
                            src="/assets/figma/imgFrame7.svg"
                            alt="Cart"
                            width={20}
                            height={20}
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* -------------------------------------------------------- */}
                {/* CARD 2: PulseBuds Pro (z-30, climbs over Card 1 & Card 0)*/}
                {/* -------------------------------------------------------- */}
                <motion.div
                  style={
                    isClient
                      ? {
                          y: card2Y,
                          scale: card2Scale,
                          opacity: card2Opacity,
                          filter: card2Filter,
                        }
                      : undefined
                  }
                  className="absolute top-10 left-0 right-0 w-full h-[420px] rounded-[16px] border border-slate-200 dark:border-[#449df6] bg-white dark:bg-[#0a172c] p-6 lg:p-8 flex items-center justify-between gap-10 z-30 origin-top shadow-xl dark:shadow-none"
                >
                  {/* Left: Product Image */}
                  <div className="relative w-[380px] lg:w-[420px] h-[340px] lg:h-[360px] rounded-[12px] border border-slate-200 dark:border-[#449df6]/50 overflow-hidden bg-slate-100 dark:bg-[#071324] shrink-0">
                    <Image
                      src={NEW_ARRIVALS[2].image}
                      alt={NEW_ARRIVALS[2].name}
                      fill
                      className="object-cover"
                      sizes="420px"
                    />
                    <button
                      onClick={() => handleAddToCart(NEW_ARRIVALS[2])}
                      className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      title="Add to Cart"
                    >
                      <Image
                        src="/assets/figma/imgGroup1000005772.svg"
                        alt="Add to Cart"
                        width={48}
                        height={48}
                      />
                    </button>
                  </div>

                  {/* Right: Details */}
                  <div className="flex-1 space-y-4 text-slate-900 dark:text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-[#eff6ff] dark:bg-[#0582ff]/20 text-[#0582ff] dark:text-[#3e9bf8] border border-[#bfdbfe] dark:border-[#0582ff]/30 font-medium">
                        Card 03
                      </span>
                      <span className="text-3xl lg:text-4xl font-semibold text-[#0582ff]">
                        ${NEW_ARRIVALS[2].price}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-3xl lg:text-4xl font-normal tracking-wide capitalize text-slate-900 dark:text-white">
                        {NEW_ARRIVALS[2].name}
                      </h3>
                      <p className="text-lg text-slate-600 dark:text-slate-300 font-light mt-1">
                        {NEW_ARRIVALS[2].category}
                      </p>
                    </div>

                    <p className="text-base text-slate-600 dark:text-slate-300/90 font-light leading-relaxed max-w-xl">
                      {NEW_ARRIVALS[2].description}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="w-4 h-4 relative">
                            <Image
                              src="/assets/figma/imgFrame8.svg"
                              alt="Star"
                              width={16}
                              height={16}
                            />
                          </div>
                        ))}
                      </div>
                      <span className="text-base text-slate-500 dark:text-slate-300">
                        {NEW_ARRIVALS[2].ratingCount}
                      </span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => handleAddToCart(NEW_ARRIVALS[2])}
                        className="inline-flex items-center gap-2.5 px-6 py-2.5 border border-slate-300 dark:border-transparent bg-white hover:bg-slate-50 dark:bg-white dark:hover:bg-slate-100 text-slate-900 dark:text-[#020d18] rounded-[500px] text-base font-medium transition-all active:scale-95 cursor-pointer shadow-sm"
                      >
                        <span>Add to Cart</span>
                        <div className="w-5 h-5 relative">
                          <Image
                            src="/assets/figma/imgFrame7.svg"
                            alt="Cart"
                            width={20}
                            height={20}
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* -------------------------------------------------------- */}
                {/* CARD 3: AeroPhone 16 Pro (z-40, climbs over all 3 cards) */}
                {/* -------------------------------------------------------- */}
                <motion.div
                  style={
                    isClient
                      ? {
                          y: card3Y,
                          opacity: card3Opacity,
                        }
                      : undefined
                  }
                  className="absolute top-10 left-0 right-0 w-full h-[420px] rounded-[16px] border border-slate-200 dark:border-[#0582ff] bg-white dark:bg-[#0a172c] p-6 lg:p-8 flex items-center justify-between gap-10 z-40 origin-top shadow-xl dark:shadow-none"
                >
                  {/* Left: Product Image */}
                  <div className="relative w-[380px] lg:w-[420px] h-[340px] lg:h-[360px] rounded-[12px] border border-slate-200 dark:border-[#0582ff]/60 overflow-hidden bg-slate-100 dark:bg-[#071324] shrink-0 flex items-center justify-center p-4">
                    <Image
                      src={NEW_ARRIVALS[3].image}
                      alt={NEW_ARRIVALS[3].name}
                      fill
                      className="object-contain p-2"
                      sizes="420px"
                    />
                    <button
                      onClick={() => handleAddToCart(NEW_ARRIVALS[3])}
                      className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      title="Add to Cart"
                    >
                      <Image
                        src="/assets/figma/imgGroup1000005772.svg"
                        alt="Add to Cart"
                        width={48}
                        height={48}
                      />
                    </button>
                  </div>

                  {/* Right: Details */}
                  <div className="flex-1 space-y-4 text-slate-900 dark:text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-[#eff6ff] dark:bg-[#0582ff]/30 text-[#0582ff] dark:text-[#449df6] border border-[#bfdbfe] dark:border-[#0582ff]/50 font-medium">
                        Card 04 • Flagship
                      </span>
                      <span className="text-3xl lg:text-4xl font-semibold text-[#0582ff]">
                        ${NEW_ARRIVALS[3].price}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-3xl lg:text-4xl font-normal tracking-wide capitalize text-slate-900 dark:text-white">
                        {NEW_ARRIVALS[3].name}
                      </h3>
                      <p className="text-lg text-slate-600 dark:text-slate-300 font-light mt-1">
                        {NEW_ARRIVALS[3].category}
                      </p>
                    </div>

                    <p className="text-base text-slate-600 dark:text-slate-300/90 font-light leading-relaxed max-w-xl">
                      {NEW_ARRIVALS[3].description}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="w-4 h-4 relative">
                            <Image
                              src="/assets/figma/imgFrame8.svg"
                              alt="Star"
                              width={16}
                              height={16}
                            />
                          </div>
                        ))}
                      </div>
                      <span className="text-base text-slate-500 dark:text-slate-300">
                        {NEW_ARRIVALS[3].ratingCount}
                      </span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => handleAddToCart(NEW_ARRIVALS[3])}
                        className="inline-flex items-center gap-2.5 px-6 py-2.5 border border-slate-300 dark:border-transparent bg-white hover:bg-slate-50 dark:bg-white dark:hover:bg-slate-100 text-slate-900 dark:text-[#020d18] rounded-[500px] text-base font-medium transition-all active:scale-95 cursor-pointer shadow-sm"
                      >
                        <span>Add to Cart</span>
                        <div className="w-5 h-5 relative">
                          <Image
                            src="/assets/figma/imgFrame7.svg"
                            alt="Cart"
                            width={20}
                            height={20}
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Action Row: Explore More + Arrows */}
              <div className="flex items-center justify-between pt-6 border-t border-blue-900/40 mt-6 relative z-50">
                <button className="inline-flex items-center gap-3 px-6 py-3 rounded-[50px] bg-[#0582ff] hover:bg-blue-600 text-white font-medium text-lg transition-all active:scale-95 shadow-md cursor-pointer">
                  <span>Explore More</span>
                  <div className="w-6 h-6 relative">
                    <Image
                      src="/assets/figma/imgFrame6.svg"
                      alt="Arrow"
                      width={24}
                      height={24}
                    />
                  </div>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePrev}
                    disabled={activeCardIndex === 0}
                    className={`w-12 h-12 rounded-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-transparent flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
                      activeCardIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="w-6 h-6 relative rotate-180 flex items-center justify-center">
                      <Image
                        src="/assets/figma/imgFrame9.svg"
                        alt="Prev"
                        width={24}
                        height={24}
                        className={activeCardIndex === 0 ? 'opacity-30 dark:invert-0 invert' : 'opacity-100 dark:invert-0 invert'}
                      />
                    </div>
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={activeCardIndex === 3}
                    className={`w-12 h-12 rounded-full bg-[#0582ff] flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
                      activeCardIndex === 3 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-blue-600'
                    }`}
                  >
                    <div className="w-6 h-6 relative flex items-center justify-center">
                      <Image
                        src="/assets/figma/imgFrame10.svg"
                        alt="Next"
                        width={24}
                        height={24}
                      />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* MOBILE RESPONSIVE STACK (< lg - 4 CARDS) */}
        {/* ============================================================ */}
        <div className="lg:hidden rounded-[12px] border border-slate-200 dark:border-[#449df6] bg-slate-50 dark:bg-[#071324] p-6 relative overflow-hidden shadow-sm dark:shadow-2xl mb-14">
          <div className="flex flex-col gap-6">
            {NEW_ARRIVALS.map((item) => (
              <div
                key={item.id}
                className="w-full rounded-[14px] border border-slate-200 dark:border-[#449df6]/40 bg-white dark:bg-[#0a172c] p-4 flex flex-col gap-4 shadow-sm"
              >
                <div className="relative w-full h-[260px] rounded-[10px] overflow-hidden bg-slate-100 dark:bg-[#071324] border border-slate-200 dark:border-transparent">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="100vw"
                  />
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
                  >
                    <Image
                      src="/assets/figma/imgGroup1000005772.svg"
                      alt="Add to Cart"
                      width={40}
                      height={40}
                    />
                  </button>
                </div>

                <div className="space-y-2 text-slate-900 dark:text-white">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-normal text-slate-900 dark:text-white">{item.name}</h3>
                    <span className="text-xl font-semibold text-[#0582ff]">${item.price}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-light">{item.category}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Big "Upgrade Your Tech" Flash Deal Banner Card from Figma (Node 58:74) */}
        <div className="keep-dark relative rounded-[12px] overflow-hidden min-h-[580px] border border-[#449df6]/50 bg-[#03152c] bg-gradient-to-r from-[#03152c] to-[#042854] p-8 lg:p-14 flex flex-col lg:flex-row items-center justify-between gap-10 shadow-2xl mt-12">
          {/* Background image overlay */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/assets/figma/imgImage76.png"
              alt="Upgrade Tech Background"
              fill
              className="object-cover opacity-60"
            />
          </div>

          {/* Left Text Block */}
          <div className="relative z-10 max-w-xl space-y-6 text-white">
            <h3 className="text-4xl sm:text-5xl lg:text-[55px] font-normal leading-[1.1] tracking-tight">
              Upgrade Your Tech
            </h3>
            <p className="text-sm sm:text-base text-slate-200 font-light leading-relaxed max-w-md">
              Get exclusive deals on selected electronics before the offer ends with exclusive discounts on our latest hardware.
            </p>

            {/* Countdown Boxes */}
            <div className="flex items-center gap-4 pt-2">
              <div className="w-16 h-16 bg-white rounded-[6px] flex flex-col items-center justify-center shadow-lg text-black">
                <span className="text-2xl font-bold leading-none font-sans">
                  {timeLeft.hours.toString().padStart(2, '0')}
                </span>
                <span className="text-xs text-[#929191] font-medium mt-1">Hour</span>
              </div>

              <div className="w-16 h-16 bg-white rounded-[6px] flex flex-col items-center justify-center shadow-lg text-black">
                <span className="text-2xl font-bold leading-none font-sans">
                  {timeLeft.minutes.toString().padStart(2, '0')}
                </span>
                <span className="text-xs text-[#929191] font-medium mt-1">Mins</span>
              </div>

              <div className="w-16 h-16 bg-white rounded-[6px] flex flex-col items-center justify-center shadow-lg text-black">
                <span className="text-2xl font-bold leading-none font-sans text-rose-600">
                  {timeLeft.seconds.toString().padStart(2, '0')}
                </span>
                <span className="text-xs text-[#929191] font-medium mt-1">Secs</span>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-4">
              <button className="inline-flex items-center gap-3 px-7 py-3.5 rounded-[50px] bg-[#0582ff] hover:bg-blue-600 text-white font-medium text-lg transition-all shadow-xl active:scale-95 cursor-pointer">
                <span>Shop Flash Sale</span>
                <div className="w-6 h-6 relative">
                  <Image
                    src="/assets/figma/imgFrame6.svg"
                    alt="Arrow"
                    width={24}
                    height={24}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Right Floating 3D Yellow Smartwatch */}
          <div className="relative z-10 w-full sm:w-[460px] h-[350px] sm:h-[460px] flex items-center justify-center">
            <Image
              src="/assets/figma/imgMagnific3DALightYellowSmartwatchWithABlackScreenA478861.png"
              alt="Yellow Smartwatch"
              fill
              className="object-contain filter drop-shadow-[0_25px_40px_rgba(0,0,0,0.6)]"
              sizes="460px"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
