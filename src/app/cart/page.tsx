'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { useCart } from '@/lib/context/CartContext';
import { Check, ArrowRight } from 'lucide-react';

interface CartRowItem {
  id: string;
  name: string;
  tag: string;
  image: string;
  price: number;
  qty: number;
  subtotal: number;
}

// Exact 3 items from Figma 98:1258 screenshot
const DEFAULT_FIGMA_ITEMS: CartRowItem[] = [
  {
    id: 'figma-item-1',
    name: 'AreoBook Ultra 15G',
    tag: 'Laptop',
    image: '/assets/figma/imgManWorkingAtDesk1.png',
    price: 12.0,
    qty: 2,
    subtotal: 30.0,
  },
  {
    id: 'figma-item-2',
    name: 'AreoBook Ultra 15G',
    tag: 'Laptop',
    image: '/assets/figma/imgManWorkingAtDesk1.png',
    price: 18.0,
    qty: 2,
    subtotal: 50.0,
  },
  {
    id: 'figma-item-3',
    name: 'AreoBook Ultra 15G',
    tag: 'Laptop',
    image: '/assets/figma/imgManWorkingAtDesk1.png',
    price: 30.0,
    qty: 2,
    subtotal: 150.0,
  },
];

export default function CartPage() {
  const router = useRouter();
  const { cart, removeFromCart, updateQuantity } = useCart();

  const [items, setItems] = useState<CartRowItem[]>(DEFAULT_FIGMA_ITEMS);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponMessage, setCouponMessage] = useState('');

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    removeFromCart(id);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.qty + delta);
          return {
            ...item,
            qty: newQty,
            subtotal: item.price * newQty,
          };
        }
        return item;
      })
    );
    const item = items.find((i) => i.id === id);
    if (item) {
      updateQuantity(id, Math.max(1, item.qty + delta));
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (code === 'RAFZO50' || code === 'MEGA50') {
      setCouponDiscount(50);
      setCouponApplied(true);
      setCouponMessage('50% Mega Discount applied!');
    } else if (code === 'TECH25' || code === 'DISCOUNT25') {
      setCouponDiscount(25);
      setCouponApplied(true);
      setCouponMessage('25% Discount applied!');
    } else if (code === '') {
      setCouponMessage('Please enter a coupon code.');
    } else {
      setCouponDiscount(15);
      setCouponApplied(true);
      setCouponMessage('Special 15% voucher applied!');
    }
  };

  // Calculations matching Figma
  const totalItemsCount = items.reduce((acc, it) => acc + it.qty, 0);
  const subTotalAmount = items.reduce((acc, it) => acc + it.subtotal, 0);
  const discountAmount = (subTotalAmount * couponDiscount) / 100;
  const taxAmount = subTotalAmount > 0 ? 10.0 : 0.0;
  const finalTotal = Math.max(0, subTotalAmount - discountAmount + taxAmount);

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="cart" />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title="My Cart"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'My Cart' },
        ]}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-20">
        {items.length === 0 ? (
          <div className="bg-[#f6f6f6] dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 p-12 sm:p-20 text-center space-y-6 max-w-xl mx-auto shadow-xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Your Cart is Empty</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              You haven&apos;t added any products to your cart yet.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm shadow-[0_0_20px_rgba(5,130,255,0.4)] transition-all"
            >
              <span>Explore Shop</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* ======================================================== */}
            {/* LEFT COLUMN: Cart Table & Coupon matching Figma 98:1258   */}
            {/* ======================================================== */}
            <div className="lg:col-span-8 space-y-8">
              {/* Cart Table Container */}
              <div className="bg-white dark:bg-[#041221] rounded-[20px] border border-slate-200 dark:border-[#449df6]/30 overflow-hidden shadow-sm dark:shadow-xl">
                {/* 1. Header Bar: bg-[#0258b8] from Figma */}
                <div className="bg-[#0258b8] h-[72px] sm:h-[84px] px-6 sm:px-9 flex items-center justify-between text-white font-medium text-sm sm:text-base">
                  <span className="w-2/5 text-left font-medium">Item Description</span>
                  <span className="w-1/5 text-center font-medium">Price</span>
                  <span className="w-1/5 text-center font-medium">Qty</span>
                  <span className="w-1/5 text-right font-medium">Subtotal</span>
                </div>

                {/* 2. Items List */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 px-4 sm:px-8 py-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="py-6 flex items-center justify-between gap-4"
                    >
                      {/* Item Description Column: Cancel Icon + Image + Title + Tag */}
                      <div className="w-2/5 flex items-center gap-3 sm:gap-4 min-w-0">
                        {/* Cancel Circle Icon: imgCancelCircle.svg from Figma */}
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="shrink-0 hover:scale-110 transition-transform cursor-pointer"
                          title="Remove item"
                        >
                          <div className="w-5 sm:w-6 h-5 sm:h-6 relative">
                            <Image
                              src="/assets/figma/imgCancelCircle.svg"
                              alt="Remove"
                              width={24}
                              height={24}
                            />
                          </div>
                        </button>

                        {/* Product Image: imgManWorkingAtDesk1.png from Figma */}
                        <div className="relative w-[70px] sm:w-[82px] h-[50px] sm:h-[58px] bg-slate-50 dark:bg-[#020d18] rounded-[6px] border border-slate-200 dark:border-slate-700/80 overflow-hidden shrink-0 flex items-center justify-center">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>

                        {/* Title & Tag */}
                        <div className="truncate space-y-1">
                          <h4 className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm lg:text-base truncate">
                            {item.name}
                          </h4>
                          <span className="inline-block bg-[#212121] text-white text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-[4px]">
                            {item.tag}
                          </span>
                        </div>
                      </div>

                      {/* Price Column */}
                      <div className="w-1/5 text-center">
                        <span className="text-xs sm:text-sm lg:text-base font-semibold text-slate-700 dark:text-slate-200">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>

                      {/* Qty Column: Stepper with imgAddCircle & imgRemoveCircle */}
                      <div className="w-1/5 flex justify-center">
                        <div className="border border-[#dedede] dark:border-slate-700 bg-white dark:bg-[#020d18] rounded-full h-[30px] sm:h-[32px] px-2 flex items-center justify-between gap-2.5 shadow-sm">
                          {/* Add Circle button */}
                          <button
                            onClick={() => handleUpdateQty(item.id, 1)}
                            className="hover:scale-110 transition-transform cursor-pointer"
                            title="Add"
                          >
                            <div className="w-4 h-4 sm:w-[18px] sm:h-[18px] relative">
                              <Image
                                src="/assets/figma/imgAddCircle.svg"
                                alt="Add"
                                width={18}
                                height={18}
                              />
                            </div>
                          </button>

                          {/* Quantity Number */}
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white min-w-3 text-center">
                            {item.qty}
                          </span>

                          {/* Remove Circle button */}
                          <button
                            onClick={() => handleUpdateQty(item.id, -1)}
                            className="hover:scale-110 transition-transform cursor-pointer"
                            title="Decrease"
                          >
                            <div className="w-4 h-4 sm:w-[18px] sm:h-[18px] relative">
                              <Image
                                src="/assets/figma/imgRemoveCircle.svg"
                                alt="Remove"
                                width={18}
                                height={18}
                              />
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* Subtotal Column */}
                      <div className="w-1/5 text-right">
                        <span className="text-xs sm:text-sm lg:text-base font-bold text-slate-900 dark:text-[#0582ff]">
                          ${item.subtotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Apply Coupon Bar from Figma 99:1897 */}
              <form
                onSubmit={handleApplyCoupon}
                className="flex items-center w-full h-[64px] sm:h-[72px] rounded-[16px] overflow-hidden border border-slate-200 dark:border-[#449df6]/30 shadow-sm dark:shadow-lg"
              >
                <input
                  type="text"
                  placeholder="Apply coupon"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 h-full bg-[#f6f6f6] dark:bg-[#041221] px-6 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-full bg-[#0258b8] hover:bg-[#0582ff] px-8 sm:px-10 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer shrink-0"
                >
                  Apply Coupon
                </button>
              </form>

              {couponMessage && (
                <p
                  className={`text-xs sm:text-sm font-medium flex items-center gap-1.5 ${
                    couponApplied ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                  }`}
                >
                  {couponApplied && <Check className="w-4 h-4" />}
                  <span>{couponMessage}</span>
                </p>
              )}
            </div>

            {/* ======================================================== */}
            {/* RIGHT COLUMN: Order Summary Card from Figma 98:1258      */}
            {/* ======================================================== */}
            <div className="lg:col-span-4 bg-[#f6f6f6] dark:bg-[#041221] rounded-[24px] border border-slate-200 dark:border-[#449df6]/30 p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-xl sticky top-24">
              {/* Order Summary Blue Header Pill */}
              <div className="bg-[#0258b8] rounded-[16px] px-8 py-3.5 text-center inline-block w-full">
                <h3 className="text-white font-bold text-base sm:text-lg capitalize tracking-tight">
                  Order Summary
                </h3>
              </div>

              {/* Breakdown Rows */}
              <div className="space-y-4 pt-2 border-b border-[#dedede] dark:border-slate-800 pb-5 text-sm">
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>Total Items</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {String(totalItemsCount).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>Sub Total</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    ${subTotalAmount.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>Coupon Discount</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    -${discountAmount.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>Tax</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    ${taxAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Total Row */}
              <div className="flex justify-between items-center border-b border-[#dedede] dark:border-slate-800 pb-5 text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                <span>Total</span>
                <span className="text-xl sm:text-2xl text-slate-900 dark:text-[#0582ff]">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>

              {/* Proceed to Checkout Black Button */}
              <button
                onClick={() => router.push('/checkout')}
                className="w-full h-[64px] rounded-[16px] bg-black hover:bg-[#0258b8] text-white font-semibold text-base flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95"
              >
                Proceed to Checkout
              </button>

              {/* Note Box at bottom */}
              <div className="bg-[#eaeaea] dark:bg-[#020d18] rounded-[16px] p-5 border border-slate-200 dark:border-slate-800/80 space-y-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Note:</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                  You’ll get instant access after successful payment.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
