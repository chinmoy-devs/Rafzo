'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { motion, useTransform } from 'framer-motion';
import { useStageProgress } from '@/lib/motion/hooks';
import { TextReveal } from '@/components/motion/TextReveal';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroBannerProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  subtitle?: string;
}

export const PageHeroBanner: React.FC<PageHeroBannerProps> = ({
  title,
  breadcrumbs,
  subtitle,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useStageProgress(ref, ['start 72px', 'end start'], 0);
  const backdropY = useTransform(progress, [0, 1], ['0%', '30%']);
  const backdropScale = useTransform(progress, [0, 1], [1.05, 1.3]);
  const contentY = useTransform(progress, [0, 1], [0, 110]);
  const contentOpacity = useTransform(progress, [0, 0.75], [1, 0]);

  return (
    <div ref={ref} className="hero-banner banner-dark-surface relative w-full h-[240px] sm:h-[300px] lg:h-[340px] overflow-hidden !bg-[#020d18]">
      {/* Background Image from Figma imgImage68 */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <motion.div className="absolute inset-0" style={{ y: backdropY, scale: backdropScale }}>
          <Image
            src="/assets/figma/imgImage68.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-70"
          />
        </motion.div>
        {/* Dark cyber gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020d18] via-[#020d18]/70 to-[#020d18]/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0582ff]/15 via-transparent to-transparent" />
      </div>

      {/* Content Container */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="max-w-[1440px] h-full mx-auto px-6 lg:px-[84px] relative z-10 flex flex-col justify-center"
      >
        {/* Breadcrumb row */}
        <nav aria-label="Breadcrumb" className="hero-fade flex items-center gap-3 mb-4 text-sm sm:text-base">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={idx}>
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="!text-[#0582ff] hover:underline transition-colors font-medium capitalize tracking-wide"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={`font-medium capitalize tracking-wide ${
                      isLast ? '!text-white' : '!text-[#0582ff]'
                    }`}
                  >
                    {crumb.label}
                  </span>
                )}
                {!isLast && (
                  <ChevronRight className="w-4 h-4 !text-[#0582ff] shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Page Title */}
        <TextReveal as="h1" text={title} className="text-4xl sm:text-6xl lg:text-[70px] font-medium tracking-tight !text-white" />

        {subtitle && (
          <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </motion.div>
    </div>
  );
};
