'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useFilm } from '@/components/film/useFilm';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';
import { Magnetic } from '@/components/motion/Pointer';
import '@/components/film/film.css';

const SPEAKER = '/assets/figma/imgMagnificSleekSpeakerOnMinimalistSurface775651.png';

const loadFilm = () => import('@/lib/film/speakerFilm').then((m) => m.mountSpeakerFilm);

/** The three words the speaker travels over, with the facts under each. */
const WORDS = [
  {
    word: 'DEEP',
    facts: [
      ['Long-throw cone', 'moves more air'],
      ['Soft surround', 'clean, tight bass'],
      ['Steel frame', 'zero rattle'],
    ],
  },
  {
    word: 'BUILT',
    facts: [
      ['Six layers', 'one solid core'],
      ['Woven sleeve', 'lets sound through'],
      ['Touch top', 'tap to play'],
    ],
  },
  {
    word: 'BOOM',
    facts: [
      ['360\u00b0 sound', 'fills the room'],
      ['Deep bass', 'you can feel'],
      ['One speaker', 'every corner'],
    ],
  },
];

const LAYERS = [
  { part: 'base', name: 'Light base', note: 'status glow' },
  { part: 'cells', name: 'Power cells', note: 'all-day core' },
  { part: 'woofer', name: 'Woofer', note: 'deep bass' },
  { part: 'lens', name: 'Acoustic lens', note: '360\u00b0 spread' },
  { part: 'sleeve', name: 'Woven sleeve', note: 'sound passes through' },
  { part: 'cap', name: 'Touch top', note: 'tap to play' },
];

const scrollToFeatured = (e?: React.MouseEvent) => {
  e?.preventDefault();
  smoothScrollTo('#featured');
};

/** Headline line that rises out of a mask on load (CSS, so it runs before hydration). */
const RiseLine = ({ children, delay }: { children: string; delay: number }) => (
  <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
    <span className="hero-rise block" style={{ animationDelay: `${delay}s` }}>
      {children}
    </span>
  </span>
);

const Letters = ({ word }: { word: string }) => (
  <span data-film="layer" className="film-word-layer">
    {[...word].map((letter, i) => (
      <b key={i}>{letter}</b>
    ))}
  </span>
);

/**
 * Hero and the speaker film that grows out of it. Elements marked
 * `data-film` are moved by src/lib/film/speakerFilm.ts as the page scrolls.
 */
