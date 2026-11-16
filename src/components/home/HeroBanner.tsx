'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Sparkles,
  ArrowRight,
  Play,
  CheckCircle2,
} from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';

export const HeroBanner: React.FC = () => {
  const { addToCart, setQuickViewProduct } = useCart();
  const flagship = SAMPLE_PRODUCTS[0]; // Rafzo CyberPulse Ultra ANC

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#070b14] via-[#091224] to-[#0d172e] text-white pt-10 pb-16 lg:py-20 border-b border-blue-900/40">
      {/* Background glowing orbs and futuristic grid */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#38bdf8 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headline & Value Prop */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            {/* Top pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-sm shadow-cyan-500/20 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>THE NEXT-GEN ELECTRONICS STORE</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            </div>

            {/* Main Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
              Elevate Your Tech. <br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Pure Sound & Power.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-slate-300 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Explore the curated destination for cutting-edge audio, workstations, smartphones, and gaming gear.
              Engineered with precision for creators and tech enthusiasts.
            </p>

            {/* Feature Bullets */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> 100% Genuine Certified
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Free Next-Day Delivery
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> 0% EMI Available
              </span>
            </div>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                href="#featured"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-600/30 hover:shadow-cyan-500/40 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={() => setQuickViewProduct(flagship)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/50 text-slate-200 hover:text-white font-semibold text-sm border border-blue-800/60 transition-all backdrop-blur-md"
              >
                <Play className="w-4 h-4 text-cyan-400 fill-cyan-400/20" />
                <span>Quick View Flagship</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Hero Visual Product Display */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            {/* Ambient circular halo ring matching Figma */}
            <div className="absolute inset-0 m-auto w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-cyan-500/30 animate-pulse pointer-events-none" />
            <div className="absolute inset-0 m-auto w-96 h-96 rounded-full border border-blue-600/20 pointer-events-none" />

            {/* Card wrapper with glassmorphism */}
            <div className="relative rounded-3xl bg-gradient-to-b from-[#131d36]/90 to-[#0e172c]/95 border border-blue-800/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-blue-950/80">
              {/* Product Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm">
                  {flagship.badge}
                </span>
                <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1">
                  ⭐ 4.9 (380+ Reviews)
                </span>
              </div>

              {/* Product Image Showcase */}
              <div className="relative h-64 sm:h-72 w-full flex items-center justify-center group overflow-hidden rounded-2xl bg-[#090e1c]/80 border border-blue-900/30 p-4">
                <Image
                  src={flagship.thumbnail}
                  alt={flagship.name}
                  fill
                  className="object-contain p-4 group-hover:scale-105 transition-transform duration-500 filter drop-shadow-[0_15px_25px_rgba(0,102,255,0.35)]"
                  sizes="(max-width: 768px) 100vw, 400px"
                  priority
                />

                {/* Floating tech badge */}
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-cyan-500/30 text-[11px] text-cyan-300 font-mono">
                  ANC 48dB • 60H BATTERY
                </div>
              </div>

              {/* Title and Pricing */}
              <div className="mt-5 space-y-2">
                <h3 className="text-lg sm:text-xl font-bold text-white line-clamp-1">
                  {flagship.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {flagship.tagline}
                </p>

                <div className="flex items-baseline justify-between pt-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white">
                      ${flagship.price}
                    </span>
                    <span className="text-sm text-slate-500 line-through">
                      ${flagship.originalPrice}
                    </span>
                    <span className="text-xs font-bold text-emerald-400">
                      Save ${(flagship.originalPrice - flagship.price).toFixed(0)}
                    </span>
                  </div>

                  <button
                    onClick={() => addToCart(flagship)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-cyan-500/30 transition-all active:scale-95"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Trust Highlights */}
        <div className="mt-14 pt-8 border-t border-blue-950/90 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d162b]/50 border border-blue-900/30">
            <div className="p-2.5 rounded-xl bg-blue-600/20 text-cyan-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white">Express Delivery</h4>
              <p className="text-[11px] text-slate-400">Next-day delivery available</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d162b]/50 border border-blue-900/30">
            <div className="p-2.5 rounded-xl bg-cyan-600/20 text-cyan-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white">2-Year Warranty</h4>
              <p className="text-[11px] text-slate-400">Official brand coverage</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d162b]/50 border border-blue-900/30">
            <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-300">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white">30-Day Returns</h4>
              <p className="text-[11px] text-slate-400">Hassle-free replacement</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d162b]/50 border border-blue-900/30">
            <div className="p-2.5 rounded-xl bg-sky-600/20 text-sky-300">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white">24/7 Tech Experts</h4>
              <p className="text-[11px] text-slate-400">Instant expert advice</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
