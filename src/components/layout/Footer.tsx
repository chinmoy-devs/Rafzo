'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MotionValue, motion, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ease, seg } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { useSite } from '@/lib/context/CatalogContext';
import { RafzoWordmark } from '@/components/motion/RafzoWordmark';
import './footer.css';

const COLUMNS = [
  {
    title: 'Company',
    links: [
      ['Our Story', '/about'],
      ['About Us', '/about'],
      ['Mega Sale', '/discount'],
      ['Reviews', '/contact'],
      ['Careers', '/about'],
    ],
  },
  {
    title: 'Shop',
    links: [
      ['All Products', '/shop'],
      ['Smartphones', '/shop'],
      ['Headphones', '/shop'],
      ['Smartwatches', '/shop'],
      ['Discount Deals', '/discount'],
    ],
  },
  {
    title: 'Customer Support',
    links: [
      ['Contact Us', '/contact'],
      ['Order Tracking', '/track-order'],
      ['My Cart', '/cart'],
      ['Shipping & Delivery', '/contact'],
      ['Returns & Refunds', '/contact'],
    ],
  },
];

const SOCIALS = [
  ['Facebook', 'https://facebook.com', '/assets/figma/imgFrame14.svg'],
  ['Instagram', 'https://instagram.com', '/assets/figma/imgFrame15.svg'],
  ['X', 'https://twitter.com', '/assets/figma/imgFrame16.svg'],
  ['LinkedIn', 'https://linkedin.com', '/assets/figma/imgFrame17.svg'],
];

function Newsletter() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    setError('');
    try {
      const email = new FormData(e.currentTarget).get('email');
      const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      if (response.ok) {
        setState('done');
        return;
      }
      setError((await response.json()).error);
    } catch {
      setError('That did not work. Check your connection and try again.');
    }
    setState('idle');
  };
  return (
    <div className="site-footer-news">
      <h3>New products and deals by email</h3>
      {state === 'done' ? (
        <p role="status">Thank you, you are on the list.</p>
      ) : (
        <form onSubmit={send}>
          <input type="email" name="email" required maxLength={254} autoComplete="email" placeholder="Your email" aria-label="Your email" />
          <button type="submit">{state === 'sending' ? 'Sending...' : 'Sign Up'}</button>
        </form>
      )}
      <p role="alert">{error}</p>
    </div>
  );
}

/** Tiles swing up from below, one after another. */
function Tile({ index, progress, className = '', children }: { index: number; progress: MotionValue<number>; className?: string; children: React.ReactNode }) {
  const left = useTransform(progress, (p) => 1 - seg(p, index * 0.12, 0.64 + index * 0.12, ease.out));
  const y = useTransform(left, (v) => v * (150 + index * 50));
  const rotate = useTransform(left, (v) => v * (index % 2 ? 9 : -9));
  return (
    <motion.div style={{ y, rotate }} className={`site-footer-tile origin-bottom will-change-transform ${className}`}>
      {children}
    </motion.div>
  );
}

export const Footer: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const uncovered = useStageProgress(ref, ['start end', 'end end']);
  const tiles = useStageProgress(tilesRef, ['start end', 'start 0.35']);
  const letters = useStageProgress(wordmarkRef, ['start end', 'end end']);
  const { hasBlog } = useSite();
  const y = useTransform(uncovered, (p) => `${(p - 1) * 26}svh`);

  return (
    <footer ref={ref} className="site-footer w-full">
      <motion.div style={{ y }} className="will-change-transform">
        <div className="site-footer-photo absolute inset-0 -top-[26svh] pointer-events-none">
          <Image src="/images/footer/image 52.webp" alt="" fill sizes="100vw" className="object-cover" />
        </div>

        <div className="relative max-w-[1600px] mx-auto px-3 lg:px-10 pt-3 lg:pt-10">
          <div ref={tilesRef} className="grid grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1.15fr] gap-3 lg:gap-4">
            <Tile index={0} progress={tiles} className="site-footer-contact col-span-2 lg:col-span-1 flex flex-col justify-between gap-9">
              <div>
                <a href="tel:+25425852359" className="block w-fit text-[clamp(30px,3vw,50px)] font-semibold tracking-[-0.05em] leading-tight hover:underline decoration-2 underline-offset-4">
                  (254+) 2585 2359
                </a>
                <a href="mailto:contact@orvelle.gmail.com" className="block w-fit mt-2 text-lg lg:text-xl font-medium hover:underline underline-offset-4">
                  contact@orvelle.gmail.com
                </a>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-5">
                <address className="not-italic text-[17px] leading-snug">
                  123 Tech Avenue
                  <br />
                  New York, USA
                </address>
                <div className="flex gap-2">
                  {SOCIALS.map(([name, href, icon]) => (
                    <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="site-footer-social">
                      <Image src={icon} alt="" width={20} height={20} />
                    </a>
                  ))}
                </div>
              </div>
            </Tile>

            {COLUMNS.map((column, i) => (
              <Tile key={column.title} index={i + 1} progress={tiles} className={i === 2 ? 'col-span-2 lg:col-span-1' : ''}>
                <h3 className="mb-3 text-[22px] font-semibold tracking-[-0.02em]">{column.title}</h3>
                <ul>
                  {[...column.links, ...(i === 0 && hasBlog ? [['Blog', '/blog']] : [])].map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="site-footer-link">
                        {label}
                        <ArrowRight size={18} className="hidden sm:block" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Tile>
            ))}
          </div>

          <Newsletter />

          <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 mt-6 px-2 text-base text-white">
            <p>© 2026 RAFZO. All Rights Reserved</p>
            <div className="flex gap-6">
              <Link href="/contact" className="hover:underline underline-offset-4">Privacy & Policy</Link>
              <Link href="/contact" className="hover:underline underline-offset-4">Terms & Conditions</Link>
            </div>
          </div>

          <div ref={wordmarkRef} className="mt-10 lg:mt-14 pointer-events-none select-none">
            <RafzoWordmark progress={letters} className="block w-full h-auto" />
          </div>
        </div>
      </motion.div>
    </footer>
  );
};