export const HeroSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const ready = useFilm(ref, loadFilm);

  return (
    <section ref={ref} data-film-ready={ready} className="film speaker-film hero-section hero-stage w-full">
      <div data-film="stage" className="film-stage hero-section-bg bg-[#020d18]">
        <div data-film="backdrop" className="absolute inset-0 pointer-events-none">
          {/* 1. Dark Mode Cyber Blue Pillars Backdrop (Figma node 42:733) */}
          <div className="absolute inset-0 hidden dark:block">
            <Image
              src="/assets/figma/imgImage68.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Figma Rectangle 903: Gradient overlay blending seamlessly with page background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(2,13,24,0.5)] via-[80.85%] to-[#020d18] to-[97.19%]" />
          </div>

          {/* 2. Light Mode Big Rafzo Watermark (Figma node 5:747 & 5:750) */}
          <div className="absolute inset-0 dark:hidden flex items-center justify-center overflow-hidden">
            <svg
              className="w-[90vw] max-w-[1220px] h-auto -translate-y-16 sm:-translate-y-20 lg:-translate-y-28"
              viewBox="0 0 1220 458"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g style={{ mixBlendMode: 'hard-light' }}>
                <path
                  d="M1.14441e-05 6.35999H103.668C139.708 6.35999 165.996 14.84 182.532 31.8C199.068 48.336 207.336 73.988 207.336 108.756V136.104C207.336 182.32 192.072 211.576 161.544 223.872V225.144C178.504 230.232 190.376 240.62 197.16 256.308C204.368 271.996 207.972 292.984 207.972 319.272V397.5C207.972 410.22 208.396 420.608 209.244 428.664C210.092 436.296 212.212 443.928 215.604 451.56H144.372C141.828 444.352 140.132 437.568 139.284 431.208C138.436 424.848 138.012 413.4 138.012 396.864V315.456C138.012 295.104 134.62 280.9 127.836 272.844C121.476 264.788 110.24 260.76 94.128 260.76H69.96V451.56H1.14441e-05V6.35999ZM95.4 197.16C109.392 197.16 119.78 193.556 126.564 186.348C133.772 179.14 137.376 167.056 137.376 150.096V115.752C137.376 99.64 134.408 87.98 128.472 80.772C122.96 73.564 114.056 69.96 101.76 69.96H69.96V197.16H95.4ZM323.292 6.35999H418.056L490.56 451.56H420.6L407.88 363.156V364.428H328.38L315.66 451.56H250.788L323.292 6.35999ZM399.612 304.008L368.448 83.952H367.176L336.648 304.008H399.612ZM537.221 6.35999H722.297V69.96H607.181V193.98H697.493V257.58H607.181V451.56H537.221V6.35999ZM754.574 389.232L884.318 69.96H760.934V6.35999H959.366V68.688L829.622 387.96H959.366V451.56H754.574V389.232ZM1112.84 457.92C1078.49 457.92 1052.2 448.168 1033.97 428.664C1015.74 409.16 1006.62 381.6 1006.62 345.984V111.936C1006.62 76.32 1015.74 48.76 1033.97 29.256C1052.2 9.75199 1078.49 -6.67572e-06 1112.84 -6.67572e-06C1147.18 -6.67572e-06 1173.47 9.75199 1191.7 29.256C1209.93 48.76 1219.05 76.32 1219.05 111.936V345.984C1219.05 381.6 1209.93 409.16 1191.7 428.664C1173.47 448.168 1147.18 457.92 1112.84 457.92ZM1112.84 394.32C1137 394.32 1149.09 379.692 1149.09 350.436V107.484C1149.09 78.228 1137 63.6 1112.84 63.6C1088.67 63.6 1076.58 78.228 1076.58 107.484V350.436C1076.58 379.692 1088.67 394.32 1112.84 394.32Z"
                  fill="white"
                  fillOpacity="0.25"
                />
              </g>
            </svg>
          </div>
        </div>

        <div
          data-film="glow"
          className="absolute -inset-[20%] opacity-0 pointer-events-none bg-[radial-gradient(38%_38%_at_50%_46%,rgba(5,130,255,0.5),transparent_70%)]"
        />
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} data-film="ring" className="film-ring" />
          ))}
        </div>

        {/* Words the speaker travels over */}
        <div data-film="world" className="absolute inset-0 pointer-events-none">
          {WORDS.map(({ word, facts }) => (
            <div key={word} data-film="word" aria-hidden="true" className="film-word">
              <Letters word={word} />
              <Letters word={word} />
              <div data-film="caption" className="film-caption">
                {facts.map(([title, note]) => (
                  <div key={title}>
                    <strong>{title}</strong>
                    {note}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Still speaker (Figma node 47:27: 782 x 1038), replaced by the 3D one when it is ready */}
        <div
          data-film="poster"
          className="film-poster absolute left-1/2 pointer-events-none top-[13svh] h-[93svh] aspect-[904/1200] -translate-x-1/2 lg:translate-x-0 lg:aspect-auto lg:top-0 lg:-ml-[calc(var(--u)*349)] lg:w-[calc(var(--u)*782)] lg:h-[calc(var(--u)*1038)]"
        >
          <Image
            src={SPEAKER}
            alt="Sleek Speaker"
            width={904}
            height={1200}
            priority
            className="hero-speaker w-full h-full object-contain drop-shadow-[0_32px_80px_rgba(5,130,255,0.25)]"
          />
        </div>
        <canvas data-film="canvas" aria-hidden="true" className="film-canvas" />

        {/* Names of the layers in the exploded view */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {LAYERS.map((l) => (
            <div key={l.part} data-film="label" data-part={l.part} className="film-label">
              <span>
                {l.name}
                <small>{l.note}</small>
              </span>
            </div>
          ))}
        </div>

        {/* Callout Pointer: "Powerful sound, deep bass" (Figma node 48:49) */}
        <div
          data-film="exit"
          data-fade=""
          data-range="0,0.12"
          className="hidden lg:block absolute right-[calc(50%+var(--u)*88)] top-[calc(var(--u)*473)] pointer-events-none"
        >
          <div className="hero-draw flex items-center" style={{ animationDelay: '1s' }}>
            <span className="text-white text-[16px] font-medium tracking-wide whitespace-nowrap">
              Powerful sound, deep bass
            </span>
            {/* One drawing, so the dot always sits on the end of the line */}
            <svg width="118" height="48" viewBox="0 0 118 48" fill="none" aria-hidden="true" className="ml-2.5 overflow-visible">
              <path d="M0 24 L18 42 H112" stroke="white" />
              <circle cx="112" cy="42" r="6" fill="white" fillOpacity="0.7" className="animate-ping motion-reduce:hidden [transform-box:fill-box] origin-center" />
              <circle cx="112" cy="42" r="6" fill="white" />
            </svg>
          </div>
        </div>

        <div className="absolute inset-0 max-w-[1440px] mx-auto pointer-events-none">
          {/* Headline & CTA (Figma node 47:3: x=84, y=606, w=454) */}
          <div
            data-film="exit"
            data-x="-0.5"
            data-range="0,0.42"
            className="absolute pointer-events-auto inset-x-6 top-7 text-center lg:text-left lg:top-auto lg:right-auto xl:left-[84px] lg:bottom-[calc(72px+var(--u)*28)] lg:w-[500px]"
          >
            <h1 className="text-white text-[46px] sm:text-6xl lg:text-[calc(var(--u)*76)] xl:text-[calc(var(--u)*85)] leading-[1.03] font-normal tracking-tight font-sans capitalize whitespace-nowrap">
              <RiseLine delay={0.15}>Power Your</RiseLine>
              <RiseLine delay={0.27}>Life Smarter</RiseLine>
            </h1>
            <p
              className="hero-fade mt-3.5 lg:mt-[calc(var(--u)*20)] mx-auto lg:mx-0 text-white/90 text-[15px] lg:text-[16px] leading-[1.6] max-w-[385px] font-sans"
              style={{ animationDelay: '0.55s' }}
            >
              Discover the latest electronics, smart devices, and accessories designed for the way you live.
            </p>
            <div
              className="hero-fade mt-4 lg:mt-[calc(var(--u)*28)] flex justify-center lg:justify-start"
              style={{ animationDelay: '0.68s' }}
            >
              <Magnetic>
                <Link
                  href="#featured"
                  onClick={scrollToFeatured}
                  className="h-[50px] lg:h-[55px] px-8 bg-white hover:bg-slate-100 text-black font-semibold text-[16px] rounded-full flex items-center justify-center shadow-lg transition-colors active:scale-95"
                >
                  Shop Electronics
                </Link>
              </Magnetic>
            </div>
          </div>

          {/* Right Floating "Eco Friendly Approach" Card (Figma node 48:28: x=1038, y=431, w=311) */}
          <div
            data-film="exit"
            data-x="0.4"
            data-rotate="14"
            data-range="0.02,0.4"
            className="hidden lg:block absolute right-6 xl:right-[91px] top-[calc(var(--u)*431)] pointer-events-auto"
          >
            <div
              className="hero-card w-[311px] h-[176px] bg-white rounded-[10px] p-5 shadow-2xl flex justify-between items-center cursor-pointer"
              style={{ animationDelay: '0.8s' }}
            >
              <div className="flex flex-col justify-between h-full py-1">
                <h4 className="text-[25px] font-medium text-black uppercase leading-[1.21] tracking-tight font-sans">
                  Eco Friendly <br /> Approach
                </h4>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#096abd] flex items-center justify-center shadow-md">
                    <Image src="/assets/figma/imgFrame.svg" alt="Play" width={16} height={16} />
                  </div>
                  <span className="!text-[#95999d] text-[16px] font-medium font-sans">Watch Video</span>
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
          </div>

          {/* Circular "Scroll" Button (Figma node 48:38: x=1272, y=717, w=84) */}
          <div
            data-film="exit"
            data-fade=""
            data-range="0,0.15"
            className="hidden lg:block absolute right-6 xl:right-[84px] top-[calc(var(--u)*717)] pointer-events-auto"
          >
            <div className="hero-fade" style={{ animationDelay: '1s' }}>
              <Magnetic pull={0.45}>
                <button
                  onClick={() => scrollToFeatured()}
                  className="w-[84px] h-[84px] rounded-full border border-[#fff4f4]/80 hover:border-[#3e9bf8] text-white hover:text-[#3e9bf8] flex items-center justify-center text-[16px] font-normal tracking-wide transition-colors active:scale-95 shadow-lg cursor-pointer"
                >
                  <span className="hero-nudge">Scroll</span>
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
