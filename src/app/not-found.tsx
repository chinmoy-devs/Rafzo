'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Animated404 } from '@/components/common/Animated404';

export default function NotFound() {
  const router = useRouter();

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col justify-between transition-colors duration-200">
      <Header activeNav="home" />

      {/* Main Centered Frame matching Figma 98:1549 / Frame 2085664814 (1200 x 872) */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[84px] py-10 sm:py-14 flex items-center justify-center">
        <div className="w-full max-w-[1200px] min-h-[580px] sm:min-h-[700px] lg:min-h-[780px] bg-[#f8fafc] dark:bg-[#041221] border border-slate-200/80 dark:border-[#449df6]/30 rounded-[24px] sm:rounded-[32px] p-8 sm:p-14 lg:p-20 flex flex-col items-center justify-center text-center shadow-sm dark:shadow-2xl transition-colors">
          {/* 1. Official 3D Isometric 404 Illustration with Blue Wave Ribbon & Cool Periodic/Interactive Animations */}
          <Animated404 />

          {/* 2. Exact Typography matching Figma 98:1549 */}
          <div className="mt-8 sm:mt-10 space-y-2.5 max-w-lg">
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white">
              Oops! Page not found!
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-normal">
              The page you&apos;re looking for is playing hide and seek.
            </p>
          </div>

          {/* 3. Action Button: Pill "Go Back!" matching Figma */}
          <div className="mt-7 sm:mt-8">
            <button
              onClick={handleGoBack}
              className="keep-dark px-9 sm:px-11 py-3 sm:py-3.5 rounded-full bg-[#0582ff] hover:bg-[#046fd8] !text-white font-semibold text-sm sm:text-base shadow-[0_4px_16px_rgba(5,130,255,0.35)] hover:shadow-[0_6px_22px_rgba(5,130,255,0.45)] transition-all cursor-pointer active:scale-95"
            >
              Go Back!
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
