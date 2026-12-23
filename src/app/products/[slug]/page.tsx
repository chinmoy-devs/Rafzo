import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { BuyBar } from '@/components/product/BuyBar';
import { ProductDetails } from '@/components/product/ProductDetails';
import { ProductStage } from '@/components/product/ProductStage';
import { RelatedProducts } from '@/components/product/RelatedProducts';
import { autoSchema, schemaText } from '@/lib/seo';
import { getCatalog } from '@/lib/store';
import '@/components/product/product.css';

// A page added in the admin, or renewed after a change, is finished before it is sent.
// Without this Next.js answers with an error, because the whole page depends on its address.
export const ensureStatic = 'navigation';

export async function generateStaticParams() {
  return (await getCatalog()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getCatalog()).find((p) => p.slug === slug);
  if (!product) return {};
  const { title, description, keywords, canonical, hidden, nofollow } = product.seo ?? {};
  return {
    title: title || `${product.name} | Rafzo`,
    description: description || product.description,
    ...(keywords && { keywords }),
    ...(canonical && { alternates: { canonical } }),
    ...((hidden || nofollow) && { robots: { index: !hidden, follow: !nofollow } }),
  };
}

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaText(product.seo?.schema || JSON.stringify(autoSchema(product))) }} />
      <Header activeNav="shop" />
      <main className="flex-1 w-full" key={product.slug}>
        {/* The bar with the button stays at the lower edge until this block ends */}
        <div className="relative">
          <ProductStage product={product} />
          <ProductDetails product={product} />
          <BuyBar product={product} />
        </div>
        <RelatedProducts catalog={catalog} product={product} />
      </main>
      <Footer />
    </div>
  );
}
