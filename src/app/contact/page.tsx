import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ContactLetter } from '@/components/contact/ContactLetter';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] flex flex-col">
      <Header activeNav="support" />
      <main className="flex-1 w-full">
        <ContactLetter />
      </main>
      <Footer />
    </div>
  );
}
