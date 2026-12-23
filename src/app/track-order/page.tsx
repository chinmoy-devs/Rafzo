'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Check, Download, Search } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { isPhoto, lineKey } from '@/components/cart/CartLine';
import { ReceiptTotals } from '@/components/cart/Receipt';
import { TextReveal } from '@/components/motion/TextReveal';
import { Journey } from '@/components/track/Journey';
import { useCart } from '@/lib/context/CartContext';
import { ORDER_STEPS, SAMPLE_ORDER, deliveryDay, findOrder, formatDay } from '@/lib/cart/orders';
import { Order, PAYMENTS, SHIPPING, formatMoney } from '@/lib/cart/pricing';
import { useMediaQuery } from '@/lib/motion/hooks';

function OrderView({ order }: { order: Order }) {
  const wide = useMediaQuery('(min-width: 768px)');
  const step = order.steps.length;
  const delivered = step === ORDER_STEPS.length;
  const due = formatDay(deliveryDay(order));

  return (
    <>
      <section aria-label="Shipment progress" className="journey-panel no-print">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-6 pt-7 md:px-10 md:pt-10">
          <div>
            <p className="text-lg font-medium">{order === SAMPLE_ORDER ? 'Sample order' : `Order ${order.id}`}</p>
            <h2 className="mt-1 text-[clamp(38px,5vw,72px)] font-semibold tracking-[-0.05em] leading-none">{order.cancelledAt ? 'Cancelled' : ORDER_STEPS[step - 1]}</h2>
          </div>
          <p className="text-lg md:text-xl font-medium">{order.cancelledAt
              ? `Cancelled on ${formatDay(order.cancelledAt)}`
              : delivered
                ? `Delivered on ${formatDay(order.steps[step - 1])}`
                : `Arrives by ${due}`}</p>
        </div>
        {!order.cancelledAt && <div className="md:mt-3">
          <Journey key={order.id} step={step} layout={wide ? 'wide' : 'tall'} />
        </div>}
        <ol className="grid gap-4 px-6 pb-8 md:grid-cols-4 md:gap-0 md:px-0 md:pb-10 md:text-center">
          {ORDER_STEPS.map((title, i) => {
            const date = order.steps[i];
            return (
              <li key={title} aria-current={i === step - 1 ? 'step' : undefined} className="flex items-start gap-3 md:flex-col md:items-center md:px-3">
                <span
                  className={`grid place-items-center shrink-0 w-9 h-9 rounded-full text-base font-semibold ${date ? 'bg-[var(--driven)] !text-white' : 'border-2 border-current'}`}
                  aria-hidden="true"
                >
                  {date ? <Check size={19} /> : i + 1}
                </span>
                <span className="leading-snug">
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="block text-base">
                    {date
                      ? new Date(date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
                      : i === ORDER_STEPS.length - 1 && !order.cancelledAt
                        ? `Estimated ${due}`
                        : 'Not yet'}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-4 lg:mt-6 grid lg:grid-cols-[1fr_400px] gap-4 lg:gap-6 items-start">
        <section aria-label="Items in this shipment" className="buy-panel no-print min-w-0">
          <h2 className="text-[26px] font-semibold tracking-[-0.03em]">Items in this shipment</h2>
          <ul className="mt-6 space-y-3">
            {order.items.map((item) => (
              <li key={lineKey(item)} className="flex items-center gap-3 sm:gap-4 p-3 pr-4 sm:pr-5 rounded-[20px] bg-[var(--field)]">
                <span className="relative shrink-0 w-[64px] h-[64px] sm:w-[88px] sm:h-[88px] rounded-[14px] bg-white overflow-hidden">
                  <Image src={item.product.thumbnail} alt="" fill sizes="88px" className={isPhoto(item.product) ? 'object-cover' : 'object-contain p-1.5'} />
                </span>
                <span className="flex-1 min-w-0 leading-snug sm:flex sm:items-center sm:justify-between sm:gap-4">
                  <span className="block min-w-0">
                    <span className="block text-lg font-semibold break-words">{item.product.name}</span>
                    <span className="block text-base">Qty: {item.quantity}</span>
                  </span>
                  <span className="block mt-1 sm:mt-0 text-lg font-semibold tabular-nums">{formatMoney(item.product.price * item.quantity)}</span>
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-7 grid sm:grid-cols-2 gap-5 text-[17px] leading-relaxed">
            <div>
              <dt className="font-semibold">Delivery address</dt>
              <dd>{order.address}</dd>
            </div>
            <div>
              <dt className="font-semibold">Shipping Method</dt>
              <dd>
                {SHIPPING[order.shipping].label}, {SHIPPING[order.shipping].days}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-label="Invoice" className="receipt min-w-0">
          <h2 className="mb-5 text-2xl font-semibold tracking-[-0.03em]">Order Details</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[17px]">
            {[
              ['Order ID', order.id],
              ['Date', formatDay(order.placedAt)],
              ['Payment', PAYMENTS[order.payment]],
            ].map(([label, value]) => (
              <React.Fragment key={label}>
                <dt>{label}</dt>
                <dd className="text-right font-semibold tabular-nums">{value}</dd>
              </React.Fragment>
            ))}
          </dl>
          {/* On paper the items and the address belong to the invoice */}
          <div className="hidden print:block mt-5 space-y-2 text-[17px]">
            <p>
              {order.name && `${order.name}, `}
              {order.address}
            </p>
            {order.items.map((item) => (
              <p key={lineKey(item)} className="flex justify-between gap-4">
                <span>
                  {item.quantity} × {item.product.name}
                </span>
                <span>{formatMoney(item.product.price * item.quantity)}</span>
              </p>
            ))}
          </div>
          <div className="receipt-rule my-5" />
          <ReceiptTotals totals={order.totals} />
          <button type="button" onClick={() => window.print()} className="buy-button receipt-button mt-6 no-print">
            <Download size={20} aria-hidden="true" />
            Download Invoice
          </button>
        </section>
      </div>
    </>
  );
}

/** What the shop knows about an order now: 'none' when there is no such order, nothing when it did not answer. */
async function askShop(number: string, contact: string): Promise<Order | 'none' | undefined> {
  try {
    const response = await fetch('/api/orders/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number, contact }),
    });
    if (response.status === 404) return 'none';
    return response.ok ? await response.json() : undefined;
  } catch {
    return undefined;
  }
}

export default function OrderTrackingPage() {
  const { orders, updateOrder, isCartReady } = useCart();
  const [searching, setSearching] = useState(false);
  const asked = useRef(new Set<string>());
  const [picked, setPicked] = useState<Order | null>(null);
  const [number, setNumber] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  // An order of this browser is shown as it was saved last, so it changes along when the shop answers
  const chosen = picked ?? orders[0] ?? null;
  const order = orders.find(({ id }) => id === chosen?.id) ?? chosen;

  useEffect(() => {
    if (!order || order === SAMPLE_ORDER || asked.current.has(order.id)) return;
    asked.current.add(order.id);
    askShop(order.id, order.email).then((now) => {
      if (now && now !== 'none') updateOrder(now);
    });
  }, [order, updateOrder]);
  // Asks again on the next visit: Next keeps the page alive in the background
  useEffect(() => {
    const known = asked.current;
    return () => known.clear();
  }, []);

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!number.trim() || !contact.trim()) {
      setError('Enter the order number and your email or phone');
      return;
    }
    setSearching(true);
    const answer = await askShop(number, contact);
    setSearching(false);
    // Orders from before the shop kept them are only known to this browser
    const found = answer && answer !== 'none' ? answer : findOrder(orders, number, contact);
    if (found) {
      asked.current.add(found.id);
      updateOrder(found);
      setPicked(found);
    }
    setError(found ? '' : answer ? 'No order matches these. Check the number and the email or phone you ordered with.' : 'The shop did not answer. Try again in a moment.');
  };

  return (
    <div className="track-page min-h-screen bg-white dark:bg-[#020d18] flex flex-col">
      <Header activeNav="shop" />

      <main className="buy flex-1 w-full max-w-[1440px] mx-auto px-5 lg:px-20 pb-24 lg:pb-32">
        <div className="no-print grid xl:grid-cols-[1fr_640px] gap-x-12 gap-y-8 items-end pt-10 lg:pt-14 pb-8 lg:pb-10">
          <TextReveal as="h1" text="Track Order" className="buy-title xl:!text-[min(6.4vw,100px)]" />
          <form onSubmit={track} noValidate>
            <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <div className="buy-field">
                <label htmlFor="order-number" className="block mb-2 text-base font-medium">
                  Order Number
                </label>
                <input id="order-number" value={number} onChange={(e) => setNumber(e.target.value)} autoComplete="off" aria-describedby="track-error" />
              </div>
              <div className="buy-field">
                <label htmlFor="order-contact" className="block mb-2 text-base font-medium">
                  Email / Phone
                </label>
                <input id="order-contact" value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="email" aria-describedby="track-error" />
              </div>
              <button type="submit" disabled={searching} className="buy-button">
                <Search size={20} aria-hidden="true" />
                Track Parcel
              </button>
            </div>
            <p id="track-error" role="status" className="mt-2 text-base text-[var(--error)] empty:hidden">
              {error}
            </p>
          </form>
        </div>

        {orders.length > 1 && (
          <div className="no-print flex flex-wrap gap-2 mb-4" role="group" aria-label="Your orders">
            {orders.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={o.id === order?.id}
                onClick={() => setPicked(o)}
                className="h-11 px-5 rounded-full text-base font-medium tabular-nums cursor-pointer bg-[var(--surface)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--field)]"
              >
                {o.id}
              </button>
            ))}
          </div>
        )}

        {!isCartReady ? (
          <div className="min-h-[60svh]" />
        ) : order ? (
          <OrderView order={order} />
        ) : (
          <div className="buy-panel min-h-[44svh] flex flex-col items-center justify-center gap-6 text-center">
            <p className="text-[clamp(26px,3vw,40px)] font-semibold tracking-[-0.04em] leading-tight text-balance">No orders on this device yet</p>
            <button type="button" onClick={() => setPicked(SAMPLE_ORDER)} className="buy-button">
              See a sample order
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
