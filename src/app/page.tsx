'use client';

import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { HeroSection } from '@/components/home/HeroSection';
import { CategorySection } from '@/components/home/CategorySection';
import { FeaturedProductsSection } from '@/components/home/FeaturedProductsSection';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { ClientTestimonialSection } from '@/components/home/ClientTestimonialSection';
import { BestSellingBentoSection } from '@/components/home/BestSellingBentoSection';
import { Footer } from '@/components/layout/Footer';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    const elem = document.getElementById('featured');
    if (elem) elem.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCategorySelect = (slug: string) => {
    const elem = document.getElementById('featured');
    if (elem) elem.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#020d18] text-slate-900 dark:text-white selection:bg-[#0582ff] selection:text-white transition-colors duration-200">
      {/* Figma Dev Mode Header */}
      <Header onSearchChange={handleSearchChange} />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <HeroSection />

        {/* 2. Shop By Category */}
        <CategorySection onSelectCategory={handleCategorySelect} />

        {/* 3. Featured Products */}
        <FeaturedProductsSection />

        {/* 4. New Arrivals Product & Upgrade Your Tech Flash Deal */}
        <NewArrivalsSection />

        {/* 5. What About Client Say (Testimonials) */}
        <ClientTestimonialSection />

        {/* 6. Best Selling & Mega Sale Bento */}
        <BestSellingBentoSection />
      </main>

      {/* 7. Monumental Rafzo Footer */}
      <Footer />
    </div>
  );
}
