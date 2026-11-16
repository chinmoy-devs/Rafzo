'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import {
  Search,
  Download,
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  Calendar,
  Box,
  Clock,
  Check
} from 'lucide-react';

export default function OrderTrackingPage() {
  const [searchOrderId, setSearchOrderId] = useState('2315482546');
  const [searchEmail, setSearchEmail] = useState('');
  const [activeStep, setActiveStep] = useState(3); // 1 = Placed, 2 = Packed, 3 = In Transit, 4 = Delivered

  const orderData = {
    orderNumber: '#2315482546',
    placedDate: 'Feb 20, 2025',
    estDeliveredDate: 'Feb 24, 2025',
    itemsCount: 2,
    status: 'In Transit',
    courier: 'DHL Express Priority',
    trackingNumber: 'DHL-8921-9482',
    destination: '123 Tech Avenue, New York, USA',
    items: [
      {
        name: 'AeroBook Ultra 15G',
        category: 'Laptop',
        price: 1499.0,
        qty: 1,
        image: '/assets/figma/imgRectangle891.png',
      },
      {
        name: 'AirPods Pro 2nd Gen',
        category: 'Headphones',
        price: 249.99,
        qty: 1,
        image: '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png',
      },
    ],
  };

  const steps = [
    { num: 1, title: 'Order Placed', date: 'Feb 20th 2025, 10:42 AM', icon: Box },
    { num: 2, title: 'Order Packed', date: 'Feb 21st 2025, 02:15 PM', icon: Package },
    { num: 3, title: 'In Transit', date: 'Feb 22nd 2025, 09:30 AM', icon: Truck },
    { num: 4, title: 'Delivered', date: 'Estimated Feb 24th', icon: CheckCircle2 },
  ];

  const handleDownloadInvoice = () => {
    alert(`Downloading Official Rafzo Tax Invoice for ${orderData.orderNumber}`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="shop" />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="Order Tracking"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Order Tracking' },
        ]}
        subtitle="Monitor live delivery telemetry and parcel status for your orders."
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 py-12 sm:py-16 space-y-12">
        {/* Quick Track Input Bar */}
        <div className="bg-[#041221] rounded-2xl border border-[#449df6]/30 p-6 sm:p-8 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-2">Track another order</h3>
          <p className="text-xs sm:text-sm text-slate-400 mb-6">
            Enter your order reference number and billing email address to fetch live status.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Order Number
              </label>
              <input
                type="text"
                value={searchOrderId}
                onChange={(e) => setSearchOrderId(e.target.value)}
                placeholder="e.g. 2315482546"
                className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Email / Phone
              </label>
              <input
                type="text"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="contact@orvelle.gmail.com"
                className="w-full bg-[#020d18] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0582ff]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 px-6 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm shadow-[0_0_15px_rgba(5,130,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer h-[42px]"
              >
                <Search className="w-4 h-4" />
                <span>Track Parcel</span>
              </button>
            </div>
          </form>
        </div>

        {/* Main Order Details Card matching Figma 122:1408 */}
        <div className="bg-[#041221] rounded-2xl border border-[#449df6]/30 p-6 sm:p-10 space-y-8 shadow-xl">
          {/* Header Row: Title & Download Invoice button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <span className="text-xs text-[#0582ff] font-semibold uppercase tracking-wider">
                Live Status Tracker
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">Order Details</h2>
            </div>

            <button
              onClick={handleDownloadInvoice}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#020d18] border border-slate-700 hover:border-[#0582ff] text-slate-200 hover:text-white font-semibold text-xs transition-colors cursor-pointer w-fit"
            >
              <Download className="w-4 h-4 text-[#0582ff]" />
              <span>Download Invoice</span>
            </button>
          </div>

          {/* 4 Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-[#020d18] rounded-xl border border-slate-800">
            <div className="space-y-1">
              <span className="text-xs text-slate-400 block">Order number</span>
              <p className="text-sm font-bold text-white">{orderData.orderNumber}</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400 block">Order Placed</span>
              <p className="text-sm font-bold text-white">{orderData.placedDate}</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400 block">No Of Items</span>
              <p className="text-sm font-bold text-white">{orderData.itemsCount} Items</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400 block">Status</span>
              <p className="text-sm font-bold text-[#0582ff] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0582ff] animate-ping" />
                <span>{orderData.status}</span>
              </p>
            </div>
          </div>

          {/* Interactive Stepper Timeline matching Figma */}
          <div className="py-6 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Shipment Progress
            </h4>

            {/* Stepper Bar */}
            <div className="relative pt-6 pb-2">
              <div className="grid grid-cols-4 relative z-10">
                {steps.map((step) => {
                  const isDone = step.num < activeStep;
                  const isCurrent = step.num === activeStep;
                  const StepIcon = step.icon;

                  return (
                    <div
                      key={step.num}
                      className="flex flex-col items-center text-center relative"
                    >
                      {/* Circle node */}
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                          isDone
                            ? 'bg-[#0582ff] text-white shadow-[0_0_15px_rgba(5,130,255,0.5)]'
                            : isCurrent
                            ? 'bg-[#0582ff] text-white ring-4 ring-[#0582ff]/30 shadow-[0_0_20px_rgba(5,130,255,0.7)]'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-5 h-5 font-bold" />
                        ) : (
                          <StepIcon className="w-5 h-5" />
                        )}
                      </div>

                      {/* Text below node */}
                      <div className="mt-3 space-y-1">
                        <span
                          className={`text-xs sm:text-sm font-bold block ${
                            isCurrent || isDone ? 'text-white' : 'text-slate-500'
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="text-[11px] text-slate-400 hidden sm:block">
                          {step.date}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Connecting line behind circles */}
              <div className="absolute top-[30px] left-[12.5%] right-[12.5%] h-1 bg-slate-800 z-0">
                <div
                  className="h-full bg-[#0582ff] transition-all duration-500"
                  style={{ width: `${((activeStep - 1) / (steps.length - 1)) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Package Contents Breakdown */}
          <div className="pt-6 border-t border-slate-800 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Items in this shipment
            </h4>

            <div className="divide-y divide-slate-800 bg-[#020d18] rounded-xl border border-slate-800 p-4">
              {orderData.items.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg bg-[#041221] border border-slate-800 p-1">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <div>
                      <h5 className="font-semibold text-white text-sm">{item.name}</h5>
                      <p className="text-xs text-slate-400">Qty: {item.qty} • {item.category}</p>
                    </div>
                  </div>
                  <span className="font-bold text-white text-sm">${item.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
