'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { priceCart } from '@/lib/cart/pricing';
import { EASE_OUT } from '@/lib/motion/hooks';
import { CartLine, lineKey } from './CartLine';
import { ReceiptTotals } from './Receipt';
import './cart.css';

function Panel({ close }: { close: () => void }) {
  const { cart, couponPercent } = useCart();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus();
    };
    // Runs once, while the panel is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="buy fixed inset-0 z-[60]" data-lenis-prevent>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="absolute inset-0 bg-[#020d18]/55" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        initial={{ x: '102%' }}
        animate={{ x: 0 }}
        exit={{ x: '102%' }}
        transition={{ duration: 0.55, ease: EASE_OUT }}
        className="absolute inset-y-2 right-2 left-2 sm:left-auto sm:w-[440px] rounded-[28px] overflow-hidden flex flex-col bg-white dark:bg-[#04101d]"
      >
        <div className="flex items-center justify-between pl-6 pr-4 py-4">
          <p className="text-2xl font-semibold tracking-[-0.03em]">My Cart</p>
          <button ref={closeButton} type="button" onClick={close} aria-label="Close cart" className="grid place-items-center w-11 h-11 rounded-full hover:bg-[var(--surface)] cursor-pointer">
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {cart.length === 0 ? (
          <p className="px-6 py-10 text-lg">Your cart is empty</p>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-2 pb-4 space-y-3">
              <AnimatePresence mode="popLayout">
                {cart.map((item) => (
                  <CartLine key={lineKey(item)} item={item} compact />
                ))}
              </AnimatePresence>
            </ul>
            <div className="receipt !rounded-t-none">
              <ReceiptTotals totals={priceCart(cart, couponPercent)} />
              <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
                <Link href="/cart" onClick={close} className="buy-button !bg-white !text-[#201a00]">
                  View Cart
                </Link>
                <Link href="/checkout" onClick={close} className="buy-button receipt-button">
                  Checkout
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

export const CartDrawer: React.FC = () => {
  const { isCartOpen, setIsCartOpen } = useCart();
  return <AnimatePresence>{isCartOpen && <Panel close={() => setIsCartOpen(false)} />}</AnimatePresence>;
};
