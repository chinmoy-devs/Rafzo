'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { animate } from 'framer-motion';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';
import { Building, Heading, Parcel, Truck, iso } from './iso';
import './track.css';

type Point = [number, number];

interface Route {
  stops: Point[];
  headings: Heading[];
  viewBox: string;
}

/** Stops are one text column apart on wide screens, so each lines up with its step below. */
const ROUTES: Record<'wide' | 'tall', Route> = {
  wide: { stops: [[0, 0], [5, 0], [5, -5], [10, -5]], headings: ['x', '-y', 'x'], viewBox: '-216 -330 1732 670' },
  tall: { stops: [[0, 0], [4, 0], [4, 4], [8, 4]], headings: ['x', 'y', 'x'], viewBox: '-190 -330 700 1010' },
};

const HEADINGS: Heading[] = ['x', 'y', '-y'];
/** How far behind its stop each building stands. */
const BACK = 1.5;

/** Small town the parcel travels through, up to `step` (1 to 4). Everything still ahead stays grey. */
export function Journey({ step, layout }: { step: number; layout: 'wide' | 'tall' }) {
  const { stops, headings, viewBox } = ROUTES[layout];
  const reduced = usePrefersReducedMotion();
  const root = useRef<SVGSVGElement>(null);
  const road = useMemo(() => stops.map((s) => iso(...s).join(',')).join(' '), [stops]);

  useEffect(() => {
    const svg = root.current!;
    const find = (name: string) => svg.querySelector<SVGGElement>(`[data-part="${name}"]`)!;
    const cargo = find('cargo');
    const parcel = find('parcel');
    const trucks = HEADINGS.map((h) => find(`truck${h}`));
    const buildings = stops.map((_, i) => find(`building${i}`));
    const driven = find('driven');

    /** at: 0 is the first stop, 3 the last. drop: height of the falling parcel. */
    const draw = (at: number, drop: number) => {
      const leg = Math.min(Math.floor(at), headings.length - 1);
      const t = at - leg;
      const [from, to] = [stops[leg], stops[leg + 1]];
      const [x, y] = iso(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, drop);
      cargo.setAttribute('transform', `translate(${x} ${y})`);
      // The hall packs the parcel into the truck; at a stop the truck still points the way it came
      const inTruck = at > 1.02;
      const heading = headings[Math.max(0, Math.ceil(at) - 1)];
      parcel.style.display = inTruck ? 'none' : '';
      trucks.forEach((el, i) => (el.style.display = inTruck && HEADINGS[i] === heading ? '' : 'none'));
      driven.style.strokeDashoffset = String(1 - at / (stops.length - 1));
      buildings.forEach((el, i) => el.toggleAttribute('data-reached', drop < 0.05 && at >= i - 0.02));
    };

    const goal = step - 1;
    if (reduced) {
      draw(goal, 0);
      return;
    }
    draw(0, 5);
    const fall = animate(5, 0, { delay: 0.5, type: 'spring', stiffness: 170, damping: 13, onUpdate: (z) => draw(0, Math.abs(z)) });
    const drive = goal > 0 ? animate(0, goal, { delay: 1.7, duration: goal * 1.25, ease: [0.5, 0, 0.3, 1], onUpdate: (at) => at > 0 && draw(at, 0) }) : null;
    return () => {
      fall.stop();
      drive?.stop();
    };
  }, [step, stops, headings, reduced]);

  const last = iso(...stops[step - 1]);

  return (
    <svg ref={root} viewBox={viewBox} className="journey" aria-hidden="true">
      <polyline points={road} className="journey-road-side" transform="translate(0 12)" />
      <polyline points={road} className="journey-road" />
      <polyline points={road} className="journey-lane" />
      <polyline points={road} className="journey-driven" data-part="driven" pathLength={1} />
      <ellipse cx={last[0]} cy={last[1]} rx={86} ry={50} className="journey-ring" />
      {stops.map(([x, y], i) => (
        <g key={i} transform={`translate(${iso(x - BACK, y - BACK).join(' ')})`}>
          <g data-part={`building${i}`} className="journey-building">
            <Building step={i} />
          </g>
        </g>
      ))}
      <g data-part="cargo" style={{ willChange: 'transform' }}>
        <g data-part="parcel">
          <Parcel />
        </g>
        {HEADINGS.map((h) => (
          <g key={h} data-part={`truck${h}`} style={{ display: 'none' }}>
            <Truck heading={h} />
          </g>
        ))}
      </g>
    </svg>
  );
}
