'use client';

import React, { useState, useMemo } from 'react';
import { ProductCard } from './ProductCard';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';
import { SlidersHorizontal, Sparkles, AlertCircle } from 'lucide-react';

interface FeaturedGridProps {
  selectedCategory?: string;
  searchTerm?: string;
}

export const FeaturedGrid: React.FC<FeaturedGridProps> = ({
  selectedCategory = 'all',
  searchTerm = '',
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'featured' | 'new' | 'rating'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'rating'>('default');

  const filteredProducts = useMemo(() => {
    let list = [...SAMPLE_PRODUCTS];

    // Filter by category
    if (selectedCategory && selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term) ||
          p.tagline.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    // Filter by tab
    if (activeTab === 'featured') {
      list = list.filter((p) => p.isFeatured);
    } else if (activeTab === 'new') {
      list = list.filter((p) => p.isNewArrival);
    } else if (activeTab === 'rating') {
      list = list.filter((p) => p.rating >= 4.9);
    }

    // Sort
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [selectedCategory, searchTerm, activeTab, sortBy]);

  return (
    <section id="featured" className="py-16 bg-[#070b14] border-b border-blue-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Top Control Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Flagship Selection</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Featured Electronics & Hardware
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Showing {filteredProducts.length} high-performance devices ready for immediate dispatch.
            </p>
          </div>

          {/* Controls: Tabs & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Tabs */}
            <div className="flex items-center p-1 rounded-xl bg-[#0f172a] border border-blue-900/40 text-xs">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'all'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveTab('featured')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'featured'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Featured
              </button>
              <button
                onClick={() => setActiveTab('new')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'new'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                New Tech
              </button>
              <button
                onClick={() => setActiveTab('rating')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'rating'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Top Rated (4.9+)
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f172a] border border-blue-900/40 text-xs text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer"
              >
                <option value="default" className="bg-[#0f172a]">Default Sorting</option>
                <option value="price-asc" className="bg-[#0f172a]">Price: Low to High</option>
                <option value="price-desc" className="bg-[#0f172a]">Price: High to Low</option>
                <option value="rating" className="bg-[#0f172a]">Highest Customer Rating</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0d162b] border border-blue-900/30 p-12 text-center max-w-lg mx-auto">
            <AlertCircle className="w-12 h-12 text-cyan-400 mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-bold text-white">No products found</h3>
            <p className="text-xs text-slate-400 mt-1">
              Try adjusting your search criteria or explore other categories.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
