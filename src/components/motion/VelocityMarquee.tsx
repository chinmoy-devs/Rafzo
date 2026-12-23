'use client';

import React, { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'framer-motion';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';

const COPIES = 4;

function MarqueeRow({ items, speed, outlined }: { items: string[]; speed: number; outlined?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 400, damping: 50 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skewX = useTransform(velocity, [-3000, 3000], [10, -10]);
  const offset = useMotionValue(0);
  const x = useTransform(offset, (v) => `${wrap(-100 / COPIES, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (!inView || reduced) return;
    const push = boost.get();
    // The row keeps running the way the page was last scrolled
    if (push < -0.05) direction.current = -1;
    else if (push > 0.05) direction.current = 1;
    const step = direction.current * speed * (1 + Math.min(Math.abs(push), 8));
    offset.set(offset.get() - step * (Math.min(delta, 50) / 1000));
  });

  return (
    <div ref={ref} className="overflow-hidden py-1">
      <motion.div className="flex w-max will-change-transform" style={{ x, skewX }}>
        {Array.from({ length: COPIES }, (_, copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {items.map((item) => (
              <span
                key={item}
                className={`flex items-center whitespace-nowrap text-5xl sm:text-7xl lg:text-[104px] leading-[1.15] tracking-tight ${
                  outlined ? 'marquee-outline' : 'text-slate-900 dark:text-white'
                }`}
              >
                {item}
                <span className="mx-6 lg:mx-10 h-3 w-3 lg:h-4 lg:w-4 rounded-full bg-[#0582ff]" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** Two opposing rows of large type that speed up and lean with scroll velocity. */
export function VelocityMarquee({ items }: { items: string[] }) {
  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden bg-white dark:bg-[#020d18] py-14 lg:py-24 select-none"
    >
      <MarqueeRow items={items} speed={2.2} />
      <MarqueeRow items={[...items].reverse()} speed={-2.2} outlined />
    </div>
  );
}
