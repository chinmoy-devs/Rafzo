import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ContactLetter } from '@/components/contact/ContactLetter';
import { Questions } from '@/components/contact/Questions';
import { getFaqs } from '@/lib/store';

export default async function ContactPage() {
  const faqs = await getFaqs();
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] flex flex-col">
      <Header activeNav="support" />
      <main className="flex-1 w-full">
        <ContactLetter />
        {faqs.length > 0 && <Questions faqs={faqs} />}
      </main>
      <Footer />
    </div>
  );
}
