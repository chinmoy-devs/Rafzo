'use client';

import React from 'react';
import { useCart } from '@/lib/context/CartContext';
import { CheckCircle2, ShoppingBag } from 'lucide-react';

export const ToastNotification: React.FC = () => {
  const { notification, setIsCartOpen } = useCart();

  if (!notification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-700">
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#0f172a]/95 text-white border border-cyan-400/50 shadow-2xl shadow-cyan-500/20 backdrop-blur-md">
        <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
        <span className="text-xs font-semibold">{notification}</span>
        <button
          onClick={() => setIsCartOpen(true)}
          className="ml-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>View Cart</span>
        </button>
      </div>
    </div>
  );
};
