'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare
} from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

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

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="Contact Us"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Contact' },
        ]}
        subtitle="Have questions about our electronics or need enterprise support? Our team is standing by 24/7."
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-20 space-y-16">
        {/* Contact Info Bento Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-[#041221] rounded-2xl border border-[#449df6]/30 p-6 space-y-3 hover:border-[#0582ff] transition-all shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-[#0582ff]/10 text-[#0582ff] flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Call Support</h4>
            <p className="text-xs text-slate-400">Direct phone line for orders & specs</p>
            <p className="text-sm font-semibold text-white pt-1">(254+) 2585 2359</p>
          </div>

          <div className="bg-[#041221] rounded-2xl border border-[#449df6]/30 p-6 space-y-3 hover:border-[#0582ff] transition-all shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-[#0582ff]/10 text-[#0582ff] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Email Inquiries</h4>
            <p className="text-xs text-slate-400">Expect a response within 2 hours</p>
            <p className="text-sm font-semibold text-white pt-1">contact@orvelle.gmail.com</p>
          </div>

          <div className="bg-[#041221] rounded-2xl border border-[#449df6]/30 p-6 space-y-3 hover:border-[#0582ff] transition-all shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-[#0582ff]/10 text-[#0582ff] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Global HQ</h4>
            <p className="text-xs text-slate-400">Headquarters & flagship showroom</p>
            <p className="text-sm font-semibold text-white pt-1">123 Tech Avenue, New York, USA</p>
          </div>

          <div className="bg-[#041221] rounded-2xl border border-[#449df6]/30 p-6 space-y-3 hover:border-[#0582ff] transition-all shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Working Hours</h4>
            <p className="text-xs text-slate-400">Mon - Fri: 09:00 AM - 08:00 PM</p>
            <p className="text-sm font-semibold text-emerald-400 pt-1">Live Chat: Active 24/7</p>
          </div>
        </div>

        {/* Contact Form and Map Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
          {/* Left: Contact Form from Figma */}
          <div className="bg-[#041221] rounded-3xl border border-[#449df6]/30 p-8 sm:p-12 space-y-6 shadow-xl">
            <div className="space-y-2">
              <span className="text-xs text-[#0582ff] font-semibold uppercase tracking-wider">
                Get In Touch
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">Send Us a Message</h3>
              <p className="text-sm text-slate-400 font-normal">
                Fill out the form below and an engineer or support specialist will follow up shortly.
              </p>
            </div>

            {submitted ? (
              <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-lg font-bold text-white">Message Dispatched!</h4>
                <p className="text-xs sm:text-sm text-slate-300">
                  Thank you for reaching out. We have logged your request in our dispatch queue.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      First Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="First Name"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Last Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Last Name"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Email <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Subject</label>
                  <input
                    type="text"
                    placeholder="Order inquiry, Technical issue, Partnership..."
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Message <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us what you need help with..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full bg-[#020d18] border border-slate-700 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-[#0582ff] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm shadow-[0_0_20px_rgba(5,130,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: Showroom & Map Frame */}
          <div className="bg-[#041221] rounded-3xl border border-[#449df6]/30 p-8 sm:p-12 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
            <div className="space-y-3">
              <span className="text-xs text-[#0582ff] font-semibold uppercase tracking-wider">
                Visit Us
              </span>
              <h3 className="text-2xl font-bold text-white">Experience Hardware In Person</h3>
              <p className="text-sm text-slate-400 leading-relaxed font-normal">
                Visit our experience center to test lossless acoustic headphones, ergonomic gear, and benchmark our flagship laptops.
              </p>
            </div>

            {/* Stylized Cyber Map Box */}
            <div className="relative w-full h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-slate-800 bg-[#020d18] p-6 flex flex-col justify-end">
              <div className="absolute inset-0 opacity-40">
                <Image
                  src="/assets/figma/imgImage68.png"
                  alt="Map Location"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#020d18] via-[#020d18]/60 to-transparent" />

              <div className="relative z-10 p-4 rounded-xl bg-[#041221]/90 backdrop-blur-md border border-[#0582ff]/40 shadow-lg space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#0582ff] animate-ping" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Rafzo Flagship Store
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  123 Tech Avenue, Silicon District, New York, USA
                </p>
                <div className="flex items-center gap-4 text-[11px] text-[#0582ff] pt-1">
                  <span>Open Daily 09:00 - 20:00</span>
                  <span>• Free Parking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
