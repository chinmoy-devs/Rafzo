'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { TiltCard, TiltLayer } from '@/components/motion/Pointer';
import { Reveal } from '@/components/motion/Reveal';
import { BestSellingBentoSection } from '@/components/home/BestSellingBentoSection';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';
import {
  Check,
  CheckCircle2,
  ChevronDown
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
  colors?: string[];
  sizes?: string[];
  inStock?: boolean;
}

// Exactly 9 products matching the 3x3 grid in Figma node 94:2 / 97:534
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
    colors: ['Blue', 'White'],
    sizes: ['Large', 'Medium'],
    inStock: true,
  },
  {
    id: 'prod-p2',
    name: 'Laptops',
    category: 'Laptop',
    price: 999,
    image: '/assets/figma/imgImage56.png',
    colors: ['White', 'Red'],
    sizes: ['Large'],
    inStock: true,
  },
  {
    id: 'prod-p3',
    name: 'Headphones',
    category: 'Headphone',
    price: 129,
    badge: 'Trending',
    badgePosition: 'top-right',
    badgeStyle: 'trending',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    colors: ['Blue', 'Green'],
    sizes: ['Medium', 'Small'],
    inStock: false,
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
    colors: ['Blue', 'White'],
    sizes: ['Large'],
    inStock: true,
  },
  {
    id: 'prod-p5',
    name: 'Laptops',
    category: 'Laptop',
    price: 999,
    image: '/assets/figma/imgImage56.png',
    colors: ['White', 'Red'],
    sizes: ['Medium'],
    inStock: true,
  },
  {
    id: 'prod-p6',
    name: 'Headphones',
    category: 'Headphone',
    price: 129,
    badge: 'Trending',
    badgePosition: 'top-right',
    badgeStyle: 'trending',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    colors: ['Blue', 'Green'],
    sizes: ['Small'],
    inStock: false,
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
    colors: ['Blue', 'White'],
    sizes: ['Large'],
    inStock: true,
  },
  {
    id: 'prod-p8',
    name: 'Laptops',
    category: 'Laptop',
    price: 999,
    image: '/assets/figma/imgImage56.png',
    colors: ['White', 'Red'],
    sizes: ['Medium'],
    inStock: true,
  },
  {
    id: 'prod-p9',
    name: 'Headphones',
    category: 'Headphone',
    price: 129,
    badge: 'Trending',
    badgePosition: 'top-right',
    badgeStyle: 'trending',
    image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
    colors: ['Blue', 'Green'],
    sizes: ['Large', 'Medium'],
    inStock: false,
  },
];

// Category names come from the products, so a new product brings its own filter
const CATEGORIES = [...new Set(GRID_PRODUCTS.map((p) => p.category))];

