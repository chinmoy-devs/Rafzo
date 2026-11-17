'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { Printer, Check, X } from 'lucide-react';

export default function OrderTrackingPage() {
  // Stage state: 1 = Placed, 2 = Packed, 3 = In Transit (Figma default), 4 = Delivered
  const [activeStep, setActiveStep] = useState<number>(3);
  const [invoiceOpen, setInvoiceOpen] = useState<boolean>(false);

  // Exact data from Figma "Order Tracking" Artboard (node 122:1408)
  const orderData = {
    orderNumber: '#2315482546',
    orderPlaced: 'Feb 20, 2025',
    orderDelivered: 'Feb 22,2025',
    noOfItems: '2 Item',
    status: activeStep === 4 ? 'Delivered' : activeStep === 3 ? 'In Transit' : activeStep === 2 ? 'Order Packed' : 'Order Placed',
    trackingOrderId: '#1025400025',
  };

  // 4 Stepper nodes from Figma
  const steps = [
    { num: 1, title: 'Order Placed', date: 'Feb 20ᵗʰ 2025' },
    { num: 2, title: 'Order Packed', date: 'Feb 20ᵗʰ 2025' },
    { num: 3, title: 'In Transit', date: 'Feb 20ᵗʰ 2025' },
    { num: 4, title: 'Order Delivered', date: 'Feb 20ᵗʰ 2025' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="shop" />

      {/* Hero Banner with Figma 1:1 Breadcrumb (Home → Order Tracking) & Title */}
      <PageHeroBanner
        title="Order Tracking"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Order Tracking' },
        ]}
        arrowSeparator={true}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-32 lg:pb-36">
        {/* ========================================================= */}
        {/* SECTION 1: Order Details & Download Invoice (Figma Frame) */}
        {/* ========================================================= */}
        <section>
          {/* Header row: Order Details on left, Download Invoice on right */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-[32px] font-medium leading-[39px] text-black dark:text-white capitalize">
              Order Details
            </h2>

            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="w-full sm:w-[191px] h-[52px] sm:h-[60px] rounded-[40px] bg-[#0258B8] hover:bg-[#024a9e] text-white text-[16px] font-medium leading-[19px] capitalize flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95 shrink-0 keep-dark"
            >
              Download Invoice
            </button>
          </div>

          {/* Line 86: 1px Dashed Divider from Figma */}
          <div className="w-full border-b border-dashed border-[#B3B9C0] dark:border-slate-700 my-6 sm:my-8" />

          {/* 5 Stats Metadata Columns (Frame 2085666545) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
            {/* 1. Order Number */}
            <div>
              <span className="text-[14px] sm:text-[16px] leading-[19px] text-[#5B6066] dark:text-slate-400 font-normal mb-2.5 sm:mb-[18px] block capitalize">
                Order number
              </span>
              <p className="text-[16px] sm:text-[18px] leading-[22px] font-medium text-black dark:text-white capitalize">
                {orderData.orderNumber}
              </p>
            </div>

            {/* 2. Order Placed */}
            <div>
              <span className="text-[14px] sm:text-[16px] leading-[19px] text-[#5B6066] dark:text-slate-400 font-normal mb-2.5 sm:mb-[18px] block capitalize">
                Order Placed
              </span>
              <p className="text-[16px] sm:text-[18px] leading-[22px] font-medium text-black dark:text-white capitalize">
                {orderData.orderPlaced}
              </p>
            </div>

            {/* 3. Order Delivered */}
            <div>
              <span className="text-[14px] sm:text-[16px] leading-[19px] text-[#5B6066] dark:text-slate-400 font-normal mb-2.5 sm:mb-[18px] block capitalize">
                Order Delivered
              </span>
              <p className="text-[16px] sm:text-[18px] leading-[22px] font-medium text-black dark:text-white capitalize">
                {orderData.orderDelivered}
              </p>
            </div>

            {/* 4. No Of Items (Figma literal: No Of Iteams) */}
            <div>
              <span className="text-[14px] sm:text-[16px] leading-[19px] text-[#5B6066] dark:text-slate-400 font-normal mb-2.5 sm:mb-[18px] block capitalize">
                No Of Iteams
              </span>
              <p className="text-[16px] sm:text-[18px] leading-[22px] font-medium text-black dark:text-white capitalize">
                {orderData.noOfItems}
              </p>
            </div>

            {/* 5. Status */}
            <div>
              <span className="text-[14px] sm:text-[16px] leading-[19px] text-[#5B6066] dark:text-slate-400 font-normal mb-2.5 sm:mb-[18px] block capitalize">
                Status
              </span>
              <p className="text-[16px] sm:text-[18px] leading-[22px] font-medium text-black dark:text-white capitalize">
                {activeStep === 4 ? 'Delivered' : orderData.status}
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: Order Tracking Sub-heading & Order ID         */}
        {/* ========================================================= */}
        <section className="mt-14 sm:mt-20 lg:mt-[90px]">
          {/* Header Row: Order Tracking on left, Order ID on right */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 sm:mb-8">
            <h3 className="text-2xl sm:text-[32px] font-normal leading-[39px] text-black dark:text-white">
              Order Tracking
            </h3>
            <span className="text-xl sm:text-[32px] font-normal leading-[39px] text-black dark:text-white">
              Order ID: {orderData.trackingOrderId}
            </span>
          </div>

          {/* Stepper Card (Frame 2085666547) */}
          <div className="w-full min-h-[191px] bg-white dark:bg-[#041221] border border-[#C9D1DA] dark:border-slate-800 rounded-[16px] p-6 sm:p-10 lg:p-[48px] relative transition-colors shadow-sm">
            <div className="relative">
              {/* Horizontal Connecting Progress Line running through node centers (center of 32px node = 16px) */}
              <div className="absolute top-[16px] left-[12.5%] right-[12.5%] h-[1.5px] bg-[#C9D1DA] dark:bg-slate-700 z-0">
                {/* Active connecting line up to current active step */}
                <motion.div
                  className="h-full bg-[#0258B8]"
                  initial={false}
                  animate={{
                    width: `${((activeStep - 1) / (steps.length - 1)) * 100}%`,
                  }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />
              </div>

              {/* 4 Nodes Grid */}
              <div className="grid grid-cols-4 relative z-10">
                {steps.map((step) => {
                  const isCompleted = step.num <= activeStep;

                  return (
                    <div
                      key={step.num}
                      onClick={() => setActiveStep(step.num)}
                      className="flex flex-col items-center text-center cursor-pointer group"
                      title={`Click to preview stage ${step.num}: ${step.title}`}
                    >
                      {/* Node Circle: 32px x 32px */}
                      <motion.div
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.95 }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-[18px] transition-colors ${
                          isCompleted
                            ? 'bg-[#0258B8] text-white shadow-[0_2px_10px_rgba(2,88,184,0.35)]'
                            : 'bg-white dark:bg-[#041221] text-black dark:text-white border border-[#E4E8EC] dark:border-slate-700'
                        }`}
                      >
                        {step.num}
                      </motion.div>

                      {/* Title: 16px, 500 weight, #000000 / white */}
                      <span className="text-[14px] sm:text-[16px] font-medium leading-[19px] text-black dark:text-white mt-3 sm:mt-4 block capitalize">
                        {step.title}
                      </span>

                      {/* Date: 18px, 500 weight, #0258B8 */}
                      <span className="text-[14px] sm:text-[18px] font-medium leading-[22px] text-[#0258B8] mt-1 block">
                        {step.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Tax Invoice Modal Preview triggered when clicking "Download Invoice" */}
      <AnimatePresence>
        {invoiceOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl bg-white dark:bg-[#041221] rounded-3xl border border-slate-200 dark:border-[#449df6]/40 p-6 sm:p-8 space-y-6 shadow-2xl text-slate-900 dark:text-white"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0258B8]/10 flex items-center justify-center text-[#0258B8]">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-black dark:text-white">Tax Invoice</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Rafzo Electronics Mart LLC</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInvoiceOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Invoice Number:</span>
                  <span className="font-mono font-bold text-black dark:text-white">INV-2025-0892</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Order Reference:</span>
                  <span className="font-bold text-black dark:text-white">{orderData.orderNumber}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Order Date:</span>
                  <span className="font-bold text-black dark:text-white">{orderData.orderPlaced}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>No Of Items:</span>
                  <span className="font-bold text-black dark:text-white">{orderData.noOfItems}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Status:</span>
                  <span className="font-bold text-[#0258B8]">{orderData.status}</span>
                </div>
                <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between">
                  <span className="font-semibold text-black dark:text-white">Total Amount:</span>
                  <span className="text-lg font-bold text-[#0258B8]">$1,758.99</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-3 rounded-full bg-[#0258B8] hover:bg-[#024a9e] text-white font-medium text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm keep-dark"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOpen(false)}
                  className="px-6 py-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
