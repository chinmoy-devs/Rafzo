'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';
import {
  Search,
  ChevronDown,
  Star,
  ArrowRight,
  Check,
  CheckCircle2,
  PlusCircle
} from 'lucide-react';

interface ShopProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  badge?: string;
  badgePosition?: 'top-left' | 'top-right';
  badgeStyle?: 'sale' | 'trending';
  image: string;
  bgImage?: string;
}

// Exactly 9 products matching the 3x3 grid in Figma
const GRID_PRODUCTS: ShopProduct[] = [
  // Row 1
  {
    id: 'prod-p1',
    name: 'Smartphones',
    category: 'Smartphones',
    price: 799,
    badge: '25% OFF',
    badgePosition: 'top-left',
    badgeStyle: 'sale',
    image: '/assets/figma/imgImage55.png',
  },
  {
    id: 'prod-p2',
    name: 'Laptops',
    category: 'Laptops',
    price: 999,
    image: '/assets/figma/imgImage56.png',
  },
  {
    id: 'prod-p3',
    name: 'Headphones',
    category: 'Headphones',
    price: 129,
    badge: 'Trending',
    badgePosition: 'top-right',
    badgeStyle: 'trending',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
  },

  // Row 2
  {
    id: 'prod-p4',
    name: 'Smartphones',
    category: 'Smartphones',
    price: 799,
    badge: '25% OFF',
    badgePosition: 'top-left',
    badgeStyle: 'sale',
    image: '/assets/figma/imgImage55.png',
  },
  {
    id: 'prod-p5',
    name: 'Laptops',
    category: 'Laptops',
    price: 999,
    image: '/assets/figma/imgImage56.png',
  },
  {
    id: 'prod-p6',
    name: 'Headphones',
    category: 'Headphones',
    price: 129,
    badge: 'Trending',
    badgePosition: 'top-right',
    badgeStyle: 'trending',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
  },

  // Row 3
  {
    id: 'prod-p7',
    name: 'Smartphones',
    category: 'Smartphones',
    price: 799,
    badge: '25% OFF',
    badgePosition: 'top-left',
    badgeStyle: 'sale',
    image: '/assets/figma/imgImage55.png',
  },
  {
    id: 'prod-p8',
    name: 'Laptops',
    category: 'Laptops',
    price: 999,
    image: '/assets/figma/imgImage56.png',
  },
  {
    id: 'prod-p9',
    name: 'Headphones',
    category: 'Headphones',
    price: 129,
    badge: 'Trending',
    badgePosition: 'top-right',
    badgeStyle: 'trending',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
  },
];

// Explore Best Selling Products from bottom section of Figma
const BEST_SELLING_ROW = [
  {
    id: 'best-1',
    name: 'AirBeat Pro 2',
    category: 'Earbuds',
    price: 149,
    originalPrice: 186,
    rating: 5,
    reviewsCount: '1.4K',
    image: '/assets/figma/imgImage73.png',
  },
  {
    id: 'best-2',
    name: 'BoomBox Mini',
    category: 'Speaker',
    price: 149,
    originalPrice: 199,
    rating: 5,
    reviewsCount: '890',
    image: '/assets/figma/imgMagnificPhotoADarkskinnedWomansHandAged25TouchesA835381.png',
  },
  {
    id: 'best-3',
    name: 'Smart Wristband',
    category: 'Wearables',
    price: 149,
    originalPrice: 180,
    rating: 5,
    reviewsCount: '1.1K',
    image: '/assets/figma/imgRealisticFitnessTrackers1.png',
  },
];

const CATEGORIES_LIST = [
  { name: 'Smart Watch', count: 3, defaultChecked: true },
  { name: 'Headphone', count: 4, defaultChecked: false },
  { name: 'Speaker', count: 5, defaultChecked: false },
  { name: 'Security Camera', count: 6, defaultChecked: false },
  { name: 'Mouse', count: 9, defaultChecked: false },
  { name: 'Gaming', count: 3, defaultChecked: false },
  { name: 'Laptop', count: 5, defaultChecked: false },
  { name: 'Monitor', count: 5, defaultChecked: false },
  { name: 'Keyboard', count: 8, defaultChecked: false },
  { name: 'Lens', count: 2, defaultChecked: false },
];

const COLOURS_LIST = [
  { name: 'White', count: 5, hex: '#ffffff' },
  { name: 'Red', count: 3, hex: '#ef4444' },
  { name: 'Green', count: 2, hex: '#22c55e' },
  { name: 'Blue', count: 4, hex: '#0582ff' },
];

