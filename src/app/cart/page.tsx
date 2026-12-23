'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartLine, lineKey } from '@/components/cart/CartLine';
import { EmptyCart } from '@/components/cart/EmptyCart';
import { CouponBox, ReceiptTotals } from '@/components/cart/Receipt';
import { TextReveal } from '@/components/motion/TextReveal';
import { useCart } from '@/lib/context/CartContext';
import { priceCart } from '@/lib/cart/pricing';

export default function CartPage() {
  const { cart, couponPercent, isCartReady } = useCart();

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] flex flex-col">
      <Header activeNav="cart" />

      <main className="buy flex-1 w-full max-w-[1440px] mx-auto px-5 lg:px-20 pb-24 lg:pb-32">
        {!isCartReady ? (
          <div className="min-h-[70svh]" />
        ) : cart.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <TextReveal as="h1" text="My Cart" className="buy-title pt-10 lg:pt-16 pb-8 lg:pb-12" />
            <div className="grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-10 items-start">
              <ul className="space-y-4 min-w-0">
                <AnimatePresence mode="popLayout">
                  {cart.map((item) => (
                    <CartLine key={lineKey(item)} item={item} />
                  ))}
                </AnimatePresence>
              </ul>

              <section aria-label="Order summary" className="receipt min-w-0 lg:sticky lg:top-24">
                <h2 className="mb-5 text-2xl font-semibold tracking-[-0.03em]">Order Summary</h2>
                <CouponBox />
                <div className="receipt-rule my-6" />
                <ReceiptTotals totals={priceCart(cart, couponPercent)} />
                <Link href="/checkout" className="buy-button receipt-button mt-6">
                  Checkout
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </section>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
