'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { CategorySection } from '@/components/home/CategorySection';
import { ClientTestimonialSection } from '@/components/home/ClientTestimonialSection';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="about" />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="About Us"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About Us' },
        ]}
        subtitle="Empowering smarter living through high-fidelity electronics, human-centric design, and next-generation innovation."
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-16 sm:py-24 space-y-24">
        {/* Section: About Rafzo Techmart */}
        <section className="w-full bg-slate-50 dark:bg-[#041221] rounded-[24px] border border-slate-200 dark:border-[#449df6]/30 p-8 sm:p-14 lg:p-16 text-slate-900 dark:text-white shadow-sm dark:shadow-2xl relative overflow-hidden">
          <div className="max-w-[1000px] mx-auto flex flex-col items-center text-center space-y-6 mb-12 sm:mb-16">
            <span className="px-4 py-1.5 rounded-full bg-[#0582ff]/10 text-[#0582ff] font-semibold text-xs tracking-wider uppercase">
              Who We Are
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
              About Rafzo Techmart
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl font-normal">
              We started with a simple mission: to make high-quality technology accessible to everyone.
              From everyday essentials to the latest innovations, we offer carefully selected electronics
              designed to enhance the way you live, work, and connect.
            </p>
          </div>

          {/* 3-Column Bento Cards from Figma */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Left Bento: Image Frame */}
            <div className="relative bg-white dark:bg-[#020d18] rounded-[16px] border border-slate-200 dark:border-[#449df6]/40 p-6 flex flex-col items-center justify-center min-h-[380px] shadow-sm overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-[#449df6]/5 to-transparent pointer-events-none" />
              <div className="relative w-full h-[280px] transition-transform duration-500 group-hover:scale-105">
                <Image
                  src="/assets/figma/imgImage66.png"
                  alt="Precision Electronics"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="w-full text-center mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Precision Hardware
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  Engineered For Excellence
                </p>
              </div>
            </div>

            {/* Center Bento: Mission & Vision Stacked Cards */}
            <div className="flex flex-col gap-6 justify-between">
              {/* Mission Card */}
              <div className="bg-white dark:bg-[#020d18] rounded-[16px] p-7 border border-slate-200 dark:border-[#449df6]/40 shadow-sm flex flex-col justify-between flex-1 relative overflow-hidden group hover:border-[#0582ff] transition-colors">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#0582ff] flex items-center justify-center mb-5 shadow-[0_4px_12px_rgba(5,130,255,0.3)]">
                    <div className="w-5 h-5 relative">
                      <Image
                        src="/assets/figma/imgFrame3.svg"
                        alt="Mission"
                        width={20}
                        height={20}
                      />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    Our Mission
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    To deliver reliable electronics, exceptional value, and a smooth shopping experience for every customer.
                  </p>
                </div>
              </div>

              {/* Vision Card (Blue Card #1578d6) */}
              <div className="keep-dark bg-[#1578d6] text-white rounded-[16px] p-7 shadow-lg flex flex-col justify-between flex-1 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div>
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-5 shadow-sm">
                    <div className="w-5 h-5 relative">
                      <Image
                        src="/assets/figma/imgFrame4.svg"
                        alt="Vision"
                        width={20}
                        height={20}
                      />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    Our Vision
                  </h3>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed font-normal">
                    To become a trusted destination for innovative technology and smarter everyday living.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Bento: Image Frame */}
            <div className="relative bg-white dark:bg-[#020d18] rounded-[16px] border border-slate-200 dark:border-[#449df6]/40 p-6 flex flex-col items-center justify-center min-h-[380px] shadow-sm overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-[#449df6]/5 to-transparent pointer-events-none" />
              <div className="relative w-full h-[280px] transition-transform duration-500 group-hover:scale-105">
                <Image
                  src="/assets/figma/imgImage56.png"
                  alt="Next-Gen Innovation"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="w-full text-center mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Global Standard
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  Trusted Brands & Accessories
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Manifesto Typography Quote */}
        <section className="relative py-12 px-6 sm:px-12 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0582ff]/10 text-[#0582ff] mb-6">
            <span className="text-2xl font-serif">“</span>
          </div>
          <p className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-snug sm:leading-tight text-slate-900 dark:text-white">
            We started with a simple mission{' '}
            <span className="text-slate-400 dark:text-slate-500">
              to make technology accessible to everyone.
            </span>{' '}
            Our company brings together the latest electronics innovative gadgets{' '}
            <span className="text-slate-400 dark:text-slate-500">
              and trusted brands to deliver a seamless
            </span>{' '}
            shopping experience from smartphones and laptops to smart{' '}
            <span className="text-slate-400 dark:text-slate-500">
              accessories and home technology.
            </span>
          </p>
        </section>

        {/* Section: Category Slider */}
        <section className="space-y-8">
          <CategorySection />
        </section>

        {/* Section: Testimonials */}
        <section className="space-y-8">
          <ClientTestimonialSection />
        </section>
      </main>

      <Footer />
    </div>
  );
}
