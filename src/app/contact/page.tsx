'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { MapPin, Mail, Phone, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="contact" />

      {/* Hero Banner with Figma 1:1 Breadcrumbs (Home → Contact) & Title */}
      <PageHeroBanner
        title="Contact"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Contact' },
        ]}
        arrowSeparator={true}
      />

      <main className="flex-1 w-full max-w-[1272px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16 lg:pt-[72px] pb-24 sm:pb-32 lg:pb-36 space-y-12 sm:space-y-16">
        {/* ========================================================= */}
        {/* SECTION 1: 3 Contact Info Cards (Frame 2085666514)        */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Head Office */}
          <div className="w-full min-h-[160px] bg-[#F6F6F6] dark:bg-[#041221] border border-transparent dark:border-slate-800/80 rounded-[15px] p-6 sm:p-8 flex items-center gap-5 sm:gap-6 shadow-sm transition-all hover:shadow-md">
            {/* 64x64 Icon Box */}
            <div className="w-16 h-16 rounded-[5px] bg-white dark:bg-[#07182c] border border-slate-200/50 dark:border-slate-700/50 flex items-center justify-center shrink-0 shadow-sm">
              <MapPin className="w-8 h-8 text-[#0258B8]" />
            </div>
            {/* Label and Value */}
            <div className="min-w-0">
              <span className="text-[16px] leading-[26px] font-normal text-[#818B8D] dark:text-slate-400 block mb-1">
                Head Office
              </span>
              <p className="text-[16px] leading-[22px] font-medium text-[#333333] dark:text-white">
                456 Wellness Avenue, Suite 210, New York
              </p>
            </div>
          </div>

          {/* Card 2: Email Address */}
          <div className="w-full min-h-[160px] bg-[#F6F6F6] dark:bg-[#041221] border border-transparent dark:border-slate-800/80 rounded-[15px] p-6 sm:p-8 flex items-center gap-5 sm:gap-6 shadow-sm transition-all hover:shadow-md">
            {/* 64x64 Icon Box */}
            <div className="w-16 h-16 rounded-[5px] bg-white dark:bg-[#07182c] border border-slate-200/50 dark:border-slate-700/50 flex items-center justify-center shrink-0 shadow-sm">
              <Mail className="w-8 h-8 text-[#0258B8]" />
            </div>
            {/* Label and Value */}
            <div className="min-w-0">
              <span className="text-[16px] leading-[26px] font-normal text-[#818B8D] dark:text-slate-400 block mb-1">
                Email Address
              </span>
              <a
                href="mailto:Rafzo20@info.com"
                className="text-[16px] leading-[22px] font-medium text-[#333333] dark:text-white hover:text-[#0258B8] transition-colors truncate block"
              >
                Rafzo20@info.com
              </a>
            </div>
          </div>

          {/* Card 3: Phone Number */}
          <div className="w-full min-h-[160px] bg-[#F6F6F6] dark:bg-[#041221] border border-transparent dark:border-slate-800/80 rounded-[15px] p-6 sm:p-8 flex items-center gap-5 sm:gap-6 shadow-sm transition-all hover:shadow-md">
            {/* 64x64 Icon Box */}
            <div className="w-16 h-16 rounded-[5px] bg-white dark:bg-[#07182c] border border-slate-200/50 dark:border-slate-700/50 flex items-center justify-center shrink-0 shadow-sm">
              <Phone className="w-8 h-8 text-[#0258B8]" />
            </div>
            {/* Label and Value */}
            <div className="min-w-0">
              <span className="text-[16px] leading-[26px] font-normal text-[#818B8D] dark:text-slate-400 block mb-1">
                Phone Number
              </span>
              <a
                href="tel:+8801725807568"
                className="text-[16px] leading-[22px] font-medium text-[#333333] dark:text-white hover:text-[#0258B8] transition-colors truncate block"
              >
                +880 17 2580 7568
              </a>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: Contact Form Card (Frame 2085664827)           */}
        {/* ========================================================= */}
        <section className="flex justify-center">
          <div className="w-full max-w-[996px] bg-[#F6F6F6] dark:bg-[#041221] border border-transparent dark:border-slate-800/90 rounded-[24px] p-6 sm:p-10 lg:p-[48px] shadow-sm relative">
            {/* Top Badge: "Contact us" (Frame 7) */}
            <div className="w-fit min-w-[160px] sm:w-[181px] h-[52px] sm:h-[57px] rounded-[12px] bg-[#0258B8] flex items-center justify-center px-6 sm:px-[30px] mb-8 sm:mb-10 keep-dark">
              <span className="text-white text-[20px] sm:text-[24px] font-medium leading-[29px] capitalize select-none">
                Contact us
              </span>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-16 text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Message Dispatched Successfully!
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto">
                  Thank you for reaching out to Rafzo. Our engineering and customer support team will reply to {formData.email || 'your email'} shortly.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-[28px]">
                {/* Row 1: First Name & Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[16px] sm:text-[18px] font-medium leading-[22px] text-[#212121] dark:text-white block">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="First Name"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      className="w-full h-[64px] sm:h-[72px] bg-white dark:bg-[#020d18] border border-[#ECECEC] dark:border-slate-800 rounded-[16px] px-5 text-[16px] text-slate-900 dark:text-white placeholder:text-[#747474] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0258B8] focus:ring-1 focus:ring-[#0258B8] transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[16px] sm:text-[18px] font-medium leading-[22px] text-[#212121] dark:text-white block">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Last Name"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      className="w-full h-[64px] sm:h-[72px] bg-white dark:bg-[#020d18] border border-[#ECECEC] dark:border-slate-800 rounded-[16px] px-5 text-[16px] text-slate-900 dark:text-white placeholder:text-[#747474] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0258B8] focus:ring-1 focus:ring-[#0258B8] transition-colors"
                    />
                  </div>
                </div>

                {/* Row 2: Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[16px] sm:text-[18px] font-medium leading-[22px] text-[#212121] dark:text-white block">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="Enter your mail"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full h-[64px] sm:h-[72px] bg-white dark:bg-[#020d18] border border-[#ECECEC] dark:border-slate-800 rounded-[16px] px-5 text-[16px] text-slate-900 dark:text-white placeholder:text-[#747474] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0258B8] focus:ring-1 focus:ring-[#0258B8] transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[16px] sm:text-[18px] font-medium leading-[22px] text-[#212121] dark:text-white block">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Enter your phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full h-[64px] sm:h-[72px] bg-white dark:bg-[#020d18] border border-[#ECECEC] dark:border-slate-800 rounded-[16px] px-5 text-[16px] text-slate-900 dark:text-white placeholder:text-[#747474] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0258B8] focus:ring-1 focus:ring-[#0258B8] transition-colors"
                    />
                  </div>
                </div>

                {/* Row 3: Subject */}
                <div className="space-y-2">
                  <label className="text-[16px] sm:text-[18px] font-medium leading-[22px] text-[#212121] dark:text-white block">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Subject"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="w-full h-[64px] sm:h-[72px] bg-white dark:bg-[#020d18] border border-[#ECECEC] dark:border-slate-800 rounded-[16px] px-5 text-[16px] text-slate-900 dark:text-white placeholder:text-[#747474] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0258B8] focus:ring-1 focus:ring-[#0258B8] transition-colors"
                  />
                </div>

                {/* Row 4: Message Textarea */}
                <div className="space-y-2">
                  <label className="text-[16px] sm:text-[18px] font-medium leading-[22px] text-[#212121] dark:text-white block">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Write your message..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full min-h-[220px] sm:min-h-[278px] bg-white dark:bg-[#020d18] border border-[#ECECEC] dark:border-slate-800 rounded-[16px] p-5 text-[16px] text-slate-900 dark:text-white placeholder:text-[#747474] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0258B8] focus:ring-1 focus:ring-[#0258B8] transition-colors resize-none"
                  />
                </div>

                {/* Row 5: Submit Button (Frame 2085664792) */}
                <button
                  type="submit"
                  className="w-full h-[60px] sm:h-[68px] rounded-[16px] bg-[#000000] dark:bg-[#0258B8] hover:bg-[#1f1f1f] dark:hover:bg-[#024a9e] text-white text-[20px] sm:text-[24px] font-medium leading-[29px] flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-[0.99] keep-dark"
                >
                  Submit
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
