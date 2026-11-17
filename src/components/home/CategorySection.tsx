'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';

interface CategoryItem {
  id: string;
  name: string;
  count: string;
  image: string;
  bgImage: string;
  slug: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: '1',
    name: 'Smartwatches',
    count: '225 Product',
    image: '/assets/figma/imgSmartWatchRealisticImageBlack1.png',
    bgImage: '/assets/figma/imgRectangle899.png',
    slug: 'wearables',
  },
  {
    id: '2',
    name: 'Earbuds',
    count: '585 Product',
    image: '/assets/figma/imgImage66.png',
    bgImage: '/assets/figma/imgImage68.png',
    slug: 'audio',
  },
  {
    id: '3',
    name: 'Headphones',
    count: '776 Product',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    bgImage: '/assets/figma/imgImage68.png',
    slug: 'audio',
  },
  {
    id: '4',
    name: 'Speakers',
    count: '925 Product',
    image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png',
    bgImage: '/assets/figma/imgImage68.png',
    slug: 'audio',
  },
];

interface CategorySectionProps {
  onSelectCategory?: (slug: string) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({ onSelectCategory }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<number>(1);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Short, compact 135vh height so user only needs 2-3 gentle wheel notches
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Butter-smooth inertia spring damping for continuous 120fps motion
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.2,
  });

  // =========================================================================
  // CARD UN-STACKING CHOREOGRAPHY ("Deck spread from behind"):
  //
  // 1. Initial State (progress <= 0.10):
  //    All 4 cards are stacked at the center (x = 0).
  //    Card 1 is in front (z-40). Cards 2, 3, 4 are tucked directly behind it.
  //
  // 2. First Scroll (progress 0.10 -> 0.45):
  //    - Card 1 glides left to -162px.
  //    - Card 2 slides OUT FROM BEHIND Card 1 to +162px.
  //    - Cards 3 & 4 remain hidden behind Card 2 at +162px.
  //    - Result: 2 cards centered side-by-side!
  //
  // 3. Second Scroll (progress 0.55 -> 0.85):
  //    - Card 1 glides to final Slot 1 (-486px).
  //    - Card 2 glides to final Slot 2 (-162px).
  //    - Card 3 is revealed at Slot 3 (+162px).
  //    - Card 4 slides OUT FROM BEHIND Card 3 to final Slot 4 (+486px).
  //    - Result: Complete 4-card spread across 1272px!
  // =========================================================================

  // Card 1: 0 (center) -> -162px -> -486px (Slot 1)
  const card1X = useTransform(
    smoothProgress,
    [0.10, 0.45, 0.55, 0.85],
    [0, -162, -162, -486]
  );

  // Card 2: 0 (behind Card 1) -> +162px (emerges from behind Card 1) -> -162px (Slot 2)
  const card2X = useTransform(
    smoothProgress,
    [0.10, 0.45, 0.55, 0.85],
    [0, 162, 162, -162]
  );
  const card2Scale = useTransform(smoothProgress, [0.10, 0.42], [0.94, 1.0]);
  const card2Opacity = useTransform(smoothProgress, [0.08, 0.20], [0.4, 1.0]);

  // Card 3: 0 (behind) -> +162px (behind Card 2) -> +162px (Slot 3 revealed)
  const card3X = useTransform(
    smoothProgress,
    [0.10, 0.45, 0.55, 0.85],
    [0, 162, 162, 162]
  );
  const card3Scale = useTransform(smoothProgress, [0.45, 0.85], [0.94, 1.0]);
  const card3Opacity = useTransform(smoothProgress, [0.45, 0.60], [0.3, 1.0]);

  // Card 4: 0 (behind) -> +162px (behind Card 2) -> +486px (slides out to Slot 4)
  const card4X = useTransform(
    smoothProgress,
    [0.10, 0.45, 0.55, 0.85],
    [0, 162, 162, 486]
  );
  const card4Scale = useTransform(smoothProgress, [0.48, 0.85], [0.92, 1.0]);
  const card4Opacity = useTransform(smoothProgress, [0.48, 0.65], [0.2, 1.0]);

  // Cyan progress line indicator
  const progressLineWidth = useTransform(
    smoothProgress,
    [0.05, 0.45, 0.85],
    ['25%', '50%', '100%']
  );

  // Live Stage detection for Badge and Arrow controls
  useMotionValueEvent(smoothProgress, 'change', (val) => {
    if (val < 0.30) {
      if (stage !== 1) setStage(1);
    } else if (val >= 0.30 && val < 0.60) {
      if (stage !== 2) setStage(2);
    } else {
      if (stage !== 3) setStage(3);
    }
  });

  // Smooth scroll jumps on Arrow click
  const handleNext = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY + rect.top;
    const maxScroll = containerRef.current.offsetHeight - window.innerHeight;
    const targetProgress = stage === 1 ? 0.48 : 0.85;
    window.scrollTo({
      top: scrollTop + targetProgress * maxScroll,
      behavior: 'smooth',
    });
  };

  const handlePrev = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY + rect.top;
    const maxScroll = containerRef.current.offsetHeight - window.innerHeight;
    const targetProgress = stage === 3 ? 0.48 : 0.02;
    window.scrollTo({
      top: scrollTop + targetProgress * maxScroll,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="categories"
      ref={containerRef}
      className="relative w-full bg-[#020d18] h-[135vh] lg:h-[145vh] border-t border-blue-950/40"
    >
      {/* Pinned Viewport Container */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-center overflow-hidden z-20">
        <div className="max-w-[1440px] w-full mx-auto px-6 lg:px-20 py-4">
          {/* Top Header Row with Title, Live Badge & Arrow Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3">
            <div className="flex items-center gap-4 flex-wrap">
              <h2 className="text-3xl sm:text-5xl lg:text-[55px] font-normal text-white tracking-tight">
                Shop By Category
              </h2>

              {/* Framer Stage Badge */}
              <div className="flex items-center gap-2 bg-[#031d38] border border-[#0582ff]/40 px-3.5 py-1.5 rounded-full text-xs sm:text-sm text-[#3e9bf8] font-medium tracking-wide shadow-[0_0_15px_rgba(5,130,255,0.2)]">
                <span className="w-2 h-2 rounded-full bg-[#0582ff] animate-pulse" />
                <span>
                  {stage === 1
                    ? '1 of 4: Smartwatches'
                    : stage === 2
                    ? '2 of 4: Earbuds emerged'
                    : 'All Categories (4/4)'}
                </span>
              </div>
            </div>

            {/* Navigation Arrow Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrev}
                disabled={stage === 1}
                className={`w-12 h-12 rounded-[24px] flex items-center justify-center transition-all cursor-pointer ${
                  stage > 1
                    ? 'bg-[#0582ff] hover:bg-blue-600 shadow-lg text-white active:scale-95'
                    : 'border border-slate-300 dark:border-white/20 text-slate-400 dark:text-white/30 bg-white dark:bg-transparent cursor-not-allowed'
                }`}
                aria-label="Previous Category"
              >
                <div className="w-6 h-6 relative rotate-180 flex items-center justify-center">
                  <Image
                    src="/assets/figma/imgFrame4.svg"
                    alt="Prev"
                    width={24}
                    height={24}
                    className={stage === 1 ? 'opacity-30 dark:invert-0 invert' : 'opacity-100'}
                  />
                </div>
              </button>

              <button
                onClick={handleNext}
                disabled={stage === 3}
                className={`w-12 h-12 rounded-[24px] flex items-center justify-center transition-all cursor-pointer ${
                  stage < 3
                    ? 'bg-[#0582ff] hover:bg-blue-600 shadow-lg text-white active:scale-95'
                    : 'border border-slate-300 dark:border-white/40 text-slate-400 dark:text-white/40 hover:bg-slate-100 dark:hover:bg-white/5 bg-white dark:bg-transparent active:scale-95'
                }`}
                aria-label="Next Category"
              >
                <div className="w-6 h-6 relative flex items-center justify-center">
                  <Image
                    src="/assets/figma/imgFrame5.svg"
                    alt="Next"
                    width={24}
                    height={24}
                    className={stage === 3 ? 'dark:invert-0 invert opacity-40' : 'opacity-100'}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Divider Line from Figma with Live Cyan Progress Indicator */}
          <div className="w-full h-px relative my-4 bg-slate-800">
            <Image
              src="/assets/figma/imgLine71.svg"
              alt="Divider"
              fill
              className="object-cover opacity-60"
            />
            {isClient && (
              <motion.div
                className="absolute left-0 top-0 h-[2px] bg-gradient-to-r from-[#0582ff] to-[#3e9bf8] shadow-[0_0_12px_#3e9bf8]"
                style={{ width: progressLineWidth }}
              />
            )}
          </div>

          {/* ============================================================ */}
          {/* DESKTOP 3D DECK UN-STACK SCROLL ANIMATION (lg:block) */}
          {/* ============================================================ */}
          <div className="hidden lg:block relative pt-6 h-[400px] overflow-visible py-2">
            <div className="relative w-full max-w-[1272px] h-full mx-auto flex items-center justify-center">
              {/* CARD 1: Smartwatches (Z-40: In front, Card 2 slides out from behind it) */}
              <motion.div
                style={isClient ? { x: card1X } : undefined}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                onClick={() => onSelectCategory && onSelectCategory(CATEGORIES[0].slug)}
                className="keep-dark absolute w-[300px] h-[367px] z-[40] rounded-[12px] border border-[#3e9bf8] overflow-hidden flex flex-col justify-end p-5 cursor-pointer shadow-2xl shadow-black/80 hover:shadow-[#0582ff]/30 transition-shadow duration-300 bg-[#020d18]"
              >
                <div className="absolute inset-0 z-0">
                  <Image
                    src={CATEGORIES[0].bgImage}
                    alt={CATEGORIES[0].name}
                    fill
                    className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90" />
                </div>

                <div className="absolute inset-x-0 top-6 h-[250px] flex items-center justify-center z-10 p-2">
                  <motion.div
                    className="relative w-full h-full flex items-center justify-center"
                    whileHover={{ scale: 1.1, rotate: [-1, 1, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <Image
                      src={CATEGORIES[0].image}
                      alt={CATEGORIES[0].name}
                      fill
                      className="object-contain p-2 filter drop-shadow-[0_15px_30px_rgba(5,130,255,0.35)]"
                      sizes="300px"
                    />
                  </motion.div>
                </div>

                <div className="relative z-20 flex items-end justify-between text-white pt-4">
                  <div>
                    <h3 className="text-[22px] font-normal tracking-wide capitalize leading-tight">
                      {CATEGORIES[0].name}
                    </h3>
                    <p className="text-[15px] text-slate-300 font-light mt-1">
                      {CATEGORIES[0].count}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-base font-normal text-white group-hover:text-cyan-400 transition-colors">
                    <span>View All</span>
                    <div className="w-6 h-6 relative group-hover:translate-x-1 transition-transform">
                      <Image
                        src="/assets/figma/imgFrame6.svg"
                        alt="Arrow"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* CARD 2: Earbuds (Z-30: Slides out from behind Card 1 to +162px, then glides to -162px) */}
              <motion.div
                style={
                  isClient
                    ? {
                        x: card2X,
                        scale: card2Scale,
                        opacity: card2Opacity,
                      }
                    : undefined
                }
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                onClick={() => onSelectCategory && onSelectCategory(CATEGORIES[1].slug)}
                className="keep-dark absolute w-[300px] h-[367px] z-[30] rounded-[12px] border border-[#3e9bf8] overflow-hidden flex flex-col justify-end p-5 cursor-pointer shadow-2xl shadow-black/80 hover:shadow-[#0582ff]/30 transition-shadow duration-300 bg-[#020d18]"
              >
                <div className="absolute inset-0 z-0">
                  <Image
                    src={CATEGORIES[1].bgImage}
                    alt={CATEGORIES[1].name}
                    fill
                    className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90" />
                </div>

                <div className="absolute inset-x-0 top-6 h-[250px] flex items-center justify-center z-10 p-2">
                  <motion.div
                    className="relative w-full h-full flex items-center justify-center"
                    whileHover={{ scale: 1.1, rotate: [-1, 1, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <Image
                      src={CATEGORIES[1].image}
                      alt={CATEGORIES[1].name}
                      fill
                      className="object-contain p-2 filter drop-shadow-[0_15px_30px_rgba(5,130,255,0.35)]"
                      sizes="300px"
                    />
                  </motion.div>
                </div>

                <div className="relative z-20 flex items-end justify-between text-white pt-4">
                  <div>
                    <h3 className="text-[22px] font-normal tracking-wide capitalize leading-tight">
                      {CATEGORIES[1].name}
                    </h3>
                    <p className="text-[15px] text-slate-300 font-light mt-1">
                      {CATEGORIES[1].count}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-base font-normal text-white group-hover:text-cyan-400 transition-colors">
                    <span>View All</span>
                    <div className="w-6 h-6 relative group-hover:translate-x-1 transition-transform">
                      <Image
                        src="/assets/figma/imgFrame6.svg"
                        alt="Arrow"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* CARD 3: Headphones (Z-20: Tucked behind Card 2, revealed when Card 2 moves to -162px) */}
              <motion.div
                style={
                  isClient
                    ? {
                        x: card3X,
                        scale: card3Scale,
                        opacity: card3Opacity,
                      }
                    : undefined
                }
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                onClick={() => onSelectCategory && onSelectCategory(CATEGORIES[2].slug)}
                className="keep-dark absolute w-[300px] h-[367px] z-[20] rounded-[12px] border border-[#3e9bf8] overflow-hidden flex flex-col justify-end p-5 cursor-pointer shadow-2xl shadow-black/80 hover:shadow-[#0582ff]/30 transition-shadow duration-300 bg-[#020d18]"
              >
                <div className="absolute inset-0 z-0">
                  <Image
                    src={CATEGORIES[2].bgImage}
                    alt={CATEGORIES[2].name}
                    fill
                    className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90" />
                </div>

                <div className="absolute inset-x-0 top-6 h-[250px] flex items-center justify-center z-10 p-2">
                  <motion.div
                    className="relative w-full h-full flex items-center justify-center"
                    whileHover={{ scale: 1.1, rotate: [-1, 1, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <Image
                      src={CATEGORIES[2].image}
                      alt={CATEGORIES[2].name}
                      fill
                      className="object-contain p-2 filter drop-shadow-[0_15px_30px_rgba(5,130,255,0.35)]"
                      sizes="300px"
                    />
                  </motion.div>
                </div>

                <div className="relative z-20 flex items-end justify-between text-white pt-4">
                  <div>
                    <h3 className="text-[22px] font-normal tracking-wide capitalize leading-tight">
                      {CATEGORIES[2].name}
                    </h3>
                    <p className="text-[15px] text-slate-300 font-light mt-1">
                      {CATEGORIES[2].count}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-base font-normal text-white group-hover:text-cyan-400 transition-colors">
                    <span>View All</span>
                    <div className="w-6 h-6 relative group-hover:translate-x-1 transition-transform">
                      <Image
                        src="/assets/figma/imgFrame6.svg"
                        alt="Arrow"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* CARD 4: Speakers (Z-10: Tucked behind Card 3, slides out to +486px in final slot) */}
              <motion.div
                style={
                  isClient
                    ? {
                        x: card4X,
                        scale: card4Scale,
                        opacity: card4Opacity,
                      }
                    : undefined
                }
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                onClick={() => onSelectCategory && onSelectCategory(CATEGORIES[3].slug)}
                className="keep-dark absolute w-[300px] h-[367px] z-[10] rounded-[12px] border border-[#3e9bf8] overflow-hidden flex flex-col justify-end p-5 cursor-pointer shadow-2xl shadow-black/80 hover:shadow-[#0582ff]/30 transition-shadow duration-300 bg-[#020d18]"
              >
                <div className="absolute inset-0 z-0">
                  <Image
                    src={CATEGORIES[3].bgImage}
                    alt={CATEGORIES[3].name}
                    fill
                    className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90" />
                </div>

                <div className="absolute inset-x-0 top-6 h-[250px] flex items-center justify-center z-10 p-2">
                  <motion.div
                    className="relative w-full h-full flex items-center justify-center"
                    whileHover={{ scale: 1.1, rotate: [-1, 1, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <Image
                      src={CATEGORIES[3].image}
                      alt={CATEGORIES[3].name}
                      fill
                      className="object-contain p-2 filter drop-shadow-[0_15px_30px_rgba(5,130,255,0.35)]"
                      sizes="300px"
                    />
                  </motion.div>
                </div>

                <div className="relative z-20 flex items-end justify-between text-white pt-4">
                  <div>
                    <h3 className="text-[22px] font-normal tracking-wide capitalize leading-tight">
                      {CATEGORIES[3].name}
                    </h3>
                    <p className="text-[15px] text-slate-300 font-light mt-1">
                      {CATEGORIES[3].count}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-base font-normal text-white group-hover:text-cyan-400 transition-colors">
                    <span>View All</span>
                    <div className="w-6 h-6 relative group-hover:translate-x-1 transition-transform">
                      <Image
                        src="/assets/figma/imgFrame6.svg"
                        alt="Arrow"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* MOBILE / TABLET RESPONSIVE CARDS (< lg) */}
          {/* ============================================================ */}
          <div className="lg:hidden relative pt-4 overflow-x-auto scrollbar-none py-2">
            <div className="flex gap-4 min-w-max px-2">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => onSelectCategory && onSelectCategory(cat.slug)}
                  className="keep-dark group relative w-[260px] sm:w-[280px] h-[340px] shrink-0 rounded-[12px] border border-[#3e9bf8] overflow-hidden flex flex-col justify-end p-5 cursor-pointer bg-[#020d18]"
                >
                  <div className="absolute inset-0 z-0">
                    <Image
                      src={cat.bgImage}
                      alt={cat.name}
                      fill
                      className="object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90" />
                  </div>

                  <div className="absolute inset-x-0 top-4 h-[220px] flex items-center justify-center z-10 p-2">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-contain p-2 filter drop-shadow-[0_15px_30px_rgba(5,130,255,0.35)]"
                      sizes="280px"
                    />
                  </div>

                  <div className="relative z-20 flex items-end justify-between text-white pt-4">
                    <div>
                      <h3 className="text-xl font-normal capitalize">{cat.name}</h3>
                      <p className="text-sm text-slate-300 font-light mt-0.5">{cat.count}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-normal text-cyan-400">
                      <span>View All</span>
                      <div className="w-5 h-5 relative">
                        <Image
                          src="/assets/figma/imgFrame6.svg"
                          alt="Arrow"
                          width={20}
                          height={20}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom subtle prompt */}
          <div className="flex justify-center pt-3">
            <p className="text-xs sm:text-sm text-slate-400 tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0582ff]" />
              Scroll gently to fan out categories from the deck
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
