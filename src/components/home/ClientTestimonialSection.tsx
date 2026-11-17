'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  motion,
  AnimatePresence,
  useScroll,
} from 'framer-motion';
import {
  Plus,
  Minus,
  Sparkles,
  Grid,
  Layers3,
  CheckCircle2,
} from 'lucide-react';

export interface TestimonialItem {
  step: string;
  tag: string;
  name: string;
  role: string;
  date: string;
  product: string;
  quote: string;
  bullets: string[];
  image: string;
}

export const CLIENT_TESTIMONIALS: TestimonialItem[] = [
  {
    step: '01',
    tag: 'VERIFIED BUYER',
    name: 'Olivia M.',
    role: 'Product Designer',
    date: '2 months ago',
    product: 'SonicWave Max Hi-Res Headphone',
    quote:
      'The frame looks even better in person. Lightweight, premium, and incredibly comfortable. From the very first glance, we felt a perfect balance of beauty and function throughout the space. Every element feels carefully selected, combining refined design with everyday comfort.',
    bullets: [
      'Verified 5-Star Purchase',
      'Lossless Spatial Audio',
      'All-Day Foam Comfort',
    ],
    image: '/assets/figma/imgRectangle875.png',
  },
  {
    step: '02',
    tag: 'STUDIO PRODUCER',
    name: 'Marcus Chen',
    role: 'Sound Engineer',
    date: '3 weeks ago',
    product: 'Rafzo Acoustics Studio Drivers',
    quote:
      'Acoustic separation on the Rafzo headphones is beyond anything I have tested in this price tier. Zero latency with gaming setups, clinical midrange reproduction, and the battery holds up effortlessly for days of active mixing.',
    bullets: [
      'Zero-Latency Low Lag',
      'Clinical Midrange Detail',
      'Extended 60h Battery',
    ],
    image: '/assets/figma/imgRectangle864.png',
  },
  {
    step: '03',
    tag: 'CREATIVE DIRECTOR',
    name: 'Sophia Vance',
    role: 'Visual Effects Lead',
    date: '1 month ago',
    product: 'AreoBook Ultra 15G Laptop',
    quote:
      'The AreoBook Ultra display calibration is stunning for video editing and color grading. The unibody aluminum chassis stays completely cool and silent under heavy rendering and compiling workflows.',
    bullets: [
      '120Hz Liquid Retina Display',
      'Aerospace Aluminum Unibody',
      'Silent Thermals Under Load',
    ],
    image: '/assets/figma/imgRectangle896.png',
  },
  {
    step: '04',
    tag: 'TECH ENTHUSIAST',
    name: 'Liam K.',
    role: 'Software Architect',
    date: '4 days ago',
    product: 'AeroPhone 16 Pro Flagship',
    quote:
      'Seamless checkout and my package arrived within 24 hours. The encrypted tamper-evident security seal and doorstep open-box inspection gave complete peace of mind before signing.',
    bullets: [
      '24h Express Delivery',
      'Doorstep Box Inspection',
      'Anti-Tamper Seal Intact',
    ],
    image: '/assets/figma/imgRectangle889.png',
  },
  {
    step: '05',
    tag: 'FREELANCE ARCHITECT',
    name: 'Elena Rostova',
    role: 'Spatial Designer',
    date: '2 weeks ago',
    product: 'PulseBuds Pro ANC',
    quote:
      'Spatial audio imaging on PulseBuds Pro is mind-blowing. The active transparency mode sounds as natural as having nothing in my ears during long commutes, and the fit stays secure while jogging.',
    bullets: [
      'Adaptive Transparency Mode',
      '45dB+ Active Noise Canceling',
      'Ergonomic Secure Ear Fit',
    ],
    image: '/assets/figma/imgRectangle898.png',
  },
  {
    step: '06',
    tag: 'SOUND DESIGNER',
    name: 'Daniel Lee',
    role: 'Music Producer',
    date: '1 month ago',
    product: 'AeroCylinder 3D Speaker',
    quote:
      'The 7-day return policy made it completely risk-free to test out the flagship speaker. Ended up keeping it because the sub-bass and room-filling 360-degree acoustics are unmatched at this scale.',
    bullets: [
      '360° Room-Filling Audio',
      '7-Day Risk-Free Trial',
      'Deep Resonant Sub-Bass',
    ],
    image: '/assets/figma/imgRectangle899.png',
  },
];

