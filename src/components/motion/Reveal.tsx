'use client';

import React, { useRef } from 'react';
import { HTMLMotionProps, motion, useTransform } from 'framer-motion';
import { EASE_OUT, useStageProgress } from '@/lib/motion/hooks';

/** Fades and lifts its content in once, when it enters the viewport. */
export function Reveal({
  delay = 0,
  y = 44,
  ...props
}: HTMLMotionProps<'div'> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease: EASE_OUT }}
      {...props}
    />
  );
}

/** Drifts its content while the box crosses the viewport. `distance` in px. */
export function Parallax({
  children,
  className,
  distance = 60,
  rotate = 0,
  scale = 1,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  rotate?: number;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useStageProgress(ref, ['start end', 'end start'], 0.5);
  const y = useTransform(progress, [0, 1], [distance, -distance]);
  const turn = useTransform(progress, [0, 1], [-rotate, rotate]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="relative w-full h-full" style={{ y, rotate: turn, scale }}>
        {children}
      </motion.div>
    </div>
  );
}
