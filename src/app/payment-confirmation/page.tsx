'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import {
  CheckCircle2,
  Package,
  ArrowRight,
  Printer,
  ShoppingBag,
  Clock,
  MapPin,
  CreditCard
} from 'lucide-react';

export default function PaymentConfirmationPage() {
  const orderId = 'RFZ-2315482546';
  const [orderDate, setOrderDate] = useState('Nov 17, 2026');

  useEffect(() => {
    setOrderDate(
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="shop" />

      <main className="flex-1 w-full max-w-[1000px] mx-auto px-6 py-16 sm:py-24 flex flex-col items-center">
        {/* Success Card from Figma */}
        <div className="w-full bg-white dark:bg-[#041221] rounded-3xl border border-slate-200 dark:border-[#449df6]/40 p-8 sm:p-14 text-center space-y-8 shadow-sm dark:shadow-[0_0_50px_rgba(5,130,255,0.15)] relative overflow-hidden">
          {/* Glowing background halo */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#0582ff]/10 dark:bg-[#0582ff]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Animated Success Badge */}
          <div className="relative inline-flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#0582ff] to-[#449df6] flex items-center justify-center shadow-[0_0_35px_rgba(5,130,255,0.6)] animate-pulse">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
          </div>

          <div className="space-y-3">
            <span className="px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-xs tracking-wider uppercase border border-emerald-500/20">
              Payment Confirmed
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Congratulations!
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-lg mx-auto font-normal">
              Order has been placed successfully! A confirmation receipt and tracking link have been dispatched to your email.
            </p>
          </div>

          {/* Receipt Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-slate-50 dark:bg-[#020d18] rounded-2xl border border-slate-200 dark:border-slate-800 text-left">
            <div className="space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 block flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#0582ff]" />
                <span>Order ID</span>
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">#{orderId}</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 block flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0582ff]" />
                <span>Date</span>
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{orderDate}</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 block flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#0582ff]" />
                <span>Payment</span>
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Credit Card (Paid)</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 block flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#0582ff]" />
                <span>Delivery</span>
              </span>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Standard (3-5 Days)</p>
            </div>
          </div>

          {/* Purchased Items Preview */}
          <div className="bg-slate-50 dark:bg-[#020d18] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-left">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Purchased Package
            </h4>
            <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-lg bg-white dark:bg-[#041221] p-1 border border-slate-200 dark:border-slate-800">
                  <Image
                    src="/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png"
                    alt="AirPods Pro 2nd Gen"
                    fill
                    className="object-contain"
                  />
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 dark:text-white text-sm">AirPods Pro 2nd Gen</h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Qty: 1 • Color: White</p>
                </div>
              </div>
              <span className="font-bold text-slate-900 dark:text-white text-sm">$249.99</span>
            </div>

            <div className="flex items-center justify-between pt-2 text-sm">
              <span className="text-slate-500 dark:text-slate-400">Total Billed</span>
              <span className="font-extrabold text-[#0582ff] text-base">$269.99</span>
            </div>
          </div>

          {/* CTAs matching Figma */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/track-order"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm shadow-[0_0_20px_rgba(5,130,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Track Order</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white dark:bg-[#020d18] border border-slate-300 dark:border-slate-700 hover:border-[#0582ff] text-slate-700 dark:text-slate-200 hover:text-[#0582ff] dark:hover:text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Shop More</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
