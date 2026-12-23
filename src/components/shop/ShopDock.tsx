'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCatalog } from '@/lib/context/CatalogContext';
import { Filters, NO_FILTERS, SIZES, SORTS, Sort, categoriesOf, coloursOf, toggle } from './filters';

interface ShopDockProps {
  filters: Filters;
  onFilters: (filters: Filters) => void;
  query: string;
  onQuery: (query: string) => void;
  sort: Sort;
  onSort: (sort: Sort) => void;
  /** How many products there would be with this option. */
  count: (option: Partial<Filters>) => number;
  shown: number;
}

function Option({ on, onPick, count, children }: { on: boolean; onPick: () => void; count?: number; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className="shop-option">
      {children}
      {count !== undefined && <small>{count}</small>}
    </button>
  );
}

/** Search, filters and sorting in a bar that stays at hand while the products scroll by. */
export function ShopDock({ filters, onFilters, query, onQuery, sort, onSort, count, shown }: ShopDockProps) {
  const { products } = useCatalog();
  const [open, setOpen] = useState(false);
  const dock = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const set = (change: Partial<Filters>) => onFilters({ ...filters, ...change });
  const active = filters.stock.length + filters.categories.length + (filters.colour ? 1 : 0) + (filters.size ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!dock.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div ref={dock} className="shop-dock" data-open={open}>
      <div id="shop-filters" className="shop-panel" inert={!open} data-lenis-prevent>
        <div className="shop-groups">
          <fieldset>
            <legend>Category</legend>
            {categoriesOf(products).map((name) => (
              <Option key={name} on={filters.categories.includes(name)} count={count({ categories: [name] })} onPick={() => set({ categories: toggle(filters.categories, name) })}>
                {name}
              </Option>
            ))}
          </fieldset>
          <fieldset>
            <legend>Availability</legend>
            <Option on={filters.stock.includes('in')} count={count({ stock: ['in'] })} onPick={() => set({ stock: toggle(filters.stock, 'in') })}>
              In Stock
            </Option>
            <Option on={filters.stock.includes('out')} count={count({ stock: ['out'] })} onPick={() => set({ stock: toggle(filters.stock, 'out') })}>
              Out of Stock
            </Option>
          </fieldset>
          <fieldset>
            <legend>Colour</legend>
            {coloursOf(products).map(({ name, hex }) => (
              <Option key={name} on={filters.colour === name} count={count({ colour: name })} onPick={() => set({ colour: filters.colour === name ? '' : name })}>
                <i style={{ background: hex }} aria-hidden="true" />
                {name}
              </Option>
            ))}
          </fieldset>
          <fieldset>
            <legend>Size</legend>
            {SIZES.map((size) => (
              <Option key={size} on={filters.size === size} count={count({ size })} onPick={() => set({ size: filters.size === size ? '' : size })}>
                {size}
              </Option>
            ))}
          </fieldset>
          <fieldset className="shop-sort-group">
            <legend>Sort by</legend>
            {(Object.keys(SORTS) as Sort[]).map((key) => (
              <Option key={key} on={sort === key} onPick={() => onSort(key)}>
                {SORTS[key]}
              </Option>
            ))}
          </fieldset>
        </div>
        <div className="shop-panel-end">
          <button type="button" className="shop-clear" disabled={!active} onClick={() => onFilters(NO_FILTERS)}>
            Clear all
          </button>
          <button type="button" className="shop-show" onClick={() => setOpen(false)}>
            Show {shown} {shown === 1 ? 'product' : 'products'}
          </button>
        </div>
      </div>

      <div className="shop-bar">
        <label className="shop-search">
          <Search size={20} aria-hidden="true" />
          <input type="search" enterKeyHint="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search products" aria-label="Search products" />
        </label>
        <label className="shop-sort">
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => onSort(e.target.value as Sort)}>
            {Object.entries(SORTS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown size={20} aria-hidden="true" />
        </label>
        <button ref={button} type="button" className="shop-filter-button" aria-expanded={open} aria-controls="shop-filters" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden="true" /> : <SlidersHorizontal size={20} aria-hidden="true" />}
          Filters
          {active > 0 && <small>{active}</small>}
        </button>
      </div>
    </div>
  );
}
