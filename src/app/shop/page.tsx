'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { BestSellingBentoSection } from '@/components/home/BestSellingBentoSection';
import { Digit } from '@/components/motion/Countdown';
import { TextReveal } from '@/components/motion/TextReveal';
import { Aisle } from '@/components/shop/Aisle';
import { CategoryShelf } from '@/components/shop/CategoryShelf';
import { ShopCard } from '@/components/shop/ShopCard';
import { ShopDock } from '@/components/shop/ShopDock';
import { Filters, NO_FILTERS, Sort, findProducts, toggle } from '@/components/shop/filters';
import { spansFor } from '@/components/shop/spans';
import { useCatalog } from '@/lib/context/CatalogContext';
import { clamp } from '@/lib/film/math';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';
import '@/components/product/product.css';
import '@/components/shop/shop.css';

/** Takes over a search that was started from the menu of another page (/shop?q=...). */
function SearchFromUrl({ onSearch }: { onSearch: (term: string) => void }) {
  const term = useSearchParams().get('q');
  useEffect(() => {
    if (!term) return;
    onSearch(term);
    smoothScrollTo('#products');
  }, [term, onSearch]);
  return null;
}

/** The pictures turn a little while their card crosses the screen. */
function useTurningPictures(grid: React.RefObject<HTMLElement | null>) {
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const cards = [...(grid.current?.querySelectorAll<HTMLElement>('.shop-card') ?? [])];
      const places = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        const { top, height } = places[i];
        if (top > window.innerHeight + 200 || top + height < -200) return;
        const across = (top + height / 2 - window.innerHeight / 2) / (window.innerHeight / 2 + height / 2);
        card.style.setProperty('--across', clamp(across, -1, 1).toFixed(3));
      });
    };
    const request = () => {
      frame ||= requestAnimationFrame(draw);
    };
    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [grid, reduced]);
}

export default function ShopPage() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('featured');
  const grid = useRef<HTMLUListElement>(null);
  useTurningPictures(grid);

  const catalog = useCatalog().products;
  const products = findProducts(catalog, filters, query, sort);
  const spans = spansFor(products.length);
  const count = (option: Partial<Filters>) => findProducts(catalog, { ...filters, ...option }, query, sort).length;

  /** A new choice starts at the first product again, also when it is made far down the list. */
  const backToTop = useCallback(() => {
    if (grid.current && grid.current.getBoundingClientRect().top < 0) smoothScrollTo('#shop-grid', -170);
  }, []);
  const choose = (next: Filters) => {
    setFilters(next);
    backToTop();
  };
  const search = useCallback(
    (term: string) => {
      setQuery(term);
      backToTop();
    },
    [backToTop]
  );

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <Header activeNav="shop" onSearchChange={search} />
      <Suspense>
        <SearchFromUrl onSearch={setQuery} />
      </Suspense>

      <main className="flex-1 w-full">
        <Aisle />

        <section id="products" className="shop-list">
          <div className="shop-head">
            <TextReveal text="Product List" className="product-heading" />
            <p className="shop-count" role="status">
              <span className="sr-only">{products.length} products</span>
              <span aria-hidden="true" className="flex tabular-nums">
                {[...String(products.length)].map((digit, i, all) => (
                  <Digit key={all.length - i} value={digit} />
                ))}
              </span>
              <span aria-hidden="true">{products.length === 1 ? 'product' : 'products'}</span>
            </p>
          </div>

          <CategoryShelf
            chosen={filters.categories}
            onToggle={(name) => choose({ ...filters, categories: toggle(filters.categories, name) })}
            onClear={() => choose({ ...filters, categories: [] })}
          />

          {products.length === 0 && (
            <div className="shop-empty">
              <p>No products match your filters</p>
              <button
                type="button"
                className="shop-show"
                onClick={() => {
                  setFilters(NO_FILTERS);
                  setQuery('');
                }}
              >
                Clear all filters
              </button>
            </div>
          )}

          <ul id="shop-grid" ref={grid} className="shop-grid">
            <AnimatePresence mode="popLayout">
              {products.map((product, i) => (
                <ShopCard key={product.slug} product={product} span={spans[i]} />
              ))}
            </AnimatePresence>
          </ul>

          <ShopDock
            filters={filters}
            onFilters={choose}
            query={query}
            onQuery={search}
            sort={sort}
            onSort={(next) => {
              setSort(next);
              backToTop();
            }}
            count={count}
            shown={products.length}
          />
        </section>
      </main>

      {/* The home page has the same section after its FAQs */}
      <BestSellingBentoSection />
      <Footer />
    </div>
  );
}
