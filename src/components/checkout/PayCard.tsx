import React from 'react';
import Image from 'next/image';

/** Preview of the bank card. It fills in while typing and turns over for the security code. */
export function PayCard({ number, name, expiry, cvc, back }: { number: string; name: string; expiry: string; cvc: string; back: boolean }) {
  const digits = number.replace(/\s/g, '').padEnd(16, '•').match(/.{1,4}/g)!.join(' ');
  return (
    <div className="pay-card" data-back={back} aria-hidden="true">
      <div>
        <div className="pay-card-side">
          <div className="flex items-start justify-between">
            <svg viewBox="0 0 48 36" className="w-[13cqw]">
              <rect width="48" height="36" rx="7" fill="#ffe14d" />
              <path d="M0 12h16v12H0M48 12H32v12h16M16 0v36M32 0v36" fill="none" stroke="#8a7400" strokeWidth="1.5" />
            </svg>
            <div className="relative w-[26cqw] aspect-[3.3] brightness-0 invert">
              <Image src="/assets/rafzo-logo.webp" alt="" fill sizes="120px" className="object-contain object-right" />
            </div>
          </div>
          <div>
            <p className="text-[7.4cqw] font-medium tabular-nums tracking-[0.02em] whitespace-nowrap">{digits}</p>
            <div className="flex justify-between gap-4 mt-[3.5cqw] text-[4.4cqw] font-medium">
              <span className="truncate">{name || 'Full Name'}</span>
              <span className="tabular-nums">{expiry || 'MM / YY'}</span>
            </div>
          </div>
        </div>
        <div className="pay-card-side">
          <div className="-mx-[7cqw] h-[14cqw] bg-[#04101d]" />
          <div className="flex items-center justify-end h-[11cqw] px-[4cqw] rounded-[2cqw] bg-white text-[#0f172a] text-[6cqw] font-semibold tabular-nums">
            {cvc.replace(/./g, '•') || 'CVC'}
          </div>
          <div className="h-[8cqw]" />
        </div>
      </div>
    </div>
  );
}
