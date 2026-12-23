'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, CreditCard, Lock, Smartphone, Truck, Wallet, Zap } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { EmptyCart } from '@/components/cart/EmptyCart';
import { isPhoto, lineKey } from '@/components/cart/CartLine';
import { Money } from '@/components/cart/Money';
import { CouponBox, ReceiptTotals } from '@/components/cart/Receipt';
import { PayCard } from '@/components/checkout/PayCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { useCart } from '@/lib/context/CartContext';
import { PAYMENTS, PaymentMethod, SHIPPING, ShippingMethod, formatMoney, priceCart } from '@/lib/cart/pricing';
import { EASE_OUT } from '@/lib/motion/hooks';

const EMPTY = { fullName: '', email: '', phone: '', streetAddress: '', city: '', postalCode: '', cardNumber: '', cardExpiry: '', cardCvc: '' };
type FieldName = keyof typeof EMPTY;

const PAYMENT_ICONS = { card: CreditCard, paypal: Wallet, applepay: Smartphone, cod: Banknote };

const digitsOf = (value: string, max: number) => value.replace(/\D/g, '').slice(0, max);
const FORMAT: Partial<Record<FieldName, (value: string) => string>> = {
  cardNumber: (v) => digitsOf(v, 16).replace(/(.{4})(?=.)/g, '$1 '),
  cardExpiry: (v) => digitsOf(v, 4).replace(/^(..)(.+)/, '$1 / $2'),
  cardCvc: (v) => digitsOf(v, 4),
};

function isPastExpiry(value: string) {
  const [month, year] = value.split(' / ').map(Number);
  // The first day after the card runs out
  return !(month >= 1 && month <= 12) || new Date(2000 + year, month, 1) <= new Date();
}

