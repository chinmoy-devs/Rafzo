'use client';

import React from 'react';
import Image from 'next/image';
import { Cpu, Zap, Volume2, ShieldCheck, Flame, Layers } from 'lucide-react';

export const TechSpecsBento: React.FC = () => {
  return (
    <section className="py-16 bg-[#090e1c] border-b border-blue-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-3">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>RAFZO ENGINEERING HIGHLIGHTS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Next-Gen Technology Inside Every Device
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Every gadget in our catalog is rigorously stress-tested for heat dissipation, battery longevity, and acoustic purity.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Lossless Audio */}
          <div className="rounded-3xl bg-gradient-to-br from-[#111a33] to-[#0c1427] border border-blue-900/40 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-500/40 transition-all duration-300">
            <div className="relative z-10 space-y-3">
              <div className="p-3 w-fit rounded-2xl bg-blue-600/20 text-cyan-400 border border-blue-500/30">
                <Volume2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Lossless Spatial Audio</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Dual 40mm titanium diaphragm drivers combined with adaptive DSP rendering produce genuine 3D soundscapes.
              </p>
            </div>

            <div className="relative h-44 mt-4 w-full rounded-2xl overflow-hidden bg-black/40 border border-blue-950">
              <Image
                src="https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=600&auto=format&fit=crop"
                alt="Lossless Audio"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1427] via-transparent to-transparent" />
            </div>
          </div>

          {/* Card 2: 3nm Neural Silicon (Center Tall) */}
          <div className="rounded-3xl bg-gradient-to-br from-[#162345] via-[#111b35] to-[#0b1222] border border-cyan-500/40 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group shadow-xl shadow-cyan-950/20">
            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-3 w-fit rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                  <Cpu className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-cyan-400 text-slate-900 shadow-md">
                  3nm Architecture
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Unprecedented Silicon Power</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Equipped with hardware ray-tracing accelerators and 38-TOPS neural processing for seamless AI tasks.
              </p>
            </div>

            <div className="relative h-44 mt-4 w-full rounded-2xl overflow-hidden bg-black/40 border border-cyan-950">
              <Image
                src="https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=600&auto=format&fit=crop"
                alt="Chipset"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1222] via-transparent to-transparent" />
            </div>
          </div>

          {/* Card 3: 100W HyperCharge */}
          <div className="rounded-3xl bg-gradient-to-br from-[#111a33] to-[#0c1427] border border-blue-900/40 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-500/40 transition-all duration-300">
            <div className="relative z-10 space-y-3">
              <div className="p-3 w-fit rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">HyperCharge Tech</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                GaN III temperature-safe fast charging delivers 0 to 70% in only 19 minutes with active cell protection.
              </p>
            </div>

            <div className="relative h-44 mt-4 w-full rounded-2xl overflow-hidden bg-black/40 border border-blue-950">
              <Image
                src="https://images.unsplash.com/photo-1585338107529-13afc5f02586?q=80&w=600&auto=format&fit=crop"
                alt="HyperCharge"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1427] via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
