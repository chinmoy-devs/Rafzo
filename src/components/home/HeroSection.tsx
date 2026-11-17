'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export const HeroSection: React.FC = () => {
  const scrollToFeatured = () => {
    const elem = document.getElementById('featured');
    if (elem) elem.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-banner relative w-full bg-[#020d18] overflow-hidden lg:h-[943px]">
      {/* 1. Background Cyber Blue Pillars Backdrop (Figma node 42:733) */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <Image
          src="/assets/figma/imgImage68.png"
          alt="Cyber Background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Figma Rectangle 903: Gradient overlay blending seamlessly with page background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(2,13,24,0.5)] via-[80.85%] to-[#020d18] to-[97.19%]" />
      </div>

      {/* ============================================================ */}
      {/* DESKTOP EXACT FIGMA LAYOUT (lg:block - exactly node 42:730) */}
      {/* ============================================================ */}
      <div className="hidden lg:block relative max-w-[1440px] h-[943px] mx-auto w-full z-10 pointer-events-auto">
        {/* Flagship Sleek Speaker Visual (Figma node 47:27) */}
        {/* Width 782px, Height 1038px, top 0, placed slightly right of center (42px) */}
        <div className="absolute left-[calc(50%+42px)] -translate-x-1/2 top-0 w-[782px] h-[1038px] pointer-events-none z-10">
          <Image
            src="/assets/figma/imgMagnificSleekSpeakerOnMinimalistSurface775651.png"
            alt="Sleek Speaker"
            width={782}
            height={1038}
            priority
            className="w-full h-full object-contain filter drop-shadow-[0_20px_50px_rgba(5,130,255,0.25)]"
          />
        </div>

        {/* Callout Pointer: "Powerful sound, deep bass" (Figma node 48:49) */}
        <div className="absolute left-[311px] top-[473px] z-20 pointer-events-none flex items-center">
          <span className="text-white text-[16px] font-medium tracking-wide whitespace-nowrap">
            Powerful sound, deep bass
          </span>
          <div className="w-[112px] h-[41px] relative ml-2 -scale-y-100 rotate-180 flex items-center justify-center">
            <Image
              src="/assets/figma/imgVector1.svg"
              alt="Pointer Line"
              width={112}
              height={41}
              className="object-contain"
            />
          </div>
          <div className="w-[12px] h-[12px] relative -ml-1 flex items-center justify-center">
            <Image
              src="/assets/figma/imgEllipse6.svg"
              alt="Pointer Dot"
              width={12}
              height={12}
              className="object-contain"
            />
          </div>
        </div>

        {/* Left Headline & CTA (Figma node 47:3: x=84, y=606, w=454) */}
        <div className="absolute left-6 xl:left-[84px] top-[606px] w-[454px] z-20 flex flex-col items-start">
          <h1 className="text-white text-[76px] xl:text-[85px] leading-[1.03] font-normal tracking-tight font-sans capitalize">
            Power Your <br />
            Life Smarter
          </h1>
          <p className="mt-5 text-white/90 text-[16px] leading-[1.6] max-w-[385px] font-sans">
            Discover the latest electronics, smart devices, and accessories designed for the way you live.
          </p>
          <div className="mt-7">
            <Link
              href="#featured"
              className="cta-btn h-[55px] px-8 bg-white hover:bg-slate-100 text-black font-semibold text-[16px] rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95"
            >
              Shop Electronics
            </Link>
          </div>
        </div>

        {/* Right Floating "Eco Friendly Approach" Card (Figma node 48:28: x=1038, y=431, w=311 -> 91px from right edge) */}
        <div className="eco-card absolute right-6 xl:right-[91px] top-[431px] w-[311px] h-[176px] bg-white rounded-[10px] p-5 shadow-2xl flex justify-between items-center z-20 group cursor-pointer hover:scale-105 transition-transform duration-300">
          <div className="flex flex-col justify-between h-full py-1">
            <h4 className="text-[25px] font-medium text-black uppercase leading-[1.21] tracking-tight font-sans">
              Eco Friendly <br /> Approach
            </h4>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#096abd] flex items-center justify-center shadow-md">
                <Image
                  src="/assets/figma/imgFrame.svg"
                  alt="Play"
                  width={16}
                  height={16}
                />
              </div>
              <span className="text-[#95999d] text-[16px] font-medium font-sans">Watch Video</span>
            </div>
          </div>

          <div className="relative w-[87px] h-[76px] rounded-[11px] overflow-hidden bg-[#bda2a2] shrink-0">
            <Image
              src="/assets/figma/imgRectangle864.png"
              alt="Eco Preview"
              width={87}
              height={76}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Circular "Scroll" Button (Figma node 48:38: x=1272, y=717, w=84 -> 84px from right edge) */}
        <button
          onClick={scrollToFeatured}
          className="absolute right-6 xl:right-[84px] top-[717px] w-[84px] h-[84px] rounded-full border border-[#fff4f4]/80 hover:border-[#3e9bf8] text-white hover:text-[#3e9bf8] flex items-center justify-center text-[16px] font-normal tracking-wide transition-all hover:scale-105 active:scale-95 group shadow-lg z-20 cursor-pointer"
        >
          <span className="group-hover:translate-y-0.5 transition-transform">Scroll</span>
        </button>

        {/* Bottom Carousel Indicator Dots (Figma node 48:40) */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[895px] w-[88px] h-[32px] z-20 pointer-events-none flex items-center justify-center">
          <Image
            src="/assets/figma/imgGroup1000005791.svg"
            alt="Carousel Indicator"
            width={88}
            height={32}
          />
        </div>
      </div>

      {/* ============================================================ */}
      {/* MOBILE / TABLET RESPONSIVE LAYOUT (< lg) */}
      {/* ============================================================ */}
      <div className="lg:hidden relative z-10 px-6 py-12 flex flex-col items-center gap-8 text-center">
        {/* Responsive Headline */}
        <div className="space-y-4 max-w-lg">
          <h1 className="text-4xl sm:text-6xl text-white font-normal leading-[1.05] tracking-tight capitalize">
            Power Your <br />
            Life Smarter
          </h1>
          <p className="text-white/80 text-sm sm:text-base max-w-sm mx-auto leading-relaxed">
            Discover the latest electronics, smart devices, and accessories designed for the way you live.
          </p>
          <div className="pt-2 flex justify-center">
            <Link
              href="#featured"
              className="cta-btn h-[50px] px-8 bg-white hover:bg-slate-100 text-black font-semibold text-base rounded-full inline-flex items-center justify-center shadow-lg active:scale-95"
            >
              Shop Electronics
            </Link>
          </div>
        </div>

        {/* Responsive Speaker Visual */}
        <div className="relative w-[280px] sm:w-[380px] h-[350px] sm:h-[450px]">
          <Image
            src="/assets/figma/imgMagnificSleekSpeakerOnMinimalistSurface775651.png"
            alt="Sleek Speaker"
            fill
            priority
            className="object-contain filter drop-shadow-[0_20px_50px_rgba(5,130,255,0.3)]"
          />
        </div>

        {/* Responsive Eco Card */}
        <div className="eco-card w-full max-w-[311px] h-[160px] bg-white rounded-[10px] p-5 shadow-2xl flex justify-between items-center text-left">
          <div className="flex flex-col justify-between h-full py-1">
            <h4 className="text-[20px] font-medium text-black uppercase leading-[1.2]">
              Eco Friendly <br /> Approach
            </h4>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#096abd] flex items-center justify-center">
                <Image
                  src="/assets/figma/imgFrame.svg"
                  alt="Play"
                  width={14}
                  height={14}
                />
              </div>
              <span className="text-[#95999d] text-sm font-medium">Watch Video</span>
            </div>
          </div>

          <div className="relative w-[80px] h-[70px] rounded-[11px] overflow-hidden bg-[#bda2a2] shrink-0">
            <Image
              src="/assets/figma/imgRectangle864.png"
              alt="Eco Preview"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Responsive Dots */}
        <div className="w-[88px] h-[32px] relative">
          <Image
            src="/assets/figma/imgGroup1000005791.svg"
            alt="Carousel Indicator"
            width={88}
            height={32}
          />
        </div>
      </div>
    </section>
  );
};