function check(form: typeof EMPTY, payment: PaymentMethod) {
  const errors: Partial<Record<FieldName, string>> = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Enter an email like name@example.com';
  if (form.phone.replace(/\D/g, '').length < 6) errors.phone = 'Enter your phone number';
  if (!form.streetAddress.trim()) errors.streetAddress = 'Enter your street address';
  if (!form.city.trim()) errors.city = 'Enter your city';
  if (!form.postalCode.trim()) errors.postalCode = 'Enter your postal code';
  if (payment === 'card') {
    if (form.cardNumber.replace(/\s/g, '').length < 15) errors.cardNumber = 'Enter the full card number';
    if (form.cardExpiry.length < 7 || isPastExpiry(form.cardExpiry)) errors.cardExpiry = 'Enter a date that has not passed';
    if (form.cardCvc.length < 3) errors.cardCvc = 'Enter the 3 or 4 digits';
  }
  return errors;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, couponPercent, isCartReady, lastOrder, placeOrder } = useCart();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [shipping, setShipping] = useState<ShippingMethod>('standard');
  const [payment, setPayment] = useState<PaymentMethod>('card');
  const [cardBack, setCardBack] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');

  // Next keeps this page alive in the background after leaving it, so reset it for
  // the next order and do not hold on to the card details
  useEffect(
    () => () => {
      setPlaced(false);
      setCardBack(false);
      setForm((prev) => ({ ...prev, cardNumber: '', cardExpiry: '', cardCvc: '' }));
    },
    []
  );

  // The cart is empty once the order is placed, so until the next page opens the order itself is shown
  const items = placed && lastOrder ? lastOrder.items : cart;
  const totals = placed && lastOrder ? lastOrder.totals : priceCart(cart, couponPercent, shipping);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (placed || sending) return;
    const found = check(form, payment);
    setErrors(found);
    const first = (Object.keys(EMPTY) as FieldName[]).find((name) => found[name]);
    if (first) {
      const input = formRef.current?.elements.namedItem(first) as HTMLInputElement | null;
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: 'center' });
      return;
    }
    setProblem('');
    setSending(true);
    // The card details stay in this browser: there is no payment service yet that could take them
    const refused = await placeOrder({
      name: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      street: form.streetAddress.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim(),
      shipping,
      payment,
    });
    setSending(false);
    if (refused) {
      setProblem(refused);
      return;
    }
    setPlaced(true);
    router.push('/payment-confirmation');
  };

  const field = (name: FieldName, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, className = '') => (
    <div className={`buy-field ${className}`}>
      <label htmlFor={name} className="block mb-2 text-base font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={(e) => {
          const value = FORMAT[name]?.(e.target.value) ?? e.target.value;
          setForm((prev) => ({ ...prev, [name]: value }));
          if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
        }}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        {...props}
      />
      {errors[name] && (
        <p id={`${name}-error`} className="mt-1.5 text-base text-[var(--error)]">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] flex flex-col">
      <Header activeNav="cart" />

      <main className="buy flex-1 w-full max-w-[1440px] mx-auto px-5 lg:px-20 pb-24 lg:pb-32">
        {!isCartReady ? (
          <div className="min-h-[70svh]" />
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <TextReveal as="h1" text="Checkout" className="buy-title pt-10 lg:pt-16 pb-8 lg:pb-12" />
            <form ref={formRef} onSubmit={submit} noValidate className="grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-10 items-start">
              <div className="space-y-4 min-w-0">
                <fieldset className="buy-panel min-w-0">
                  <legend className="float-left mb-6 text-[26px] font-semibold tracking-[-0.03em]">Billing Information</legend>
                  <div className="clear-both grid sm:grid-cols-2 gap-x-4 gap-y-5">
                    {field('fullName', 'Full Name', { autoComplete: 'name' }, 'sm:col-span-2')}
                    {field('email', 'Email Address', { type: 'email', autoComplete: 'email' })}
                    {field('phone', 'Phone Number', { type: 'tel', autoComplete: 'tel' })}
                    {field('streetAddress', 'Street Address', { autoComplete: 'street-address' }, 'sm:col-span-2')}
                    {field('city', 'City', { autoComplete: 'address-level2' })}
                    {field('postalCode', 'Postal Code', { autoComplete: 'postal-code' })}
                  </div>
                </fieldset>

                <fieldset className="buy-panel min-w-0">
                  <legend className="float-left mb-6 text-[26px] font-semibold tracking-[-0.03em]">Shipping Method</legend>
                  <div className="clear-both grid sm:grid-cols-2 gap-3">
                    {(Object.keys(SHIPPING) as ShippingMethod[]).map((id) => {
                      const Icon = id === 'express' ? Zap : Truck;
                      return (
                        <label key={id} className="buy-option">
                          <input type="radio" name="shipping" value={id} checked={shipping === id} onChange={() => setShipping(id)} className="sr-only" />
                          {shipping === id && <motion.span layoutId="shipping-mark" className="buy-option-mark" transition={{ duration: 0.45, ease: EASE_OUT }} />}
                          <Icon size={24} className="shrink-0" aria-hidden="true" />
                          <span className="flex-1 leading-snug">
                            <span className="block text-[17px] font-semibold">{SHIPPING[id].label}</span>
                            <span className="block text-base">{SHIPPING[id].days}</span>
                          </span>
                          <span className="text-[17px] font-semibold">{SHIPPING[id].price ? formatMoney(SHIPPING[id].price) : 'Free'}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="buy-panel min-w-0">
                  <legend className="float-left mb-6 text-[26px] font-semibold tracking-[-0.03em]">Payment Method</legend>
                  <div className="clear-both grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(PAYMENTS) as PaymentMethod[]).map((id) => {
                      const Icon = PAYMENT_ICONS[id];
                      return (
                        <label key={id} className="buy-option">
                          <input type="radio" name="payment" value={id} checked={payment === id} onChange={() => setPayment(id)} className="sr-only" />
                          {payment === id && <motion.span layoutId="payment-mark" className="buy-option-mark" transition={{ duration: 0.45, ease: EASE_OUT }} />}
                          <Icon size={24} className="shrink-0" aria-hidden="true" />
                          <span className="text-[17px] font-semibold">{PAYMENTS[id]}</span>
                        </label>
                      );
                    })}
                  </div>

                  <AnimatePresence initial={false}>
                    {payment === 'card' && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                        // Room for the focus rings, which overflow would cut off
                        className="overflow-hidden -mx-1 px-1 pb-1"
                      >
                        <div className="pt-8 grid xl:grid-cols-[1fr_1.05fr] gap-8 items-center">
                          <PayCard number={form.cardNumber} name={form.fullName} expiry={form.cardExpiry} cvc={form.cardCvc} back={cardBack} />
                          <div className="grid grid-cols-2 gap-x-4 gap-y-5 items-start">
                            {field('cardNumber', 'Card Number', { inputMode: 'numeric', autoComplete: 'cc-number' }, 'col-span-2')}
                            {field('cardExpiry', 'Expiration Date', { inputMode: 'numeric', autoComplete: 'cc-exp', placeholder: 'MM / YY' })}
                            {field('cardCvc', 'CVC', {
                              type: 'password',
                              inputMode: 'numeric',
                              autoComplete: 'cc-csc',
                              onFocus: () => setCardBack(true),
                              onBlur: () => setCardBack(false),
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </fieldset>
              </div>

              <section aria-label="Order review" className="receipt min-w-0 lg:sticky lg:top-24">
                <h2 className="mb-5 text-2xl font-semibold tracking-[-0.03em]">Order Review</h2>
                <ul className="space-y-3 max-h-[208px] overflow-y-auto" data-lenis-prevent={items.length > 3 ? '' : undefined}>
                  {items.map((item) => (
                    <li key={lineKey(item)} className="flex items-center gap-3">
                      <span className="relative shrink-0 w-[60px] h-[60px] rounded-[14px] bg-white overflow-hidden">
                        <Image src={item.product.thumbnail} alt="" fill sizes="60px" className={isPhoto(item.product) ? 'object-cover' : 'object-contain p-1'} />
                      </span>
                      <span className="flex-1 min-w-0 leading-snug">
                        <span className="block text-[17px] font-semibold truncate">{item.product.name}</span>
                        <span className="block text-base">Qty: {item.quantity}</span>
                      </span>
                      <span className="text-[17px] font-semibold tabular-nums">
                        <Money value={item.product.price * item.quantity} />
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="receipt-rule my-5" />
                <CouponBox />
                <div className="receipt-rule my-5" />
                <ReceiptTotals totals={totals} />
                <p role="alert" className="mt-4 text-[17px] font-medium text-[#8f1d0c] empty:hidden">
                  {problem}
                </p>
                <button type="submit" disabled={placed || sending} className="buy-button receipt-button mt-5">
                  <Lock size={18} aria-hidden="true" />
                  {placed || sending ? 'Placing Order...' : 'Place Order'}
                </button>
              </section>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
