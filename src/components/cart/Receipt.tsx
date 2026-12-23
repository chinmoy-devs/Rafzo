'use client';

import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { TAX_LABEL, Totals } from '@/lib/cart/pricing';
import { Money } from './Money';

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt>{label}</dt>
      <dd className="font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

export function ReceiptTotals({ totals }: { totals: Totals }) {
  return (
    <dl className="space-y-2.5 text-[17px]">
      <Row label={`Subtotal (${totals.count} ${totals.count === 1 ? 'item' : 'items'})`}>
        <Money value={totals.subtotal} />
      </Row>
      {totals.discount > 0 && (
        <Row label={`Coupon (${totals.percent}% off)`}>
          <Money value={-totals.discount} />
        </Row>
      )}
      <Row label="Shipping">{totals.shipping ? <Money value={totals.shipping} /> : 'Free'}</Row>
      <Row label={TAX_LABEL}>
        <Money value={totals.tax} />
      </Row>
      <div className="receipt-rule !mt-5 pt-4 flex items-end justify-between gap-4">
        <dt className="text-xl font-semibold pb-1">Total</dt>
        <dd className="text-[clamp(32px,3vw,44px)] font-semibold tracking-[-0.05em] tabular-nums">
          <Money value={totals.total} />
        </dd>
      </div>
    </dl>
  );
}

export function CouponBox() {
  const { coupon, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  if (coupon) {
    return (
      <p className="flex items-center justify-between gap-3 text-[17px]">
        <span>
          Coupon <strong>{coupon}</strong> applied
        </span>
        <button type="button" onClick={removeCoupon} aria-label="Remove coupon" className="grid place-items-center w-11 h-11 -mr-2 rounded-full hover:bg-black/10 cursor-pointer">
          <X size={20} aria-hidden="true" />
        </button>
      </p>
    );
  }

  const apply = async () => {
    if (checking) return;
    setChecking(true);
    const problem = await applyCoupon(code);
    setChecking(false);
    setError(problem);
    if (!problem) setCode('');
  };

  // Not a <form>: in the checkout this box sits inside the order form
  return (
    <div>
      <div className="receipt-coupon">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError('');
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            apply();
          }}
          placeholder="Coupon code"
          aria-label="Coupon code"
          aria-invalid={!!error}
          aria-describedby="coupon-error"
          autoComplete="off"
        />
        <button type="button" onClick={apply} aria-label="Apply coupon" disabled={checking} className="disabled:opacity-60 grid place-items-center w-[42px] h-[42px] rounded-full bg-[#201a00] !text-white cursor-pointer">
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
      <p id="coupon-error" role="status" className="text-base font-medium text-[#8f1d0c] empty:hidden mt-2 pl-5">
        {error}
      </p>
    </div>
  );
}