export const ClientTestimonialSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [viewMode, setViewMode] = useState<'interactive' | 'grid'>('interactive');
  const [stage, setStage] = useState<number>(1);
  const prevStageRef = useRef<number>(1);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Track scroll progression through the section (DakshinaAi exact animation)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    if (viewMode !== 'interactive') return;

    const unsubscribe = scrollYProgress.on('change', (latest) => {
      // Hysteresis thresholds to avoid flicker
      if (latest >= 0.52) {
        setStage(3);
      } else if (latest >= 0.20 && latest < 0.44) {
        setStage(2);
      } else if (latest < 0.14) {
        setStage(1);
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress, viewMode]);

  // When scrolling into Stage 3 (last scroll): automatically open the 1st card!
  // When scrolling back up: collapse it back to closed.
  useEffect(() => {
    if (viewMode !== 'interactive') return;

    if (stage === 3 && prevStageRef.current !== 3) {
      setActiveIndex(0); // Open 1st card on the last scroll
    } else if (stage !== 3 && prevStageRef.current === 3) {
      setActiveIndex(-1); // Return to closed state when scrolling back up
    }
    prevStageRef.current = stage;
  }, [stage, viewMode]);

  // Determine visible items based on current scroll stage
  // Stage 1: Card 01 only -> Perfectly centered in justify-center flex container!
  // Stage 2: Cards 01, 02, 03 (emerge from behind 01)
  // Stage 3: Cards 01, 02, 03, 04, 05, 06 (emerge from behind 03, and card 01 opens)
  const visibleItems = useMemo(() => {
    if (viewMode === 'grid') return CLIENT_TESTIMONIALS;
    if (stage === 1) return CLIENT_TESTIMONIALS.slice(0, 1);
    if (stage === 2) return CLIENT_TESTIMONIALS.slice(0, 3);
    return CLIENT_TESTIMONIALS;
  }, [stage, viewMode]);

  // If a card was open and disappears due to upward scrolling, collapse gracefully
  useEffect(() => {
    if (activeIndex >= visibleItems.length) {
      setActiveIndex(-1);
    }
  }, [visibleItems.length, activeIndex]);

  // Smooth sliding out from behind preceding cards (Exact DakshinaAi animation props)
  const getDesktopAnimationProps = (index: number) => {
    // Card 01 is already present initially at center
    if (index === 0) {
      return {
        initial: false,
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, scale: 0.9 },
        transition: {
          type: 'spring' as const,
          stiffness: 220,
          damping: 26,
          mass: 0.8,
        },
      };
    }

    // Cards 02 & 03 emerge from behind Card 01
    if (index === 1 || index === 2) {
      const xOffset = index === 1 ? -65 : -115;
      const delay = (index - 1) * 0.08;
      return {
        initial: { opacity: 0, x: xOffset, scale: 0.92 },
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, x: xOffset, scale: 0.92 },
        transition: {
          type: 'spring' as const,
          stiffness: 150,
          damping: 20,
          mass: 0.85,
          delay,
        },
      };
    }

    // Cards 04, 05, 06 emerge from behind Card 03
    const xOffset = -55 - (index - 3) * 45;
    const delay = (index - 3) * 0.08;
    return {
      initial: { opacity: 0, x: xOffset, scale: 0.92 },
      animate: { opacity: 1, x: 0, scale: 1 },
      exit: { opacity: 0, x: xOffset, scale: 0.92 },
      transition: {
        type: 'spring' as const,
        stiffness: 150,
        damping: 20,
        mass: 0.85,
        delay,
      },
    };
  };

  // Mobile animation: emerging vertically from behind the preceding card
  const getMobileAnimationProps = (index: number) => {
    if (index === 0) {
      return {
        initial: false,
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -20 },
        transition: {
          type: 'spring' as const,
          stiffness: 240,
          damping: 26,
          mass: 0.8,
        },
      };
    }

    const yOffset = -35;
    const delay = index <= 2 ? (index - 1) * 0.07 : (index - 3) * 0.07;
    return {
      initial: { opacity: 0, y: yOffset, scale: 0.93 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: yOffset, scale: 0.93 },
      transition: {
        type: 'spring' as const,
        stiffness: 160,
        damping: 20,
        mass: 0.85,
        delay,
      },
    };
  };

  return (
    <section
      id="testimonials"
      ref={containerRef}
      className={
        viewMode === 'interactive'
          ? 'relative min-h-[155vh] w-full bg-[#020d18] border-t border-blue-950/40'
          : 'relative w-full py-16 px-4 md:px-8 bg-[#020d18] border-t border-blue-950/40'
      }
    >
      <div
        className={
          viewMode === 'interactive'
            ? 'sticky top-14 sm:top-16 w-full flex flex-col justify-start items-center pt-2 sm:pt-4 pb-6 px-4 md:px-8 z-10'
            : 'w-full'
        }
      >
        <div className="container mx-auto max-w-6xl">
          {/* ================= SECTION HEADER ================= */}
          <div className="text-center mb-5 sm:mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#0582ff]/40 bg-[#0582ff]/10 text-xs font-semibold text-[#449df6] mb-2 sm:mb-2.5 shadow-[0_0_12px_rgba(5,130,255,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-[#0582ff]" />
              <span>COMMUNITY STORIES</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-white">
              What About Client Say
            </h2>
            <p className="mt-2 text-slate-300 max-w-2xl mx-auto text-xs sm:text-sm md:text-base font-light leading-relaxed">
              Unedited reviews and genuine experiences from audio connoisseurs, creative professionals, and tech enthusiasts.
            </p>
          </div>

          {/* ================= VIEW SWITCHER: INTERACTIVE DECK VS VIEW ALL ================= */}
          <div className="flex justify-center mb-6 sm:mb-7 max-w-6xl mx-auto">
            <div className="inline-flex items-center p-1 rounded-full border border-slate-200 dark:border-blue-900/50 bg-slate-100 dark:bg-[#071324] text-xs font-medium shadow-sm dark:shadow-lg">
              <button
                onClick={() => setViewMode('interactive')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors cursor-pointer ${
                  viewMode === 'interactive'
                    ? 'bg-[#0582ff] text-white font-semibold shadow-[0_0_14px_rgba(5,130,255,0.4)]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Layers3 className="w-4 h-4" />
                <span>Interactive Deck</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#0582ff] text-white font-semibold shadow-[0_0_14px_rgba(5,130,255,0.4)]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Grid className="w-4 h-4" />
                <span>View All (6)</span>
              </button>
            </div>
          </div>

          {/* ================= VIEW 1: INTERACTIVE EXPANDING CARDS ================= */}
          {viewMode === 'interactive' && (
            <>
              {/* Desktop Framer Expanding Cards Deck with Layered Emerge Animation */}
              <div className="hidden md:flex flex-row items-stretch justify-center gap-3 lg:gap-4 min-h-[350px] lg:h-[350px] w-full max-w-6xl mx-auto">
                <AnimatePresence initial={false}>
                  {visibleItems.map((item, i) => {
                    const isActive = activeIndex === i;
                    const anim = getDesktopAnimationProps(i);

                    return (
                      <motion.div
                        key={item.step}
                        layout
                        initial={isClient ? anim.initial : false}
                        animate={anim.animate}
                        exit={anim.exit}
                        transition={anim.transition}
                        style={{
                          zIndex: isActive ? 30 : 20 - i,
                        }}
                        onClick={() => setActiveIndex(isActive ? -1 : i)}
                        title={!isActive ? `${item.name} • ${item.product}` : undefined}
                        className={`relative rounded-2xl lg:rounded-3xl border transition-colors select-none cursor-pointer overflow-hidden ${
                          isActive
                            ? 'flex-[5] min-w-[340px] border-slate-200 dark:border-[#449df6] bg-white dark:bg-[#071324] p-5 lg:p-6 flex flex-col justify-between items-start gap-3 shadow-md dark:shadow-[0_0_30px_rgba(5,130,255,0.22)]'
                            : activeIndex === -1
                            ? 'flex-1 min-w-[70px] max-w-[140px] border-slate-200 dark:border-blue-900/50 bg-slate-50 dark:bg-[#071324]/90 hover:border-[#0582ff] p-3.5 lg:p-4 flex flex-col items-center justify-between group shadow-sm'
                            : 'flex-1 min-w-[62px] lg:min-w-[76px] max-w-[105px] border-slate-200 dark:border-blue-900/40 bg-slate-50 dark:bg-[#071324]/80 hover:border-[#0582ff] p-3.5 lg:p-4 flex flex-col items-center justify-between group shadow-sm'
                        }`}
                      >
                        {/* Figma Cyber Subtle Corner Dots on Active Card */}
                        {isActive && (
                          <>
                            <div className="absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#449df6]" />
                            <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#449df6]" />
                            <div className="absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#449df6]" />
                            <div className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#449df6]" />
                          </>
                        )}

                        {isActive ? (
                          /* --- ACTIVE EXPANDED TESTIMONIAL CARD --- */
                          <>
                            {/* Top Bar: Tag Badge, Product Label & Collapse Minus Button */}
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2 }}
                              className="relative z-10 flex items-center justify-between w-full border-b border-slate-200 dark:border-blue-900/40 pb-2.5"
                            >
                              <div className="flex items-center gap-2.5 flex-wrap">
                                <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-[#0582ff]/40 bg-[#0582ff]/15 text-[#0582ff] dark:text-[#449df6] flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3 h-3 text-[#0582ff]" />
                                  <span>{item.tag}</span>
                                </span>
                                <span className="text-xs text-slate-600 dark:text-slate-300 font-light truncate max-w-[200px] lg:max-w-xs">
                                  {item.product}
                                </span>
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveIndex(-1);
                                }}
                                className="w-7 h-7 rounded-full border border-slate-300 dark:border-blue-900/60 bg-slate-100 dark:bg-blue-950/40 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#0582ff] hover:border-[#0582ff] transition-colors cursor-pointer shrink-0"
                                title="Collapse"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </motion.div>

                            {/* Middle Body: Customer Photo (Left) + Quote Details (Right) */}
                            <motion.div
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.25, delay: 0.05 }}
                              className="relative z-10 flex items-center gap-5 w-full flex-1 overflow-hidden my-2"
                            >
                              {/* Customer Portrait Frame with Figma Border */}
                              <div className="relative w-[125px] lg:w-[145px] h-[160px] lg:h-[185px] min-h-[160px] rounded-xl overflow-hidden border border-slate-200 dark:border-[#449df6]/50 bg-[#020d18] shrink-0 shadow-lg">
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  fill
                                  className="object-cover"
                                  sizes="150px"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                                <div className="absolute bottom-2 left-2 right-2 text-left pointer-events-none">
                                  <p className="text-white text-xs font-medium truncate">{item.name}</p>
                                  <p className="text-[10px] text-slate-300 dark:text-slate-400 font-light truncate">{item.role}</p>
                                </div>
                              </div>

                              {/* Right Quote Content */}
                              <div className="flex-1 flex flex-col justify-center gap-2 text-left overflow-y-auto pr-1">
                                {/* Figma Quote Icon */}
                                <div className="flex items-center gap-1">
                                  <div className="w-4 h-4 relative opacity-80 dark:invert-0 invert">
                                    <Image
                                      src="/assets/figma/imgMdiComma.svg"
                                      alt="Quote"
                                      width={16}
                                      height={16}
                                    />
                                  </div>
                                  <div className="w-4 h-4 relative -ml-1.5 opacity-80 dark:invert-0 invert">
                                    <Image
                                      src="/assets/figma/imgMdiComma.svg"
                                      alt="Quote"
                                      width={16}
                                      height={16}
                                    />
                                  </div>
                                </div>

                                <p className="text-xs sm:text-sm lg:text-base font-light text-slate-800 dark:text-slate-100 leading-relaxed font-sans italic">
                                  “{item.quote}”
                                </p>

                                {/* 5 Gold Stars & Review Date */}
                                <div className="flex items-center gap-3 pt-1.5 border-t border-blue-900/30">
                                  <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, idx) => (
                                      <div key={idx} className="w-3.5 h-3.5 relative">
                                        <Image
                                          src="/assets/figma/imgFrame8.svg"
                                          alt="Star"
                                          width={14}
                                          height={14}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                  <span className="text-xs text-slate-500 dark:text-slate-400 font-light">
                                    Reviewed {item.date}
                                  </span>
                                </div>

                                {/* Highlights Bullets */}
                                {item.bullets && item.bullets.length > 0 && (
                                  <div className="flex items-center gap-2 flex-wrap pt-0.5">
                                    {item.bullets.map((bullet, bi) => (
                                      <span
                                        key={bi}
                                        className="inline-flex items-center gap-1.5 text-[10px] text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-blue-950/40 border border-slate-200 dark:border-blue-900/40 px-2 py-0.5 rounded-full font-light"
                                      >
                                        <span className="w-1 h-1 rounded-full bg-[#0582ff]" />
                                        <span>{bullet}</span>
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          </>
                        ) : (
                          /* --- INACTIVE CARD (COMPACT VERTICAL SLAB) --- */
                          <>
                            {/* Top: Step Number & Star Rating Icon */}
                            <div className="flex flex-col items-center gap-1.5">
                              <span className="font-mono text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-[#0582ff] transition-colors">
                                {item.step}
                              </span>
                              <div className="w-4 h-4 relative">
                                <Image
                                  src="/assets/figma/imgFrame8.svg"
                                  alt="Star"
                                  width={16}
                                  height={16}
                                />
                              </div>
                            </div>

                            {/* Client Miniature Portrait */}
                            <div className="relative w-9 h-9 min-h-[36px] rounded-full overflow-hidden border border-slate-200 dark:border-blue-900/50 group-hover:border-[#0582ff] transition-colors shrink-0 my-1 shadow-sm">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                                sizes="36px"
                              />
                            </div>

                            {/* Middle: Rotated Client Name */}
                            <div className="flex-1 flex items-center justify-center my-1">
                              <span className="font-medium text-xs tracking-wider uppercase text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors whitespace-nowrap [writing-mode:vertical-rl] rotate-180">
                                {item.name}
                              </span>
                            </div>

                            {/* Bottom: Expand Plus Button */}
                            <div className="w-8 h-8 rounded-full border border-slate-300 dark:border-blue-900/60 bg-slate-100 dark:bg-blue-950/40 group-hover:border-[#0582ff] group-hover:text-[#0582ff] group-hover:bg-[#0582ff]/20 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors">
                              <Plus className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90" />
                            </div>
                          </>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Mobile Responsive Accordion (< md) */}
              <div className="flex md:hidden flex-col gap-3 w-full max-w-lg mx-auto">
                <AnimatePresence initial={false}>
                  {visibleItems.map((item, i) => {
                    const isActive = activeIndex === i;
                    const anim = getMobileAnimationProps(i);

                    return (
                      <motion.div
                        key={item.step}
                        layout
                        initial={isClient ? anim.initial : false}
                        animate={anim.animate}
                        exit={anim.exit}
                        transition={anim.transition}
                        style={{
                          zIndex: isActive ? 30 : 20 - i,
                        }}
                        className={`rounded-2xl border transition-colors overflow-hidden ${
                          isActive
                            ? 'border-slate-200 dark:border-[#449df6] bg-white dark:bg-[#071324] p-5 shadow-md dark:shadow-[0_0_20px_rgba(5,130,255,0.2)]'
                            : 'border-slate-200 dark:border-blue-900/50 bg-slate-50 dark:bg-[#071324]/90 p-4 cursor-pointer hover:border-[#0582ff]'
                        }`}
                        onClick={() => setActiveIndex(isActive ? -1 : i)}
                      >
                        {/* Header Row */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 dark:border-blue-900/50 bg-[#020d18] shrink-0">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-[#0582ff] dark:text-[#449df6]">
                                  {item.step}
                                </span>
                                <span className="font-medium text-slate-900 dark:text-white text-sm">
                                  {item.name}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-light truncate max-w-[190px]">
                                {item.product}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                              isActive
                                ? 'border-[#0582ff] bg-[#0582ff]/10 text-[#0582ff]'
                                : 'border-slate-300 dark:border-blue-900/60 bg-slate-100 dark:bg-blue-950/40 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isActive ? (
                              <Minus className="w-4 h-4" />
                            ) : (
                              <Plus className="w-4 h-4" />
                            )}
                          </div>
                        </div>

                        {/* Collapsible Details */}
                        <AnimatePresence>
                          {isActive && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22 }}
                              className="pt-4 border-t border-slate-200 dark:border-blue-900/40 mt-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-[#0582ff]/40 bg-[#0582ff]/15 text-[#0582ff] dark:text-[#449df6]">
                                  {item.tag}
                                </span>
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, idx) => (
                                    <div key={idx} className="w-3 h-3 relative">
                                      <Image
                                        src="/assets/figma/imgFrame8.svg"
                                        alt="Star"
                                        width={12}
                                        height={12}
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-light leading-relaxed italic">
                                “{item.quote}”
                              </p>

                              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-light">
                                Reviewed {item.date} • {item.role}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </>
          )}

          {/* ================= VIEW 2: VIEW ALL (GRID VIEW) ================= */}
          {viewMode === 'grid' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto"
            >
              {CLIENT_TESTIMONIALS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 dark:border-blue-900/50 bg-white dark:bg-[#071324] p-5 lg:p-6 flex flex-col justify-between hover:border-[#0582ff] dark:hover:border-[#449df6]/60 transition-colors group shadow-sm hover:shadow-md dark:hover:shadow-[0_0_20px_rgba(5,130,255,0.15)] relative overflow-hidden"
                >
                  {/* Figma subtle corner dots */}
                  <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#0582ff]/40 dark:bg-[#449df6]/60" />
                  <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#0582ff]/40 dark:bg-[#449df6]/60" />
                  <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-[#0582ff]/40 dark:bg-[#449df6]/60" />
                  <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#0582ff]/40 dark:bg-[#449df6]/60" />

                  <div>
                    {/* Header Row: Avatar + Name + Step */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 dark:border-blue-900/50 shrink-0">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-slate-900 dark:text-white">{item.name}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-light">{item.role}</p>
                        </div>
                      </div>

                      <span className="font-mono text-xs font-bold text-[#0582ff] dark:text-[#449df6]">
                        {item.step}
                      </span>
                    </div>

                    {/* Stars + Quote */}
                    <div className="flex items-center gap-1 mb-2.5">
                      {[...Array(5)].map((_, idx) => (
                        <div key={idx} className="w-3.5 h-3.5 relative">
                          <Image
                            src="/assets/figma/imgFrame8.svg"
                            alt="Star"
                            width={14}
                            height={14}
                          />
                        </div>
                      ))}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-light leading-relaxed mb-4 italic">
                      “{item.quote}”
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-blue-900/40 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="truncate max-w-[180px]">{item.product}</span>
                    <span>{item.date}</span>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
