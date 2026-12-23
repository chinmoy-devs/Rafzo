'use client';

import React, { Suspense, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig, cancelFrame, frame, motion, useScroll } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';
import { setLenis } from '@/lib/motion/smoothScroll';

/** Drops leftover momentum on navigation, so a new page never opens mid-glide. */
function ResetOnNavigate({ lenis }: { lenis: React.RefObject<Lenis | null> }) {
  const pathname = usePathname();
  useEffect(() => {
    lenis.current?.stop();
    lenis.current?.start();
  }, [pathname, lenis]);
  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = React.useRef<Lenis | null>(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    setLenis(lenis);

    // Drive Lenis from Motion's own frame loop: scroll position and every
    // scroll-linked transform then land in the same frame.
    const update = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.update(update, true);

    return () => {
      cancelFrame(update);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [reduced]);

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}>
        <ResetOnNavigate lenis={lenisRef} />
      </Suspense>
      <motion.div
        aria-hidden="true"
        className="scroll-line fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#0258b8] via-[#0582ff] to-[#7cc4ff] pointer-events-none"
        style={{ scaleX: scrollYProgress }}
      />
      {children}
    </MotionConfig>
  );
}
