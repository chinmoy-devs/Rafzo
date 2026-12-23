'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { CatalogProduct, getProduct } from '../data/catalog';

interface Site {
  /** The strip at the top of every page, if one is switched on. */
  banner: { id: string; message: string; linkLabel: string; link: string; tone: number } | null;
  /** The menu links to the blog once there is something to read. */
  hasBlog: boolean;
}

const CatalogContext = createContext<CatalogProduct[]>([]);
const SiteContext = createContext<Site>({ banner: null, hasBlog: false });
export const useSite = () => useContext(SiteContext);

/** Hands the products of the database to every component, once for the whole page. */
export function CatalogProvider({ products, site, children }: { products: CatalogProduct[]; site: Site; children: React.ReactNode }) {
  return (
    <SiteContext.Provider value={site}>
      <CatalogContext.Provider value={products}>{children}</CatalogContext.Provider>
    </SiteContext.Provider>
  );
}

export function useCatalog() {
  const products = useContext(CatalogContext);
  return useMemo(
    () => ({
      products,
      /** For the slugs that a section of the home page is designed around (HOME_SLUGS). */
      get: (slug: string) => products.find((product) => product.slug === slug) ?? getProduct(slug),
    }),
    [products]
  );
}
