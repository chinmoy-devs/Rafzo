'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Heart, ShoppingBag, Eye, Star, Zap } from 'lucide-react';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useCart();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '');
  const [isHovered, setIsHovered] = useState(false);
  const inWishlist = isInWishlist(product._id);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col justify-between rounded-2xl bg-[#0f172a] border border-blue-900/35 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-blue-900/20 transition-all duration-300 p-4 overflow-hidden"
    >
      {/* Top badges & actions */}
      <div className="relative z-10 flex items-center justify-between mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {product.discountPercentage > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-rose-600 to-red-500 text-white text-[10px] font-extrabold tracking-wider shadow-sm">
              -{product.discountPercentage}%
            </span>
          )}
          {product.badge && (
            <span className="px-2 py-0.5 rounded-md bg-blue-600/30 border border-blue-500/40 text-cyan-300 text-[10px] font-bold">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          className={`p-2 rounded-xl transition-all ${
            inWishlist
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
              : 'bg-[#18233d]/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/40'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      {/* Product Image with Quick View Hover Overlay */}
      <div className="relative w-full h-48 sm:h-52 rounded-xl bg-[#0a0f1d] flex items-center justify-center overflow-hidden p-3 mb-3">
        <Image
          src={isHovered && product.images[1] ? product.images[1] : product.thumbnail}
          alt={product.name}
          fill
          className="object-contain p-2 group-hover:scale-108 transition-transform duration-500 drop-shadow-md"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />

        {/* Quick View Button on Hover */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-auto">
          <button
            onClick={() => setQuickViewProduct(product)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-black/80 hover:bg-cyan-500 text-white text-xs font-semibold backdrop-blur-md border border-cyan-400/30 transition-all shadow-md active:scale-95"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-between space-y-2">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider text-cyan-400">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-amber-400 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>{product.rating}</span>
              <span className="text-slate-500 font-normal">({product.reviewsCount})</span>
            </div>
          </div>

          <h3
            onClick={() => setQuickViewProduct(product)}
            className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2 cursor-pointer leading-tight"
          >
            {product.name}
          </h3>

          <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">
            {product.tagline}
          </p>
        </div>

        {/* Color swatches */}
        {product.colors && product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            {product.colors.map((c) => (
              <button
                key={c.name}
                onClick={() => setSelectedColor(c.name)}
                title={c.name}
                className={`w-3.5 h-3.5 rounded-full border transition-all ${
                  selectedColor === c.name
                    ? 'ring-2 ring-cyan-400 scale-110 border-white'
                    : 'border-slate-700 opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <span className="text-[10px] text-slate-400 ml-1 truncate">{selectedColor}</span>
          </div>
        )}

        {/* Price & Add to Cart */}
        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-white">${product.price}</span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-slate-500 line-through">
                  ${product.originalPrice}
                </span>
              )}
            </div>
            {product.originalPrice > product.price && (
              <span className="text-[10px] text-emerald-400 font-bold block">
                Save ${(product.originalPrice - product.price).toFixed(0)}
              </span>
            )}
          </div>

          <button
            onClick={() => addToCart(product, 1, selectedColor)}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold shadow-md shadow-blue-600/30 hover:shadow-cyan-500/30 transition-all active:scale-95 shrink-0"
            title="Add to Cart"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
