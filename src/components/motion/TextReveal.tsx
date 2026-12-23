'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion/hooks';

interface TextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}

/** Heading whose letters rise out of a mask, one after another, when it scrolls in. */
export function TextReveal({ text, as = 'h2', className, style, delay = 0 }: TextRevealProps) {
  const Tag = motion[as];
  const words = text.split(' ');

  return (
    <Tag
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      variants={{
        hidden: {},
        show: { transition: { delayChildren: delay, staggerChildren: 0.022 } },
      }}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <React.Fragment key={w}>
          {/* Padding keeps descenders inside the mask; the margin gives the space back */}
          <span
            aria-hidden="true"
            className="inline-flex overflow-hidden whitespace-nowrap pt-[0.1em] -mt-[0.1em] pb-[0.18em] -mb-[0.18em] align-bottom"
          >
            {[...word].map((char, c) => (
              <motion.span
                key={c}
                className="inline-block origin-bottom-left will-change-transform"
                variants={{
                  hidden: { y: '120%', rotate: 10 },
                  show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: EASE_OUT } },
                }}
              >
                {char}
              </motion.span>
            ))}
          </span>
          {w < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </Tag>
  );
}
