'use client';

import React from 'react';
import { Header } from '@/components/layout/Header';
import { HeroSection } from '@/components/home/HeroSection';
import { CategorySection } from '@/components/home/CategorySection';
import { FeaturedProductsSection } from '@/components/home/FeaturedProductsSection';
import { HeadphonesSection } from '@/components/home/HeadphonesSection';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { ClientTestimonialSection } from '@/components/home/ClientTestimonialSection';
import { BestSellingBentoSection } from '@/components/home/BestSellingBentoSection';
import { VelocityMarquee } from '@/components/motion/VelocityMarquee';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';
import { Footer } from '@/components/layout/Footer';
import type { Review } from '@/lib/data/reviews';

export function HomePage({ reviews }: { reviews: Review[] }) {
  const handleCategorySelect = () => {
    smoothScrollTo('#featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#020d18] text-slate-900 dark:text-white selection:bg-[#0582ff] selection:text-white transition-colors duration-200">
      {/* Figma Dev Mode Header */}
      <Header />

      <main className="flex-1">
        {/* 1. Hero Section: grows into the 3D speaker film */}
        <HeroSection />

        {/* 2. Shop By Category */}
        <CategorySection afterFilm onSelectCategory={handleCategorySelect} />

        <VelocityMarquee items={['Smartwatches', 'Earbuds', 'Headphones', 'Speakers']} />

        {/* 3. Featured Products */}
        <FeaturedProductsSection />

        {/* 3D headphones that turn with the scroll */}
        <HeadphonesSection />

        {/* 4. New Arrivals Product & Upgrade Your Tech Flash Deal */}
        <NewArrivalsSection />

        {/* 5. What About Client Say (Testimonials) */}
        {reviews.length > 0 && <ClientTestimonialSection reviews={reviews} />}

        {/* 6. Best Selling & Mega Sale Bento */}
        <BestSellingBentoSection />
      </main>

      {/* 7. Monumental Rafzo Footer */}
      <Footer />
    </div>
  );
}
