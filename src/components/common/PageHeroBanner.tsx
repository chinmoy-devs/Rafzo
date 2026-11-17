'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroBannerProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  subtitle?: string;
  arrowSeparator?: boolean;
}

export const PageHeroBanner: React.FC<PageHeroBannerProps> = ({
  title,
  breadcrumbs,
  subtitle,
  arrowSeparator = false,
}) => {
  return (
    <div className="hero-banner relative w-full h-[300px] sm:h-[360px] lg:h-[420px] overflow-hidden bg-[#020d18] border-b border-[#449df6]/20">
      {/* Background Image from Figma imgImage68 */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/assets/figma/imgImage68.png"
          alt="Hero Background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
        {/* Dark cyber gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020d18] via-[#020d18]/70 to-[#020d18]/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0582ff]/15 via-transparent to-transparent" />
      </div>

      {/* Content Container (1200px max container aligned with Figma) */}
      <div className="max-w-[1200px] h-full mx-auto px-6 relative z-10 flex flex-col justify-center">
        {/* Breadcrumb row */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 mb-3 text-sm">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={idx}>
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="text-[#0582ff] hover:underline transition-colors font-medium capitalize"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={`font-medium capitalize ${
                      isLast ? 'text-white' : 'text-[#0582ff]'
                    }`}
                  >
                    {crumb.label}
                  </span>
                )}
                {!isLast && (
                  arrowSeparator ? (
                    <span className="text-white font-normal select-none mx-0.5">→</span>
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Page Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-white capitalize drop-shadow-[0_4px_20px_rgba(5,130,255,0.25)]">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
