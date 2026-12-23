'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '@/lib/context/CartContext';
import { EASE_OUT } from '@/lib/motion/hooks';

export const ToastNotification: React.FC = () => {
  const { notification, setIsCartOpen, isCartOpen } = useCart();
  const added = notification?.startsWith('Added') && notification.endsWith('cart');

  return (
    <div role="status" className="toast-place fixed z-50 bottom-4 inset-x-4 sm:bottom-6 sm:right-6 sm:left-auto pointer-events-none flex justify-center">
      <AnimatePresence mode="popLayout">
        {notification && !isCartOpen && (
          <motion.div
            key={notification}
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="pointer-events-auto flex items-center gap-4 min-h-14 pl-6 pr-2 py-2 rounded-full bg-[#ffe14d] text-[#201a00] text-base font-medium shadow-[0_12px_36px_rgba(2,13,24,0.25)]"
          >
            <span className={added ? '' : 'pr-4'}>{notification}</span>
            {added && (
              <button type="button" onClick={() => setIsCartOpen(true)} className="shrink-0 h-10 px-5 rounded-full bg-[#201a00] !text-white font-semibold cursor-pointer">
                View Cart
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
