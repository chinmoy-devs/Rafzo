import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CutSale } from '@/components/discount/CutSale';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';

export default function DiscountPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <Header activeNav="discount" />
      <main className="flex-1 w-full">
        <CutSale />
        {/* Same sections as on the home page */}
        <NewArrivalsSection />
      </main>
      <Footer />
    </div>
  );
}
