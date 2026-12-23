'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion/hooks';

const START = 24 * 3600 + 15 * 60 + 10;

/** One digit in a slot as tall as the text. A new value pushes the old one out. */
export function Digit({ value, tone = '' }: { value: string; tone?: string }) {
  return (
    <span className="relative inline-flex overflow-hidden h-[1.1em] w-[0.62em] justify-center">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          className={`absolute inset-0 flex items-center justify-center ${tone}`}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Seconds left of the flash sale (starts at 24h 15m 10s from Figma), split into hours, minutes and seconds. */
export function useCountdown() {
  const [left, setLeft] = useState(START);

  useEffect(() => {
    const timer = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : START)), 1000);
    return () => clearInterval(timer);
  }, []);

  return { hours: Math.floor(left / 3600), minutes: Math.floor(left / 60) % 60, seconds: left % 60 };
}

/** Flash sale timer with digits that roll over. */
export function Countdown({ className }: { className?: string }) {
  const { hours, minutes, seconds } = useCountdown();

  const boxes = [
    { label: 'Hour', value: hours, tone: '!text-black' },
    { label: 'Mins', value: minutes, tone: '!text-black' },
    { label: 'Secs', value: seconds, tone: '!text-rose-600' },
  ];

  return (
    <div className={className}>
      {boxes.map(({ label, value, tone }) => (
        <div
          key={label}
          className="w-16 h-16 bg-white rounded-[6px] flex flex-col items-center justify-center shadow-lg select-none"
        >
          <span className="flex text-2xl font-bold leading-none font-sans tabular-nums">
            {[...value.toString().padStart(2, '0')].map((digit, i) => (
              <Digit key={i} value={digit} tone={tone} />
            ))}
          </span>
          <span className="text-xs !text-[#929191] font-medium mt-1">{label}</span>
        </div>
      ))}
    </div>
  );
}