const COLOURS = [
  { name: 'White', hex: '#ffffff', hasBorder: true },
  { name: 'Red', hex: '#ef4444' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Blue', hex: '#0582ff' },
];

const SIZES = ['Large', 'Medium', 'Small'];

interface Filters {
  /** 'in' and / or 'out'. Nothing ticked means no limit, here and in every other group. */
  stock: string[];
  categories: string[];
  colour: string;
  size: string;
}
const NO_FILTERS: Filters = { stock: [], categories: [], colour: '', size: '' };

const matches = (p: ShopProduct, f: Filters, query: string) => {
  const q = query.trim().toLowerCase();
  return (
    (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) &&
    (!f.stock.length || f.stock.includes(p.inStock ? 'in' : 'out')) &&
    (!f.categories.length || f.categories.includes(p.category)) &&
    (!f.colour || !!p.colors?.includes(f.colour)) &&
    (!f.size || !!p.sizes?.includes(f.size))
  );
};

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

function FilterGroup({ title, active, onClear, children }: { title: string; active: boolean; onClear: () => void; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="float-left text-xl sm:text-2xl font-normal text-slate-900 dark:text-white leading-[1.14]">{title}</legend>
      <button
        type="button"
        onClick={onClear}
        disabled={!active}
        aria-label={`Clear ${title}`}
        className="float-right text-base text-[#0258b8] dark:text-[#449df6] hover:underline font-normal cursor-pointer disabled:invisible"
      >
        Clear
      </button>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function CheckRow({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-3 py-[7px] text-base text-slate-900 dark:text-slate-200 cursor-pointer select-none">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={`w-6 h-6 shrink-0 rounded-[4px] border flex items-center justify-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#0582ff] ${
          checked ? 'border-[#0258b8] bg-[#0258b8] text-white' : 'border-[#c2c9d2] dark:border-slate-600 bg-white dark:bg-[#020d18]'
        }`}
      >
        {checked && <Check className="w-4 h-4 stroke-[2.5]" />}
      </span>
      <span>
        {label} ({count})
      </span>
    </label>
  );
}

/** Takes over a search that was started from the menu of another page (/shop?q=...). */
function SearchFromUrl({ onSearch }: { onSearch: (term: string) => void }) {
  const term = useSearchParams().get('q');
  useEffect(() => {
    if (!term) return;
    onSearch(term);
    smoothScrollTo('#products', -40);
  }, [term, onSearch]);
  return null;
}

export default function ShopPage() {
  const { addToCart } = useCart();

  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  // On small screens the filters are folded away, so the products come first
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const setFilter = (change: Partial<Filters>) => setFilters((prev) => ({ ...prev, ...change }));
  const activeFilters = filters.stock.length + filters.categories.length + (filters.colour ? 1 : 0) + (filters.size ? 1 : 0);

  /** How many products an option gives next to what is chosen in the other groups. */
  const count = (option: Partial<Filters>) =>
    GRID_PRODUCTS.filter((p) => matches(p, { ...filters, ...option }, searchQuery)).length;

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
        : (p.badge === '25% OFF' ? 25 : 0),
      category: p.category,
      brand: 'Rafzo',
      rating: 4.8,
      reviewsCount: 320,
      stock: p.inStock ? 20 : 0,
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

  const displayedProducts = useMemo(() => {
    const list = GRID_PRODUCTS.filter((p) => matches(p, filters, searchQuery));

    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [searchQuery, sortBy, filters]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      {/* Top Header Navigation */}
      <Header activeNav="shop" onSearchChange={setSearchQuery} />
      <Suspense>
        <SearchFromUrl onSearch={setSearchQuery} />
      </Suspense>

      {/* Hero Banner with Figma breadcrumbs and background: stays dark cyber in both light and dark modes */}
      <PageHeroBanner
        title="Product"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Product' },
        ]}
      />

      <main id="products" className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-16 space-y-12">
        {/* ======================================================== */}
        {/* Top Bar: "Product List" + Search bar + Showing count + Short By */}
        {/* Figma Node 97:529                                        */}
        {/* ======================================================== */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
          {/* Main Title: Product List (Figma Node 96:5) */}
          <h2 className="text-3xl sm:text-4xl lg:text-[50px] font-normal leading-[1.14] tracking-tight text-slate-900 dark:text-white font-sans">
            Product List
          </h2>

          {/* Right Action Controls from Figma 97:528 */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* Search Pill Input (Figma Node 97:521): border border-[#d4d4d8] rounded-[50px] */}
            <div className="relative flex items-center bg-white dark:bg-[#071324] border border-[#d4d4d8] dark:border-slate-700/80 hover:border-[#449df6] rounded-full px-4 py-2.5 sm:py-3 w-full sm:w-[320px] transition-colors shadow-sm">
              <div className="w-6 h-6 relative shrink-0 mr-2.5 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M17 17L21 21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#D3D3D3"/>
                  <path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#D3D3D3"/>
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search..............."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-[#9ca3af] dark:placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            {/* Showing count (Figma Node 97:522) */}
            <span className="text-sm sm:text-base text-[#78838e] dark:text-slate-400 font-normal whitespace-nowrap">
              Showing {displayedProducts.length} of {GRID_PRODUCTS.length} Product
            </span>

            {/* Short By Pill (Figma Node 97:527): bg-[#f6f6f6] in Figma */}
            <div className="relative flex items-center bg-[#f6f6f6] dark:bg-[#071324] border border-slate-200 dark:border-slate-700/80 hover:border-[#449df6] rounded-full px-5 py-2.5 sm:py-3 transition-colors cursor-pointer shadow-sm">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-sm sm:text-base text-slate-900 dark:text-white font-normal focus:outline-none appearance-none pr-7 cursor-pointer"
              >
                <option value="featured" className="bg-white dark:bg-[#071324]">Short By</option>
                <option value="price-low" className="bg-white dark:bg-[#071324]">Price: Low to High</option>
                <option value="price-high" className="bg-white dark:bg-[#071324]">Price: High to Low</option>
                <option value="newest" className="bg-white dark:bg-[#071324]">Newest</option>
              </select>
              <div className="absolute right-3.5 pointer-events-none w-5 h-5 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-black dark:text-white">
                  <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* Content Section: Sidebar (left) + 3x3 Grid (right)       */}
        {/* Figma Node 97:535                                        */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-10 items-start">
          {/* ======================================================== */}
          {/* LEFT SIDEBAR: Exact structure from Figma Node 97:275     */}
          {/* ======================================================== */}
          <div id="categories" className="w-full scroll-mt-24">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters}
              aria-controls="shop-filters"
              className="lg:hidden w-full h-[52px] px-6 flex items-center justify-between rounded-full bg-[#f6f6f6] dark:bg-[#071324] border border-slate-200 dark:border-blue-900/40 text-base font-medium text-slate-900 dark:text-white cursor-pointer"
            >
              Filters{activeFilters > 0 && ` (${activeFilters})`}
              <ChevronDown size={20} aria-hidden="true" className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>

            <aside
              id="shop-filters"
              aria-label="Filters"
              className={`${showFilters ? 'block mt-3' : 'hidden'} lg:block lg:mt-0 bg-[#f6f6f6] dark:bg-[#071324] border border-slate-200 dark:border-blue-900/40 rounded-[12px] p-5 sm:p-6 space-y-6 shadow-sm`}
            >
              <FilterGroup title="Availability" active={filters.stock.length > 0} onClear={() => setFilter({ stock: [] })}>
                <CheckRow label="In Stock" count={count({ stock: ['in'] })} checked={filters.stock.includes('in')} onChange={() => setFilter({ stock: toggle(filters.stock, 'in') })} />
                <CheckRow label="Out Of Stock" count={count({ stock: ['out'] })} checked={filters.stock.includes('out')} onChange={() => setFilter({ stock: toggle(filters.stock, 'out') })} />
              </FilterGroup>

              <div className="h-px bg-[#e5e7eb] dark:bg-slate-800" />

              <FilterGroup title="Category" active={filters.categories.length > 0} onClear={() => setFilter({ categories: [] })}>
                {CATEGORIES.map((name) => (
                  <CheckRow
                    key={name}
                    label={name}
                    count={count({ categories: [name] })}
                    checked={filters.categories.includes(name)}
                    onChange={() => setFilter({ categories: toggle(filters.categories, name) })}
                  />
                ))}
              </FilterGroup>

              <div className="h-px bg-[#e5e7eb] dark:bg-slate-800" />

              <FilterGroup title="Colour" active={!!filters.colour} onClear={() => setFilter({ colour: '' })}>
                <div className="grid grid-cols-2 gap-2">
                  {COLOURS.map((col) => {
                    const isSelected = filters.colour === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setFilter({ colour: isSelected ? '' : col.name })}
                        className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[100px] text-sm sm:text-base font-normal whitespace-nowrap transition-all cursor-pointer ${
                          isSelected ? 'bg-[#0258b8] text-white shadow-sm' : 'bg-[#e8e8e8] dark:bg-[#020d18] text-black dark:text-white border border-transparent dark:border-slate-700/80 hover:bg-slate-300 dark:hover:border-[#0582ff]'
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full shrink-0 ${col.hasBorder ? 'border border-slate-300' : ''}`}
                          style={{ backgroundColor: col.hex }}
                        />
                        <span>
                          {col.name} ({count({ colour: col.name })})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </FilterGroup>

              <div className="h-px bg-[#e5e7eb] dark:bg-slate-800" />

              <FilterGroup title="Size" active={!!filters.size} onClear={() => setFilter({ size: '' })}>
                <div className="flex flex-col gap-2.5">
                  {SIZES.map((size) => {
                    const isSelected = filters.size === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setFilter({ size: isSelected ? '' : size })}
                        className={`w-fit px-5 py-1.5 rounded-[100px] text-base font-normal transition-all cursor-pointer ${
                          isSelected ? 'bg-[#0258b8] text-white shadow-sm' : 'bg-[#e8e8e8] dark:bg-[#020d18] text-black dark:text-white border border-transparent dark:border-slate-700/80 hover:bg-slate-300 dark:hover:border-[#0582ff]'
                        }`}
                      >
                        {size} ({count({ size })})
                      </button>
                    );
                  })}
                </div>
              </FilterGroup>

              <button
                type="button"
                onClick={() => {
                  setShowFilters(false);
                  smoothScrollTo('#products', -40);
                }}
                className="lg:hidden w-full h-12 rounded-full bg-[#0258b8] text-white text-base font-medium cursor-pointer"
              >
                Show {displayedProducts.length} {displayedProducts.length === 1 ? 'product' : 'products'}
              </button>
            </aside>
          </div>

          {/* ======================================================== */}
          {/* RIGHT PRODUCT GRID: Exact 3x3 layout from Figma          */}
          {/* Figma Node 97:534                                        */}
          {/* ======================================================== */}
          <div className="lg:col-span-3 space-y-10">
            {displayedProducts.length === 0 && (
              <div className="py-20 text-center">
                <p className="text-2xl text-slate-900 dark:text-white">No products match your filters</p>
                <button
                  type="button"
                  onClick={() => {
                    setFilters(NO_FILTERS);
                    setSearchQuery('');
                  }}
                  className="mt-6 h-12 px-7 rounded-full bg-[#0258b8] text-white text-base font-medium cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-7">
              {displayedProducts.map((prod, idx) => (
                <Reveal
                  key={prod.id}
                  y={90}
                  delay={(idx % 3) * 0.08}
                  className="flex flex-col justify-between space-y-4 group"
                >
                  {/* Card Image Box with Blue Flare Background from Figma Node 96:21 */}
                  <TiltCard className="relative rounded-[12px]">
                    <div className="relative w-full h-[320px] sm:h-[347px] rounded-[12px] border border-[#449df6] overflow-hidden bg-[#071324] p-6 flex items-center justify-center shadow-md group-hover:border-[#0582ff] transition-all duration-300">
                      {/* Background flare image from Figma: imgRectangle889.png */}
                      <div className="absolute inset-0 pointer-events-none select-none">
                        <Image
                          src="/assets/figma/imgRectangle889.png"
                          alt="Card Backdrop"
                          fill
                          sizes="400px"
                          className="object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>

                      {/* Corner Badges matching Figma Node 96:23 & 96:51 */}
                      {prod.badge && prod.badgePosition === 'top-left' && (
                        <span className="absolute top-4 left-4 z-10 px-3.5 py-1 rounded-[50px] bg-[#0258b8] text-white text-sm font-normal tracking-wide shadow-sm">
                          {prod.badge}
                        </span>
                      )}

                      {prod.badge && prod.badgePosition === 'top-right' && (
                        <span className="absolute top-4 right-4 z-10 px-3.5 py-1 rounded-[50px] bg-white text-black text-sm font-normal tracking-wide shadow-sm">
                          {prod.badge}
                        </span>
                      )}

                      {/* Center Product Image */}
                      <TiltLayer depth={36} className="relative w-full h-[220px] sm:h-[240px] z-10">
                        <Image
                          src={prod.image}
                          alt={prod.name}
                          fill
                          sizes="320px"
                          className="object-contain group-hover:scale-110 transition-transform duration-700 ease-out"
                        />
                      </TiltLayer>
                    </div>
                  </TiltCard>

                  {/* Title & Price on the SAME LINE from Figma Node 96:26 */}
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-2xl font-normal text-slate-900 dark:text-white capitalize tracking-tight font-sans">
                      {prod.name}
                    </h3>
                    <span className="text-xl font-medium text-[#0582ff]">
                      ${prod.price}
                    </span>
                  </div>

                  {/* Add to Cart Button (Figma Node 96:29): Pill with Plus Circle Icon */}
                  <button
                    type="button"
                    onClick={() => handleAddToCart(prod)}
                    disabled={!prod.inStock}
                    className="disabled:pointer-events-none disabled:shadow-none disabled:border-transparent disabled:bg-[#e9edf2] dark:disabled:bg-[#0d1b2d] disabled:text-[#55637a] dark:disabled:text-[#a9b8cb] w-fit py-2.5 px-4 rounded-[50px] border border-[#f0f0f0] dark:border-slate-700/80 hover:border-[#0258b8] bg-[#f9f9f9] dark:bg-[#071324] hover:bg-[#0258b8] dark:hover:bg-[#0582ff] text-slate-900 dark:text-white hover:text-white font-normal text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-95 group/btn"
                  >
                    {!prod.inStock ? (
                      'Out of Stock'
                    ) : addedIds[prod.id] ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 group-hover/btn:text-white" />
                        <span className="font-medium text-emerald-600 dark:text-emerald-400 group-hover/btn:text-white">
                          Added to Cart!
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="w-5 h-5 relative shrink-0 flex items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="text-[#020D18] dark:text-white group-hover/btn:text-white"
                          >
                            <path
                              d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              stroke="currentColor"
                            />
                            <path
                              d="M12 8V16M16 12H8"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              stroke="currentColor"
                            />
                          </svg>
                        </div>
                        <span className="whitespace-nowrap">Add to Cart</span>
                      </>
                    )}
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* ======================================================== */}
      {/* POST-PRODUCT BENTO SECTION                               */}
      {/* User Instruction:                                        */}
      {/* "r home page ar faqs ar por je section ta ase aita      */}
      {/*  product page ar item gular pore call kore dibo karon    */}
      {/*  duitar e design same."                                  */}
      {/* ======================================================== */}
      <BestSellingBentoSection />

      {/* Site Footer */}
      <Footer />
    </div>
  );
}
