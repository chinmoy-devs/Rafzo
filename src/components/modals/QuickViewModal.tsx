'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { X, Star, CheckCircle, ShoppingBag, Heart, ShieldCheck, Truck, Plus, Minus } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isInWishlist } = useCart();
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  if (!quickViewProduct) return null;

  const inWishlist = isInWishlist(quickViewProduct._id);
  const currentColor = selectedColor || quickViewProduct.colors[0]?.name || '';

  const handleAddToCart = () => {
    addToCart(quickViewProduct, quantity, currentColor);
    setQuickViewProduct(null);
  };

  return (
    <div data-lenis-prevent className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-[#0a0f1d] border border-blue-900/60 rounded-3xl shadow-2xl overflow-hidden z-10 text-slate-100 flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors border border-slate-700/50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Image Showcase */}
        <div className="md:w-1/2 p-6 sm:p-8 bg-[#070b14] flex flex-col justify-between border-b md:border-b-0 md:border-r border-blue-900/30">
          <div className="relative w-full h-72 sm:h-80 rounded-2xl bg-[#0e162b] p-4 flex items-center justify-center overflow-hidden">
            <Image
              src={quickViewProduct.images[selectedImgIndex] || quickViewProduct.thumbnail}
              alt={quickViewProduct.name}
              fill
              className="object-contain p-4 filter drop-shadow-2xl"
              sizes="(max-width: 768px) 100vw, 400px"
            />
          </div>

          {/* Thumbnails row */}
          {quickViewProduct.images.length > 1 && (
            <div className="flex items-center gap-3 mt-4 overflow-x-auto py-1">
              {quickViewProduct.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImgIndex(idx)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden bg-[#0d162b] p-1 border transition-all shrink-0 ${
                    selectedImgIndex === idx
                      ? 'border-cyan-400 ring-2 ring-cyan-500/30'
                      : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image src={img} alt={`Thumb ${idx}`} fill className="object-contain p-1" sizes="64px" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Official 2-Year Warranty
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-cyan-400" /> Free Dispatch
            </span>
          </div>
        </div>

        {/* Right Column: Product Specs & Buy */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-5 overflow-y-auto max-h-[85vh]">
          <div className="space-y-4">
            {/* Header info */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  {quickViewProduct.brand}
                </span>
                <div className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{quickViewProduct.rating}</span>
                  <span className="text-slate-400">({quickViewProduct.reviewsCount} reviews)</span>
                </div>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {quickViewProduct.name}
              </h2>

              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {quickViewProduct.description}
              </p>
            </div>

            {/* Price Box */}
            <div className="p-3.5 rounded-2xl bg-[#0e162b] border border-blue-900/40 flex items-baseline justify-between">
              <div>
                <span className="text-2xl sm:text-3xl font-black text-white">
                  ${quickViewProduct.price}
                </span>
                {quickViewProduct.originalPrice > quickViewProduct.price && (
                  <span className="text-sm text-slate-500 line-through ml-2">
                    ${quickViewProduct.originalPrice}
                  </span>
                )}
              </div>
              {quickViewProduct.discountPercentage > 0 && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-300 text-xs font-bold">
                  Save {quickViewProduct.discountPercentage}%
                </span>
              )}
            </div>

            {/* Technical Highlights */}
            {quickViewProduct.highlights && (
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Key Specifications
                </h4>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {quickViewProduct.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Color Swatches */}
            {quickViewProduct.colors && (
              <div>
                <span className="text-xs font-bold text-slate-300 block mb-2">
                  Select Color: <span className="text-cyan-400">{currentColor}</span>
                </span>
                <div className="flex items-center gap-2">
                  {quickViewProduct.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                        currentColor === c.name
                          ? 'border-cyan-400 bg-cyan-950/40 text-white shadow-sm'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full border border-black/40" style={{ backgroundColor: c.hex }} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center gap-3">
              {/* Stepper */}
              <div className="flex items-center rounded-xl bg-[#11192e] border border-blue-900/40 p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-1.5 text-slate-400 hover:text-white transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-xs font-mono font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-1.5 text-slate-400 hover:text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add To Cart • ${(quickViewProduct.price * quantity).toFixed(2)}</span>
              </button>

              {/* Wishlist */}
              <button
                onClick={() => toggleWishlist(quickViewProduct._id)}
                className={`p-3 rounded-xl border transition-all ${
                  inWishlist
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    : 'bg-[#11192e] text-slate-400 border-blue-900/40 hover:text-white'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-4 h-4 ${inWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
