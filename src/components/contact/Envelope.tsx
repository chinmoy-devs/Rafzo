import React from 'react';
import Image from 'next/image';

const SHAPE = 'M0 0H100L53 96Q50 102 47 96Z';

/** The part that hides the letter: two side folds and the bottom fold. */
export function Pocket() {
  return (
    <>
      <span className="env-side env-left" />
      <span className="env-side env-right" />
      <span className="env-bottom" />
    </>
  );
}

/** Hinged at its top edge. rotateX(0) is closed, rotateX(180deg) stands open. */
export const Flap = React.forwardRef<HTMLDivElement>(function Flap(_, ref) {
  return (
    <div ref={ref} className="env-flap">
      <svg className="env-flap-out" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={SHAPE} fill="#ff956f" />
      </svg>
      <svg className="env-flap-in" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={SHAPE} fill="#ff7a4d" />
        <path d={SHAPE} fill="#0258b8" transform="translate(5 0) scale(0.9)" />
      </svg>
      <span className="env-seal">
        <span className="relative w-[76%] h-[50%]">
          <Image src="/assets/rafzo-logo.webp" alt="" fill sizes="120px" className="object-contain" />
        </span>
      </span>
    </div>
  );
});
