'use client';

import React, { useState, useEffect } from 'react';
import { Flame, Clock, Zap, ArrowRight } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';
import { ProductCard } from './ProductCard';

export const FlashDeals: React.FC = () => {
  const dealProducts = SAMPLE_PRODUCTS.filter((p) => p.isFlashDeal);

  // Live countdown state (e.g. 18 hours 42 mins 19 secs)
  const [timeLeft, setTimeLeft] = useState({
    hours: 18,
    minutes: 42,
    seconds: 35,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <section id="deals" className="py-14 bg-[#0a0f1d] border-b border-blue-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header with Countdown Timer */}
        <div className="rounded-2xl bg-gradient-to-r from-red-950/50 via-[#131d36] to-blue-950/50 border border-red-500/30 p-6 sm:p-8 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-red-950/20">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 uppercase tracking-wider">
              <Flame className="w-4 h-4 text-red-500 animate-bounce" />
              <span>Limited-Time Electronic Event</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Rafzo Flash Sale & Super Deals
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Score up to 40% discount on flagship headphones, flagship phones, and gaming gear.
            </p>
          </div>

          {/* Countdown Clock Box */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mr-1 hidden sm:flex">
              <Clock className="w-4 h-4 text-red-400 animate-pulse" />
              <span>Ends in:</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-[#090d19] border border-red-500/40 shadow-inner">
                <span className="text-lg font-black text-white font-mono">{formatNumber(timeLeft.hours)}</span>
                <span className="text-[9px] uppercase font-bold text-slate-400">Hours</span>
              </div>
              <span className="text-xl font-bold text-red-500">:</span>

              <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-[#090d19] border border-red-500/40 shadow-inner">
                <span className="text-lg font-black text-white font-mono">{formatNumber(timeLeft.minutes)}</span>
                <span className="text-[9px] uppercase font-bold text-slate-400">Mins</span>
              </div>
              <span className="text-xl font-bold text-red-500">:</span>

              <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-[#090d19] border border-red-500/40 shadow-inner">
                <span className="text-lg font-black text-rose-400 font-mono animate-pulse">{formatNumber(timeLeft.seconds)}</span>
                <span className="text-[9px] uppercase font-bold text-slate-400">Secs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Deals Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {dealProducts.map((product) => (
            <div key={product._id} className="relative">
              <ProductCard product={product} />

              {/* Stock status indicator under card */}
              <div className="mt-2 px-3 py-1.5 rounded-lg bg-[#0e162b] border border-slate-800 text-[11px] flex items-center justify-between">
                <span className="text-slate-400 font-medium">Claimed:</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full"
                      style={{ width: `${Math.min(100, (product.stock / 50) * 100)}%` }}
                    />
                  </div>
                  <span className="text-rose-400 font-mono font-bold">{product.stock} Left</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
