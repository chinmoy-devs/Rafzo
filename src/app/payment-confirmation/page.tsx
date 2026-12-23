'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { lineKey } from '@/components/cart/CartLine';
import { EmptyCart } from '@/components/cart/EmptyCart';
import { ReceiptTotals } from '@/components/cart/Receipt';
import { TextReveal } from '@/components/motion/TextReveal';
import { useCart } from '@/lib/context/CartContext';
import { PAYMENTS, SHIPPING, formatMoney } from '@/lib/cart/pricing';

export default function PaymentConfirmationPage() {
  const { lastOrder: order, isCartReady } = useCart();

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] flex flex-col">
      <Header activeNav="cart" />

      <main className="buy flex-1 w-full max-w-[1440px] mx-auto px-5 lg:px-20 pb-24 lg:pb-32">
        {!isCartReady ? (
          <div className="min-h-[70svh]" />
        ) : !order ? (
          <EmptyCart title="No recent order" />
        ) : (
          <div className="grid lg:grid-cols-[1fr_440px] gap-12 lg:gap-16 items-start pt-10 lg:pt-16">
            <div className="lg:sticky lg:top-28">
              <TextReveal as="h1" text={`Thank you, ${order.name.split(/\s+/)[0]}`} className="buy-title text-balance break-words" />
              <p className="mt-6 max-w-[42ch] text-lg lg:text-xl leading-relaxed text-balance">
                Order has been placed successfully! It ships by {SHIPPING[order.shipping].label.toLowerCase()} in {SHIPPING[order.shipping].days.toLowerCase()} to {order.address}.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/shop" className="buy-button">
                  Shop More
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
                <Link href="/track-order" className="buy-button !bg-[var(--surface)] !text-[var(--ink)]">
                  Track Order
                </Link>
              </div>
            </div>

            <div>
              <div className="printer-slot" />
              <div className="printer-paper">
                <section aria-label="Receipt" className="receipt !pt-9">
                  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[17px]">
                    {[
                      ['Order ID', order.id],
                      ['Date', new Date(order.placedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })],
                      ['Payment', PAYMENTS[order.payment]],
                    ].map(([label, value]) => (
                      <React.Fragment key={label}>
                        <dt>{label}</dt>
                        <dd className="text-right font-semibold tabular-nums">{value}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                  <div className="receipt-rule my-5" />
                  <ul className="space-y-2.5 text-[17px]">
                    {order.items.map((item) => (
                      <li key={lineKey(item)} className="flex justify-between gap-4">
                        <span>
                          {item.quantity} × {item.product.name}
                        </span>
                        <span className="font-semibold tabular-nums">{formatMoney(item.product.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="receipt-rule my-5" />
                  <ReceiptTotals totals={order.totals} />
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
