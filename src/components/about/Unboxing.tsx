'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useMotionValueEvent } from 'framer-motion';
import { TextReveal } from '@/components/motion/TextReveal';
import { vars } from '@/components/home/palette';
import { clamp, ease, lerp, seg } from '@/lib/film/math';
import { useMediaQuery, usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import './about.css';

const TEXT =
  'We started with a simple mission: to make high-quality technology accessible to everyone. From everyday essentials to the latest innovations, we bring together reliable products and a seamless shopping experience. Our goal is to help every customer find the right technology with confidence.';

interface Item {
  src: string;
  /** Resting place around the text: % of the screen from the centre, on wide and on narrow screens. */
  wide: [number, number];
  tall: [number, number];
  /** Size in vw, wide and narrow. */
  size: [number, number];
  turn: number;
  /** Fills up pictures that carry a lot of empty space. */
  zoom?: number;
}

const FIGMA = '/assets/figma/';
const ITEMS: Item[] = [
  { src: `${FIGMA}imgImage66.png`, wide: [-36, -21], tall: [-30, -27], size: [17, 36], turn: -12 },
  { src: `${FIGMA}imgImage55.png`, wide: [36, 23], tall: [32, 29], size: [19, 40], turn: 12 },
  { src: `${FIGMA}imgMagnificSleekBlackHeadphones88051.png`, wide: [-37, 25], tall: [-31, 30], size: [19, 38], turn: -14, zoom: 1.65 },
  { src: `${FIGMA}imgImage56.png`, wide: [36, -25], tall: [29, -26], size: [20, 40], turn: 9, zoom: 1.5 },
  { src: '/assets/film/watch.webp', wide: [-14, 36], tall: [2, 37], size: [15, 30], turn: 20 },
  { src: `${FIGMA}imgImage59.png`, wide: [14, 36], tall: [-2, -35], size: [14, 27], turn: -8, zoom: 1.1 },
];

function Box({ side }: { side: 'back' | 'front' }) {
  const faces = side === 'back' ? ['back', 'left'] : ['right', 'front'];
  return (
    <div className="unbox-layer">
      <div className="unbox-drop absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
        <div className="unbox-box">
          {faces.map((face) => (
            <div key={face} className={`unbox-face unbox-${face}`}>
              {face === 'front' && (
                <>
                  <span className="unbox-tape top-0 h-[34%]" />
                  <span className="absolute inset-x-[18%] bottom-[8%] h-[46%]">
                    <Image src="/assets/rafzo-logo.webp" alt="" fill sizes="300px" priority className="object-contain" />
                  </span>
                </>
              )}
              {face === 'back' && <span className="unbox-floor" />}
              <div className="unbox-flap">{(face === 'front' || face === 'back') && <span className="unbox-tape inset-y-0" />}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The same content without the show, for people who asked for less motion. */
function StillIntro() {
  return (
    <section className="unbox px-5 py-20 text-center">
      <h1 className="about-title text-[min(15vw,112px)] text-balance !text-white">About Rafzo Techmart</h1>
      <div className="mt-12 flex flex-wrap justify-center gap-6 sm:gap-10" aria-hidden="true">
        {ITEMS.map(({ src, zoom = 1 }) => (
          <div key={src} className="relative w-[24vw] h-[24vw] sm:w-[130px] sm:h-[130px]">
            <Image src={src} alt="" fill sizes="200px" className="object-contain" style={{ transform: `scale(${zoom * 0.95})` }} />
          </div>
        ))}
      </div>
      <p className="mx-auto mt-12 max-w-[34ch] text-[clamp(20px,2.3vw,32px)] leading-snug font-medium !text-white">{TEXT}</p>
    </section>
  );
}

export function Unboxing() {
  return usePrefersReducedMotion() ? <StillIntro /> : <UnboxingStage />;
}

/** A Rafzo box opens while scrolling. The products fly out and settle around the story of the shop. */
function UnboxingStage() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const narrow = useMediaQuery('(max-width: 767px)');
  const progress = useStageProgress(section);

  const draw = useCallback(
    (p: number) => {
      const el = stage.current;
      if (!el) return;
      const [vw, vh] = [el.clientWidth / 100, el.clientHeight / 100];

      el.style.setProperty('--lid', String(seg(p, 0.03, 0.17, ease.inOut)));
      el.style.setProperty('--sides', String(seg(p, 0.09, 0.23, ease.inOut)));
      el.style.setProperty('--turn', `${lerp(-30, -52, clamp(p / 0.6))}deg`);
      el.style.setProperty('--tilt', `${lerp(-20, -30, seg(p, 0, 0.25))}deg`);
      el.style.setProperty('--sink', `${75 * vh * seg(p, 0.38, 0.6, ease.in)}px`);

      const title = el.querySelector<HTMLElement>('.unbox-title')!;
      const gone = seg(p, 0.2, 0.36, ease.in);
      title.style.transform = `translateY(${-45 * vh * gone}px)`;

      const glow = el.querySelector<HTMLElement>('.unbox-glow')!;
      glow.style.opacity = String(seg(p, 0.08, 0.2) * (1 - seg(p, 0.42, 0.62)));

      el.querySelectorAll<HTMLElement>('.unbox-item').forEach((node, i) => {
        const { wide, tall, turn } = ITEMS[i];
        const [x, y] = narrow ? tall : wide;
        const t = clamp((p - 0.16 - i * 0.032) / 0.34);
        // Straight up out of the box first, sideways after that
        const across = ease.soft(clamp((t - 0.1) / 0.8));
        const up = ease.out(clamp(t / 0.55));
        const settle = ease.soft(clamp((t - 0.4) / 0.6));
        const peak = lerp(24, -26 - (i % 3) * 5, up);
        const drift = (1 - p) * (i % 2 ? 8 : 14);
        // Painted from the start, hidden behind the closed box, so nothing has to load mid-scroll
        node.style.opacity = '1';
        node.style.transform = `translate3d(${x * vw * across}px, ${(lerp(peak, y, settle) + drift * settle) * vh}px, 0) rotate(${lerp(turn * -5, turn, ease.out(t))}deg) scale(${lerp(0.22, 1, ease.out(t))})`;
      });

      const words = el.querySelectorAll<HTMLElement>('.unbox-word');
      words.forEach((word, i) => {
        const w = seg(p, 0.5 + (i / words.length) * 0.24, 0.56 + (i / words.length) * 0.24);
        word.style.opacity = String(w);
        word.style.transform = `translateY(${(1 - w) * 0.5}em)`;
      });
    },
    [narrow]
  );

  useMotionValueEvent(progress, 'change', draw);
  useEffect(() => {
    const redraw = () => draw(progress.get());
    redraw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, [draw, progress]);

  return (
    <section ref={section} className="unbox" aria-labelledby="about-title">
      <div ref={stage} className="unbox-stage">
        <div className="unbox-glow" />
        <div id="about-title" className="unbox-title">
          <TextReveal as="h1" text="About Rafzo Techmart" className="about-title text-balance !text-white" />
        </div>
        <Box side="back" />
        <div className="absolute inset-0" aria-hidden="true">
          {ITEMS.map(({ src, size, zoom = 1 }) => (
            <div key={src} className="unbox-item" style={vars({ '--size': `min(${narrow ? size[1] : size[0]}vw, ${narrow ? 25 : 36}svh)` })}>
              <div className="relative w-full h-full" style={{ transform: `scale(${zoom})` }}>
                <Image src={src} alt="" fill sizes="(max-width: 767px) 60vw, 30vw" priority className="object-contain" />
              </div>
            </div>
          ))}
        </div>
        <Box side="front" />
        <p className="unbox-text">
          {TEXT.split(' ').map((word, i) => (
            <React.Fragment key={i}>
              <span className="unbox-word inline-block !text-white" style={{ opacity: 0 }}>
                {word}
              </span>{' '}
            </React.Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
