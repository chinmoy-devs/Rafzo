import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { BuyBar } from '@/components/product/BuyBar';
import { ProductDetails } from '@/components/product/ProductDetails';
import { ProductStage } from '@/components/product/ProductStage';
import { RelatedProducts } from '@/components/product/RelatedProducts';
import { CATALOG, findProduct } from '@/lib/data/catalog';
import '@/components/product/product.css';

export function generateStaticParams() {
  return CATALOG.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const product = findProduct((await params).slug);
  return product ? { title: `${product.name} | Rafzo`, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const product = findProduct((await params).slug);
  if (!product) notFound();

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <Header activeNav="shop" />
      <main className="flex-1 w-full" key={product.slug}>
        {/* The bar with the button stays at the lower edge until this block ends */}
        <div className="relative">
          <ProductStage product={product} />
          <ProductDetails product={product} />
          <BuyBar product={product} />
        </div>
        <RelatedProducts product={product} />
      </main>
      <Footer />
    </div>
  );
}
