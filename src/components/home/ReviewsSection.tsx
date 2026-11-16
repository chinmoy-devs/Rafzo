'use client';

import React from 'react';
import Image from 'next/image';
import { Star, CheckCircle, Quote, ThumbsUp } from 'lucide-react';
import { REVIEWS_DATA } from '@/lib/data/sampleProducts';

export const ReviewsSection: React.FC = () => {
  return (
    <section id="reviews" className="py-16 bg-[#080d19] border-b border-blue-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>Verified Tech Enthusiasts</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Trusted by 50,000+ Gadget Lovers
            </h2>
          </div>

          <div className="flex items-center gap-4 bg-[#0f172a] border border-blue-900/40 px-5 py-3 rounded-2xl">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400" />
              ))}
            </div>
            <div>
              <span className="text-base font-extrabold text-white">4.92 / 5.0</span>
              <span className="text-xs text-slate-400 block font-medium">12,400+ Verified Reviews</span>
            </div>
          </div>
        </div>

        {/* Reviews Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS_DATA.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-[#0e162b] border border-blue-900/35 p-6 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition-all duration-300"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-500">{rev.date}</span>
                </div>

                <h4 className="text-sm font-bold text-white leading-snug">
                  "{rev.title}"
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {rev.comment}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative w-9 h-9 rounded-full overflow-hidden border border-cyan-400/40">
                    <Image
                      src={rev.avatar}
                      alt={rev.author}
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white flex items-center gap-1">
                      {rev.author}
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                    </h5>
                    <span className="text-[10px] text-slate-400 block truncate max-w-[150px]">
                      Verified: {rev.productName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                  <ThumbsUp className="w-3 h-3" />
                  <span>Helpful</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