const SIZES_LIST = ['Large', 'Medium', 'Small'];

export default function ShopPage() {
  const { addToCart } = useCart();

  // Filter States matching Figma
  const [inStockChecked, setInStockChecked] = useState(false);
  const [outOfStockChecked, setOutOfStockChecked] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Smart Watch']);
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('Large');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const handleToggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleAddToCart = (p: ShopProduct) => {
    const productItem: Product = {
      _id: p.id,
      name: p.name,
      slug: p.name.toLowerCase().replace(/\s+/g, '-'),
      tagline: p.badge || 'Rafzo Techmart',
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      discountPercentage: p.originalPrice
        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
        : 0,
      category: p.category,
      brand: 'Rafzo',
      rating: 4.8,
      reviewsCount: 320,
      stock: 20,
      images: [p.image],
      thumbnail: p.image,
      description: `High performance ${p.name} from Rafzo Official Collection.`,
      highlights: ['Official Warranty', 'Express Delivery'],
      specs: {},
      colors: [{ name: 'Default', hex: '#0582ff' }],
    };

    addToCart(productItem, 1);
    setAddedIds((prev) => ({ ...prev, [p.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [p.id]: false }));
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="shop" onSearchChange={(term) => setSearchQuery(term)} />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="Product"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Product' },
        ]}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-16 space-y-16">
        {/* Top Bar: "Product List" + Search bar + Showing count + Short By */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
          {/* Main Title: Product List */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
            Product List
          </h2>

          {/* Right Action Controls from Figma 97:528 */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* Search Pill Input: border rounded-[50px] */}
            <div className="relative flex items-center bg-[#f6f6f6] dark:bg-[#041221] border border-slate-300 dark:border-slate-700/80 hover:border-[#449df6] rounded-full px-4 py-2.5 w-full sm:w-[260px] transition-colors">
              <div className="w-5 h-5 relative shrink-0 mr-3 flex items-center justify-center">
                <Image
                  src="/assets/figma/imgSearchPill.svg"
                  alt="Search"
                  width={18}
                  height={18}
                />
              </div>
              <input
                type="text"
                placeholder="Search..............."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            {/* Showing count */}
            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal whitespace-nowrap">
              Showing 9 of 15 Product
            </span>

            {/* Short By Pill: bg-[#f6f6f6] in Figma, dark styled with rounded-full */}
            <div className="relative flex items-center bg-[#f6f6f6] dark:bg-[#041221] border border-slate-300 dark:border-slate-700/80 hover:border-[#449df6] rounded-full px-4 py-2.5 transition-colors cursor-pointer">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium focus:outline-none appearance-none pr-6 cursor-pointer"
              >
                <option value="featured" className="bg-white dark:bg-[#041221]">Short By</option>
                <option value="price-low" className="bg-white dark:bg-[#041221]">Price: Low to High</option>
                <option value="price-high" className="bg-white dark:bg-[#041221]">Price: High to Low</option>
                <option value="newest" className="bg-white dark:bg-[#041221]">Newest</option>
              </select>
              <div className="absolute right-3.5 pointer-events-none w-4 h-4 flex items-center justify-center">
                <Image
                  src="/assets/figma/imgChevronShortBy.svg"
                  alt="Dropdown"
                  width={14}
                  height={14}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Content Section: Sidebar (left) + 3x3 Grid (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-10 items-start">
          {/* ======================================================== */}
          {/* LEFT SIDEBAR: Exact structure from Figma 97:535           */}
          {/* ======================================================== */}
          <aside className="bg-[#f6f6f6] dark:bg-[#041221] border border-slate-200 dark:border-[#449df6]/30 rounded-[16px] p-6 sm:p-7 space-y-8 shadow-sm dark:shadow-xl">
            {/* 1. Availability */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Availability</h3>
                <button
                  onClick={() => {
                    setInStockChecked(false);
                    setOutOfStockChecked(false);
                  }}
                  className="text-xs text-[#0582ff] hover:underline font-medium cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-3 text-sm">
                {/* In Stock */}
                <label className="flex items-center gap-3 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer select-none">
                  <div
                    onClick={() => setInStockChecked(!inStockChecked)}
                    className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors ${
                      inStockChecked
                        ? 'border-[#0582ff] bg-[#0582ff]'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#020d18]'
                    }`}
                  >
                    {inStockChecked && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <span>In Stock (8)</span>
                </label>

                {/* Out Of Stock (checked in Figma screenshot) */}
                <label className="flex items-center gap-3 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer select-none">
                  <div
                    onClick={() => setOutOfStockChecked(!outOfStockChecked)}
                    className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors ${
                      outOfStockChecked
                        ? 'border-[#0582ff] bg-[#0582ff]'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#020d18]'
                    }`}
                  >
                    {outOfStockChecked && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <span>Out Of Stock (6)</span>
                </label>
              </div>
            </div>

            <div className="h-px bg-slate-200 dark:bg-slate-800" />

            {/* 2. Category */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Category</h3>
                <button
                  onClick={() => setSelectedCategories([])}
                  className="text-xs text-[#0582ff] hover:underline font-medium cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-3 text-sm">
                {CATEGORIES_LIST.map((cat) => {
                  const isChecked = selectedCategories.includes(cat.name);
                  return (
                    <label
                      key={cat.name}
                      onClick={() => handleToggleCategory(cat.name)}
                      className="flex items-center gap-3 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer select-none"
                    >
                      <div
                        className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors ${
                          isChecked
                            ? 'border-[#0582ff] bg-[#0582ff]'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#020d18]'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <span>
                        {cat.name} ({cat.count})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-slate-200 dark:bg-slate-800" />

            {/* 3. Colour */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Colour</h3>
                <button
                  onClick={() => setSelectedColour('')}
                  className="text-xs text-[#0582ff] hover:underline font-medium cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {COLOURS_LIST.map((col) => {
                  const isSelected = selectedColour === col.name;
                  return (
                    <button
                      key={col.name}
                      onClick={() => setSelectedColour(isSelected ? '' : col.name)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0582ff] bg-[#0582ff]/20 text-[#0582ff] dark:text-white font-semibold'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020d18] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-700 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>
                        {col.name} ({col.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-slate-200 dark:bg-slate-800" />

            {/* 4. Size */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Size</h3>
                <button
                  onClick={() => setSelectedSize('')}
                  className="text-xs text-[#0582ff] hover:underline font-medium cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {SIZES_LIST.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-fit px-5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#0582ff] text-white shadow-[0_0_12px_rgba(5,130,255,0.4)]'
                          : 'bg-white dark:bg-[#020d18] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* ======================================================== */}
          {/* RIGHT PRODUCT GRID: Exact 3x3 layout from Figma          */}
          {/* ======================================================== */}
          <div className="lg:col-span-3 space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-7">
              {GRID_PRODUCTS.map((prod, idx) => (
                <div
                  key={`${prod.id}-${idx}`}
                  className="flex flex-col justify-between space-y-4 group"
                >
                  {/* Card Image Box with Blue Flare Background from Figma */}
                  <div className="relative w-full h-[320px] sm:h-[347px] rounded-[14px] border border-slate-200 dark:border-[#449df6]/60 overflow-hidden bg-slate-50 dark:bg-[#031326] p-6 flex items-center justify-center shadow-sm dark:shadow-lg group-hover:border-[#0582ff] transition-all duration-300">
                    {/* Background flare image from Figma: imgRectangle889.png */}
                    <div className="absolute inset-0 pointer-events-none select-none">
                      <Image
                        src="/assets/figma/imgRectangle889.png"
                        alt="Background Flare"
                        fill
                        className="object-cover opacity-0 dark:opacity-90 group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>

                    {/* Corner Badges matching Figma screenshot */}
                    {prod.badge && prod.badgePosition === 'top-left' && (
                      <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-[4px] bg-[#0258b8] text-white text-xs font-bold tracking-wide shadow-md">
                        {prod.badge}
                      </span>
                    )}

                    {prod.badge && prod.badgePosition === 'top-right' && (
                      <span className="absolute top-4 right-4 z-10 px-3.5 py-1 rounded-full bg-white dark:bg-[#020d18]/90 border border-slate-300 dark:border-slate-600/80 text-slate-900 dark:text-white text-xs font-medium tracking-wide shadow-md backdrop-blur-sm">
                        {prod.badge}
                      </span>
                    )}

                    {/* Center Product Image */}
                    <div className="relative w-full h-[220px] sm:h-[240px] z-10 group-hover:scale-105 transition-transform duration-500">
                      <Image
                        src={prod.image}
                        alt={prod.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>

                  {/* Title & Price on the SAME LINE from Figma */}
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white capitalize tracking-tight">
                      {prod.name}
                    </h3>
                    <span className="text-lg sm:text-xl font-bold text-[#0582ff]">
                      ${prod.price}
                    </span>
                  </div>

                  {/* Add to Cart Button: Full Width Pill with Plus Circle Icon */}
                  <button
                    onClick={() => handleAddToCart(prod)}
                    className="w-full py-3 px-5 rounded-full border border-slate-300 dark:border-slate-700/80 hover:border-[#0582ff] bg-white dark:bg-[#041221] hover:bg-[#0582ff] text-slate-900 dark:text-white hover:text-white font-medium text-sm flex items-center justify-center gap-3 transition-all cursor-pointer shadow-sm active:scale-95 group/btn"
                  >
                    {addedIds[prod.id] ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-white" />
                        <span className="font-semibold">Added to Cart!</span>
                      </>
                    ) : (
                      <>
                        <div className="w-5 h-5 relative shrink-0">
                          <Image
                            src="/assets/figma/imgPlusCircle.svg"
                            alt="Add"
                            width={20}
                            height={20}
                            className="dark:invert-0 invert group-hover/btn:invert-0"
                          />
                        </div>
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* BOTTOM SECTION: "Selline Product" from Figma 97:537       */}
        {/* ======================================================== */}
        <section className="space-y-8 pt-8 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
            {/* Left Bento: Mega Sale 70% Banner */}
            <div className="keep-dark relative rounded-[16px] overflow-hidden bg-[#020d18] bg-gradient-to-b from-[#031326] to-[#020d18] border border-[#449df6]/40 p-6 flex flex-col justify-between min-h-[380px] shadow-xl">
              <div className="absolute inset-0 opacity-40">
                <Image
                  src="/assets/figma/imgImage63.png"
                  alt="Mega Sale Glow"
                  fill
                  className="object-cover"
                />
              </div>

              <div className="relative z-10 space-y-1">
                <h4 className="text-2xl font-bold text-white font-serif italic">
                  Mega Sale
                </h4>
                <div className="text-sm font-semibold text-slate-300">
                  Save Up to <span className="text-2xl font-black text-[#ffd220]">70%</span> OFF
                </div>
              </div>

              {/* Phone in hand graphic */}
              <div className="relative w-full h-[220px] z-10 my-auto">
                <Image
                  src="/assets/figma/imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png"
                  alt="Smartphone Mega Sale"
                  fill
                  className="object-contain"
                />
              </div>

              <Link
                href="/discount"
                className="relative z-10 w-full py-2.5 rounded-full bg-[#0582ff] text-center font-bold text-xs text-white uppercase tracking-wider hover:bg-[#046fd8] transition-colors shadow-md"
              >
                Shop Mega Deals
              </Link>
            </div>

            {/* Right Bento: Explore Best Selling Product Banner */}
            <div className="keep-dark lg:col-span-3 relative rounded-[16px] overflow-hidden border border-[#449df6]/50 bg-[#020d18] p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-xl">
              <div className="absolute inset-0 opacity-60">
                <Image
                  src="/assets/figma/imgRectangle889.png"
                  alt="Best Selling Background"
                  fill
                  className="object-cover"
                />
              </div>

              <div className="relative z-10 max-w-md space-y-4 text-center sm:text-left">
                <h3 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
                  Explore Best Selling Product
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed font-normal">
                  Discover the products our customers love the most. From powerful laptops and smartphones to high-fidelity audio.
                </p>
                <div>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0582ff] hover:text-white transition-colors"
                  >
                    <span>View All</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="relative w-[280px] sm:w-[360px] h-[220px] sm:h-[260px] z-10 shrink-0">
                <Image
                  src="/assets/figma/imgImage64.png"
                  alt="Laptop Showcase"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>

          {/* 3 Featured Products Slider Row from Figma 97:583 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {BEST_SELLING_ROW.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-[#041221] rounded-[16px] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 hover:border-[#0582ff] transition-all shadow-sm dark:shadow-lg group"
              >
                <div className="relative w-full h-[200px] rounded-xl bg-slate-100 dark:bg-[#020d18] border border-slate-200 dark:border-slate-800/80 p-4 flex items-center justify-center overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#0582ff] uppercase tracking-wider">
                    {item.category}
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">{item.name}</h4>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">({item.reviewsCount})</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-2 pt-2">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">${item.price}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                      ${item.originalPrice}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() =>
                    handleAddToCart({
                      id: item.id,
                      name: item.name,
                      category: item.category,
                      price: item.price,
                      image: item.image,
                    })
                  }
                  className="w-full py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:border-[#0582ff] bg-white dark:bg-transparent hover:bg-[#0582ff] text-slate-800 dark:text-white hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
