'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { useCart } from '@/lib/context/CartContext';
import { CartItem } from '@/lib/types';
import {
  CreditCard,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: 'United States',
    streetAddress: '',
    city: '',
    state: '',
    postalCode: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal' | 'applepay' | 'cod'>('card');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shippingCost = shippingMethod === 'express' ? 15.0 : 0.0;
  const estimatedTax = cartSubtotal * 0.08;
  const orderTotal = cartSubtotal + shippingCost + estimatedTax;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      // Clear cart and redirect to confirmation
      clearCart();
      router.push('/payment-confirmation');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="shop" />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="Checkout"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'My Cart', href: '/cart' },
          { label: 'Checkout' },
        ]}
        subtitle="Complete your shipping destination and payment details securely."
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-16">
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Form: Billing & Payment Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Billing & Shipping Address */}
            <div className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-xl">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-[#0582ff]/20 text-[#0582ff] font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Billing Information</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="Enter Full Name"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Enter E-mail"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="Enter Phone Number"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Street Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="streetAddress"
                    required
                    placeholder="House number and street name"
                    value={formData.streetAddress}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    City <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="City / District"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Postal Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    placeholder="Postal / ZIP Code"
                    value={formData.postalCode}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                  />
                </div>
              </div>
            </div>

            {/* 2. Shipping Method */}
            <div className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-xl">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-[#0582ff]/20 text-[#0582ff] font-bold flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Shipping Method</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label
                  onClick={() => setShippingMethod('standard')}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === 'standard'
                      ? 'border-[#0582ff] bg-[#0582ff]/10 dark:bg-[#0582ff]/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020d18]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-[#0582ff]" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Standard Delivery</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">3 - 5 Business Days</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">FREE</span>
                </label>

                <label
                  onClick={() => setShippingMethod('express')}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === 'express'
                      ? 'border-[#0582ff] bg-[#0582ff]/10 dark:bg-[#0582ff]/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020d18]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Express Priority</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">1 - 2 Business Days</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">$15.00</span>
                </label>
              </div>
            </div>

            {/* 3. Payment Method */}
            <div className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-xl">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-[#0582ff]/20 text-[#0582ff] font-bold flex items-center justify-center text-sm">
                  3
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Payment Method</h3>
              </div>

              {/* Payment selector tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'border-[#0582ff] bg-[#0582ff]/10 text-[#0582ff] dark:text-white font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020d18] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-xs">Credit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'paypal'
                      ? 'border-[#0582ff] bg-[#0582ff]/10 text-[#0582ff] dark:text-white font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020d18] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="w-5 h-5 relative">
                    <Image
                      src="/assets/figma/imgPal.svg"
                      alt="PayPal"
                      width={20}
                      height={20}
                    />
                  </div>
                  <span className="text-xs">PayPal</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('applepay')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'applepay'
                      ? 'border-[#0582ff] bg-[#0582ff]/10 text-[#0582ff] dark:text-white font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020d18] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="w-5 h-5 relative">
                    <Image
                      src="/assets/figma/imgPay.svg"
                      alt="Apple Pay"
                      width={20}
                      height={20}
                    />
                  </div>
                  <span className="text-xs">Apple Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-[#0582ff] bg-[#0582ff]/10 text-[#0582ff] dark:text-white font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020d18] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Truck className="w-5 h-5" />
                  <span className="text-xs">Cash On Delivery</span>
                </button>
              </div>

              {/* Card Inputs */}
              {paymentMethod === 'card' && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="4123 4567 8901 2345"
                      value={formData.cardNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, cardNumber: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Expiration Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM / YY"
                        value={formData.cardExpiry}
                        onChange={(e) =>
                          setFormData({ ...formData, cardExpiry: e.target.value })
                        }
                        className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        CVV / CVC
                      </label>
                      <input
                        type="password"
                        placeholder="123"
                        maxLength={4}
                        value={formData.cardCvc}
                        onChange={(e) =>
                          setFormData({ ...formData, cardCvc: e.target.value })
                        }
                        className="w-full bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0582ff]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Summary Sidebar from Figma */}
          <div className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-xl sticky top-24">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-100 dark:border-slate-800">
              Order Review
            </h3>

            {/* Mini Items summary */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-slate-100 dark:divide-slate-800/60">
              {cart.length === 0 ? (
                <div className="text-xs text-slate-500 dark:text-slate-400 py-2">
                  No items in cart.{' '}
                  <Link href="/shop" className="text-[#0582ff] underline font-medium">
                    Add products
                  </Link>
                </div>
              ) : (
                cart.map((item: CartItem) => (
                  <div
                    key={`${item.product._id}-${item.selectedColor || 'default'}`}
                    className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-10 h-10 rounded-lg bg-slate-50 dark:bg-[#020d18] border border-slate-200 dark:border-slate-800 shrink-0 p-1">
                        <Image
                          src={item.product.thumbnail || item.product.images?.[0] || '/assets/figma/imgImage66.png'}
                          alt={item.product.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div className="truncate">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">{item.product.name}</p>
                        <p className="text-slate-500 dark:text-slate-400">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 shrink-0">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Totals */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  ${cartSubtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Shipping</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  ${estimatedTax.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-3 border-t border-slate-100 dark:border-slate-800">
                <span>Total</span>
                <span className="text-[#0582ff] font-bold">${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(5,130,255,0.4)] transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Processing Order...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Place Order • ${orderTotal.toFixed(2)}</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              <span>Encrypted payment guaranteed</span>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
