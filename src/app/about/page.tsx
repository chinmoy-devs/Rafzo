import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CompanyStory } from '@/components/about/CompanyStory';
import { MissionVision } from '@/components/about/MissionVision';
import { Unboxing } from '@/components/about/Unboxing';
import { CategorySection } from '@/components/home/CategorySection';
import { ClientTestimonialSection } from '@/components/home/ClientTestimonialSection';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <Header activeNav="about" />
      <main className="flex-1 w-full">
        <Unboxing />
        <MissionVision />
        <CompanyStory />
        <CategorySection />
        <ClientTestimonialSection />
      </main>
      <Footer />
    </div>
  );
}
