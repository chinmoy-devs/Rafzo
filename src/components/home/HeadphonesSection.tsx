'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useFilm } from '@/components/film/useFilm';
import '@/components/film/film.css';

const loadFilm = () => import('@/lib/film/headphonesFilm').then((m) => m.mountHeadphonesFilm);

const CHAPTERS = [
  { title: 'Turn the world down', text: 'Put them on and the room goes quiet. Only your music stays.', bar: 'Quiet' },
  { title: 'Soft where it touches', text: 'Deep cushions sit around the ear, with the driver right behind them.', bar: 'Soft' },
  { title: 'Folds flat, goes with you', text: 'The cups swivel on a steel arm, so they slip into any bag.', bar: 'Fold' },
];

const CALLOUTS = [
  { anchor: 'band', text: 'Padded headband' },
  { anchor: 'cushion', text: 'Soft ear cushions' },
  { anchor: 'arm', text: 'Swivel steel arm' },
];

/** 3D headphones that turn, open and fold with the scroll. */
export const HeadphonesSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const ready = useFilm(ref, loadFilm);

  return (
    <section ref={ref} data-film-ready={ready} aria-label="Headphones" className="film headphones-film hero-section">
      <div data-film="stage" className="film-stage headphones-stage">
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center pb-[26vh] lg:pb-[8vh] select-none">
          <div data-film="word" className="headphones-word">
            {[...'LISTEN'].map((letter, i) => (
              <b key={i}>{letter}</b>
            ))}
          </div>
        </div>

        <div className="film-poster absolute left-1/2 lg:left-[67%] top-[10%] lg:top-[4%] h-[56%] lg:h-[92%] aspect-[904/1200] -translate-x-1/2 pointer-events-none">
          <Image
            src="/assets/figma/imgMagnificSleekBlackHeadphones88051.png"
            alt="Black over-ear headphones"
            fill
            sizes="(min-width: 1024px) 60vw, 90vw"
            className="object-contain"
          />
        </div>
        <canvas data-film="canvas" aria-hidden="true" className="film-canvas" />

        {CALLOUTS.map((c) => (
          <div key={c.anchor} data-film="callout" data-anchor={c.anchor} aria-hidden="true" className="film-callout">
            <span>{c.text}</span>
          </div>
        ))}

        <div className="absolute left-6 right-6 xl:left-[5.8vw] lg:right-auto lg:w-[430px] bottom-[15vh] lg:bottom-[18vh]">
          {CHAPTERS.map((c, i) => (
            <div key={c.title} data-film="chapter" className="film-chapter">
              <h2 className="text-white text-[34px] lg:text-[min(7.4vh,64px)] leading-[1.05] font-normal tracking-tight">
                {c.title}
              </h2>
              <p className="mt-4 text-white/90 text-[16px] leading-[1.6]">{c.text}</p>
              {i === CHAPTERS.length - 1 && (
                <Link
                  href="/shop"
                  className="mt-6 h-[52px] px-7 bg-white hover:bg-slate-100 text-black font-semibold text-[16px] rounded-full inline-flex items-center justify-center shadow-lg transition-colors active:scale-95"
                >
                  Shop Headphones
                </Link>
              )}
            </div>
          ))}
        </div>

        <div aria-hidden="true" className="absolute left-6 right-6 xl:left-[5.8vw] lg:right-auto bottom-[5vh] lg:bottom-[8vh] flex gap-3.5 text-[14px] text-white motion-reduce:hidden">
          {CHAPTERS.map((c) => (
            <div key={c.bar} className="film-bar relative flex-1 lg:flex-none lg:w-24 pt-3">
              <i data-film="bar" />
              {c.bar}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
