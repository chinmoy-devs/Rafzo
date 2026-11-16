'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ArrowLeft, Home, Search, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col justify-between transition-colors duration-200">
      <Header />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 py-16 sm:py-24 flex flex-col items-center justify-center text-center">
        {/* 404 Illustration from Figma 98:1549 */}
        <div className="relative w-full max-w-md h-[220px] sm:h-[300px] flex items-center justify-center mb-8">
          <div className="absolute inset-0 bg-[#0582ff]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Large stylized 404 display */}
          <div className="relative flex items-center justify-center gap-4 select-none">
            <span className="text-8xl sm:text-9xl font-black tracking-tighter text-[#0582ff] drop-shadow-[0_0_35px_rgba(5,130,255,0.6)]">
              4
            </span>
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-dashed border-[#449df6] flex items-center justify-center animate-spin-slow">
              <Compass className="w-12 h-12 sm:w-16 sm:h-16 text-[#0582ff]" />
            </div>
            <span className="text-8xl sm:text-9xl font-black tracking-tighter text-[#0582ff] drop-shadow-[0_0_35px_rgba(5,130,255,0.6)]">
              4
            </span>
          </div>
        </div>

        {/* Texts from Figma */}
        <div className="space-y-4 max-w-lg mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Oops! Page not found!
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed font-normal">
            The page you&apos;re looking for is playing hide and seek. It might have been moved, decommissioned, or never existed in the Rafzo matrix.
          </p>
        </div>

        {/* Action Button: Go Back! matching Figma */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/"
            className="px-8 py-3.5 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm shadow-[0_0_20px_rgba(5,130,255,0.4)] transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back!</span>
          </Link>

          <Link
            href="/shop"
            className="px-8 py-3.5 rounded-xl bg-[#041221] border border-slate-700 hover:border-[#0582ff] text-slate-200 hover:text-white font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Explore Products</span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
