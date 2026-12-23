'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useMotionValueEvent } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Digit, useCountdown } from '@/components/motion/Countdown';
import { clamp, ease, lerp, seg, wobble } from '@/lib/film/math';
import { usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import './discount.css';

const TITLE = ['Mega', 'Sale'];
const RIBBON = ['Up to 50% OFF', 'Mega Sale', 'Limited Time'];
/** The paper sticks out this far on both sides of the screen, in screen widths. */
const BLEED = 0.2;
/** Scroll progress at which the paper is cut through and the halves let go. */
const CUT = 0.4;
/** Points along the cut edge. */
const POINTS = Array.from({ length: 23 }, (_, i) => -BLEED + (i / 22) * (1 + 2 * BLEED));

const EXTRAS = [
  { src: '/assets/figma/imgImage81.png', at: 'left-[4%] lg:left-[12%] top-[22%] lg:top-[37%] w-[19vw] lg:w-[9.5vw]', from: [34, 12], turn: -22 },
  { src: '/assets/figma/imgImage82.png', at: 'right-[2%] lg:right-[10%] top-[51%] lg:top-[56%] w-[22vw] lg:w-[11vw]', from: [-34, -8], turn: 16 },
  { src: '/assets/film/smartwatch.webp', at: 'right-[14%] top-[33%] w-[11vw] hidden lg:block', from: [-26, 14], turn: 20 },
];

function Coupon() {
  return (
    <div className="cut-sheet">
      <p className="cut-note top-[max(104px,14svh)]">Limited Time</p>
      <p className="cut-words">
        <span>Discount</span>
        <span>Discount</span>
        <b>Discount</b>
        <span>Discount</span>
        <span>Discount</span>
      </p>
      <p className="cut-note bottom-[7svh]">Up to 50% OFF Selected Tech</p>
      <div className="cut-dash" />
    </div>
  );
}

function Goods() {
  return (
    <div className="cut-goods">
      <Image src="/assets/figma/imgImage79.png" alt="" fill priority sizes="(max-width: 1023px) 94vw, 50vw" className="object-contain" />
    </div>
  );
}

function Timer() {
  const { hours, minutes, seconds } = useCountdown();
  return (
    <div className="cut-time" role="timer" aria-label="Time left in the sale">
      {([['Hour', hours], ['Mins', minutes], ['Secs', seconds]] as const).map(([label, value]) => (
        <div key={label}>
          <strong>
            {[...String(value).padStart(2, '0')].map((digit, i) => (
              <Digit key={i} value={digit} />
            ))}
          </strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

/** Scissors cut the coupon in two while scrolling. The halves fall apart and the Mega Sale is behind them. */
export function CutSale() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const progress = useStageProgress(section);

  const draw = useCallback((p: number) => {
    const el = stage.current;
    if (!el) return;
    const find = (name: string) => el.querySelector<HTMLElement>(name)!;
    const [w, h] = [el.clientWidth, el.clientHeight];
    const line = find('.cut-dash').offsetTop + 1.5;

    // Where the blades meet, and how far the paper behind them has curled away from the cut
    const at = lerp(-0.02, 1.5, seg(p, 0.03, CUT, ease.linear)) * w;
    const reach = Math.max(w * 0.55, 420);
    const gap = POINTS.map((x) => h * 0.085 * ease.soft(clamp((at - x * w) / reach)));
    const apart = seg(p, CUT, 0.56, ease.in);
    const cutting = p < CUT;
    const px = (list: number[][]) => list.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ');

    const hole = find('.cut-window');
    hole.style.visibility = cutting && gap[0] > 0 ? 'visible' : 'hidden';
    if (cutting) {
      const middle = hole.offsetHeight / 2;
      el.style.setProperty('--line-y', `${line}px`);
      el.style.setProperty('--stage-h', `${h}px`);
      const open = POINTS.map((x, i) => [x * w, gap[i] && gap[i] + 1]);
      hole.style.clipPath = `polygon(${px(open.map(([x, g]) => [x, middle - g]))}, ${px(open.map(([x, g]) => [x, middle + g]).reverse())})`;
    }

    ([['top', -1], ['low', 1]] as const).forEach(([name, side]) => {
      const half = find(`.cut-half-${name}`);
      half.style.visibility = apart < 1 ? 'visible' : 'hidden';
      half.style.transform = `translateY(${side * apart * 78}%) rotate(${side * apart * 9}deg)`;
      const edge = POINTS.map((x, i) => [x * w, line + side * gap[i]]);
      const fold = POINTS.map((x, i) => [x * w, line + side * gap[i] * 1.75]).reverse();
      const outer = side < 0 ? -h : 2 * h;
      half.querySelector<HTMLElement>('.cut-sheet')!.style.clipPath = cutting
        ? ''
        : `polygon(0px ${outer}px, ${px(edge.map(([x, y]) => [x + BLEED * w, y]))}, ${(1 + 2 * BLEED) * w}px ${outer}px)`;
      half.querySelector('path')!.setAttribute('d', `M${[...edge, ...fold].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`);
    });

    const open = 4 + 19 * Math.abs(Math.cos(at / Math.max(70, w * 0.055)));
    const scissors = find('.cut-scissors');
    scissors.style.transform = `translateX(${at}px)`;
    scissors.style.visibility = at < w * 1.3 ? 'visible' : 'hidden';
    scissors.querySelectorAll(':scope > g').forEach((blade, i) => blade.setAttribute('transform', `rotate(${i ? open : -open} 200 105)`));

    find('.cut-sale').style.visibility = p > 0.42 ? 'visible' : 'hidden';
    el.querySelectorAll<HTMLElement>('.cut-title i').forEach((letter, i) => {
      const k = seg(p, 0.48 + i * 0.012, 0.6 + i * 0.012, ease.out);
      letter.style.transform = `translateY(${(1 - k) * 150}%) rotate(${(1 - k) * 12}deg)`;
    });
    const foot = seg(p, 0.64, 0.76, ease.out);
    find('.cut-foot').style.transform = `translateY(${(1 - foot) * 70}px)`;
    find('.cut-foot').style.opacity = String(foot);

    el.querySelectorAll<HTMLElement>('.cut-ribbon').forEach((ribbon, i) => {
      const side = i ? 1 : -1;
      const k = seg(p, 0.46 + i * 0.05, 0.64 + i * 0.05, ease.out);
      ribbon.style.transform = `translateX(${(1 - k) * side * 125}vw) rotate(${side * -6}deg)`;
      (ribbon.firstElementChild as HTMLElement).style.transform = `translateX(${-18 + side * (p - 0.5) * 34}vw)`;
    });

    const pop = seg(p, 0.42, 0.62, ease.out);
    const settle = (p - 0.62) * 5;
    const goods =
      `translateY(${(1 - p) * 6}svh) scale(${lerp(0.45, 1, pop) + 0.03 * wobble(settle, 6, 12)}) rotate(${lerp(-14, 0, pop) + (1 - p) * 3}deg)`;
    el.querySelectorAll<HTMLElement>('.cut-goods').forEach((node) => (node.style.transform = goods));
    el.querySelectorAll<HTMLElement>('.cut-extra').forEach((node, i) => {
      const { from, turn } = EXTRAS[i];
      const k = seg(p, 0.48 + i * 0.03, 0.68 + i * 0.03, ease.out);
      node.style.transform =
        `translate(${from[0] * (1 - k)}vw, ${from[1] * (1 - k) + (1 - p) * (14 + i * 8)}svh) rotate(${turn - (1 - k) * 160}deg) scale(${k})`;
    });
  }, []);

  useMotionValueEvent(progress, 'change', draw);
  useEffect(() => {
    const redraw = () => draw(progress.get());
    redraw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, [draw, progress, reduced]);

  return (
    <section ref={section} className="cut" aria-labelledby="discount-title">
      <h1 id="discount-title" className="sr-only">
        Discount
      </h1>
      <div ref={stage} className="cut-stage">
        <h2 className="cut-title">
          <span className="sr-only">Mega Sale</span>
          {TITLE.map((word) => (
            <span key={word} aria-hidden="true">
              {[...word].map((letter, i) => (
                <i key={i}>{letter}</i>
              ))}
            </span>
          ))}
        </h2>
        <div aria-hidden="true">
          {['a', 'b'].map((name) => (
            <div key={name} className={`cut-ribbon cut-ribbon-${name}`}>
              <span>
                {Array.from({ length: 12 }, (_, i) => (
                  <React.Fragment key={i}>
                    {RIBBON[i % RIBBON.length]}
                    <b />
                  </React.Fragment>
                ))}
              </span>
            </div>
          ))}
          <Goods />
          {EXTRAS.map(({ src, at }) => (
            <div key={src} className={`cut-extra ${at}`}>
              <Image src={src} alt="" width={400} height={400} sizes="(max-width: 1023px) 22vw, 11vw" className="w-full h-auto" />
            </div>
          ))}
        </div>

        <div className="cut-sale">
          <div className="cut-foot">
            <div>
              <p className="text-[clamp(24px,2.5vw,40px)] font-semibold tracking-[-0.04em] leading-tight">Up to 50% OFF Selected Tech</p>
              <p className="mt-2 mx-auto lg:mx-0 max-w-[40ch] text-[17px] lg:text-lg font-medium leading-snug text-balance">
                Shop laptops, audio accessories and everyday gadgets at unbeatable prices
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Timer />
              <Link href="/shop" className="cut-button">
                Shop Sale
                <ArrowRight size={22} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div aria-hidden="true">
          {['top', 'low'].map((name) => (
            <div key={name} className={`cut-half cut-half-${name}`}>
              <Coupon />
              <svg className="cut-curl">
                <path />
              </svg>
            </div>
          ))}
          <div className="cut-window">
            <div>
              <Goods />
            </div>
          </div>
          {/* The blades meet at (200, 105); the picture is 300 wide */}
          <svg className="cut-scissors" viewBox="0 0 300 210">
            {[1, -1].map((side) => (
              <g key={side}>
                <g transform={`translate(0 105) scale(1 ${side}) translate(0 -105)`}>
                  <path d="M168 97L300 103Q306 107 298 109L178 118Z" fill={side > 0 ? '#e9eef5' : '#c3cddb'} />
                  <path d="M184 100L172 119L104 143L98 128Z" fill="#0258b8" />
                  <ellipse cx="66" cy="150" rx="46" ry="33" transform="rotate(-17 66 150)" fill="none" stroke="#0258b8" strokeWidth="19" />
                </g>
              </g>
            ))}
            <circle cx="188" cy="107" r="7" fill="#04214a" />
          </svg>
        </div>
      </div>
    </section>
  );
}
