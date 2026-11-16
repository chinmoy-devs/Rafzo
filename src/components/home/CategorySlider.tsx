'use client';

import React from 'react';
import Image from 'next/image';
import { CATEGORIES } from '@/lib/data/sampleProducts';
import {
  Smartphone,
  Laptop,
  Headphones,
  Gamepad2,
  Watch,
  Camera,
  ArrowRight,
} from 'lucide-react';

interface CategorySliderProps {
  onSelectCategory?: (slug: string) => void;
  activeCategory?: string;
}

export const CategorySlider: React.FC<CategorySliderProps> = ({
  onSelectCategory,
  activeCategory = 'all',
}) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'Smartphone':
        return <Smartphone className="w-5 h-5" />;
      case 'Laptop':
        return <Laptop className="w-5 h-5" />;
      case 'Headphones':
        return <Headphones className="w-5 h-5" />;
      case 'Gamepad2':
        return <Gamepad2 className="w-5 h-5" />;
      case 'Watch':
        return <Watch className="w-5 h-5" />;
      case 'Camera':
        return <Camera className="w-5 h-5" />;
      default:
        return <Smartphone className="w-5 h-5" />;
    }
  };

  return (
    <section className="py-12 bg-[#080d19] border-b border-blue-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>Browse by Category</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Curated Electronics & Hardware
            </h2>
          </div>

          <button
            onClick={() => onSelectCategory && onSelectCategory('all')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors group"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.slug;

            return (
              <div
                key={cat.id}
                onClick={() => onSelectCategory && onSelectCategory(cat.slug)}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 transition-all duration-300 flex flex-col justify-between h-44 ${
                  isSelected
                    ? 'bg-gradient-to-b from-blue-700 to-blue-900 border-2 border-cyan-400 shadow-lg shadow-cyan-500/25 scale-[1.02]'
                    : 'bg-[#111a31] hover:bg-[#152242] border border-blue-900/40 hover:border-blue-600/60 shadow-md'
                }`}
              >
                {/* Background image preview with dark overlay */}
                <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-35 group-hover:scale-110 transition-all duration-500">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover"
                    sizes="200px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1222] via-[#0b1222]/80 to-transparent" />
                </div>

                {/* Top icon and badge */}
                <div className="relative z-10 flex items-center justify-between">
                  <div
                    className={`p-2 rounded-xl ${
                      isSelected
                        ? 'bg-cyan-400 text-slate-900 shadow-md'
                        : 'bg-blue-600/20 text-cyan-400 group-hover:bg-blue-600 group-hover:text-white'
                    } transition-colors`}
                  >
                    {getIcon(cat.iconName)}
                  </div>
                  <span className="text-[11px] font-mono font-medium text-slate-400 group-hover:text-cyan-300 transition-colors">
                    {cat.count}+
                  </span>
                </div>

                {/* Bottom title */}
                <div className="relative z-10">
                  <h3 className="font-bold text-sm text-white group-hover:text-cyan-200 transition-colors leading-snug">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-slate-400 group-hover:text-slate-300 flex items-center gap-1 mt-1 font-medium">
                    Explore
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
