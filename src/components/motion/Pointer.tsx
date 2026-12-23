'use client';

import React, { createContext, useContext } from 'react';
import {
  MotionValue,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';

const TiltContext = createContext<{ px: MotionValue<number>; py: MotionValue<number> } | null>(null);
const SPRING = { stiffness: 180, damping: 20, mass: 0.5 };

/** Card that leans toward the cursor in 3D, with a light that follows it. */
export function TiltCard({
  children,
  className,
  max = 9,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const reduced = usePrefersReducedMotion();
  // Cursor position inside the card, -0.5 to 0.5 on both axes
  const px = useSpring(0, SPRING);
  const py = useSpring(0, SPRING);
  const light = useSpring(0, SPRING);
  const rotateY = useTransform(px, (v) => v * max * 2);
  const rotateX = useTransform(py, (v) => v * -max * 2);
  const lightX = useTransform(px, (v) => (v + 0.5) * 100);
  const lightY = useTransform(py, (v) => (v + 0.5) * 100);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${lightX}% ${lightY}%, rgba(124,196,255,0.28), transparent 60%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width - 0.5);
    py.set((e.clientY - box.top) / box.height - 0.5);
    light.set(1);
  };
  const handleLeave = () => {
    px.set(0);
    py.set(0);
    light.set(0);
  };

  return (
    <TiltContext.Provider value={{ px, py }}>
      <motion.div
        className={className}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
      >
        {children}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 z-30 pointer-events-none rounded-[inherit]"
          style={{ background: glare, opacity: light }}
        />
      </motion.div>
    </TiltContext.Provider>
  );
}

/** Layer inside a TiltCard that floats above it: it travels `depth` px with the cursor. */
export function TiltLayer({
  children,
  className,
  depth = 24,
}: {
  children: React.ReactNode;
  className?: string;
  depth?: number;
}) {
  const still = useMotionValue(0);
  const tilt = useContext(TiltContext);
  const x = useTransform(tilt?.px ?? still, (v) => v * depth);
  const y = useTransform(tilt?.py ?? still, (v) => v * depth);
  return (
    <motion.div className={className} style={{ x, y }}>
      {children}
    </motion.div>
  );
}

/** Pulls its content toward the cursor while it is hovered. */
export function Magnetic({
  children,
  className = 'inline-block',
  pull = 0.3,
}: {
  children: React.ReactNode;
  className?: string;
  pull?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 14, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 14, mass: 0.4 });

  // The listener sits on a box that does not move, so the pull cannot feed back
  return (
    <div
      className={className}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - box.left - box.width / 2) * pull);
        y.set((e.clientY - box.top - box.height / 2) * pull);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  );
}
