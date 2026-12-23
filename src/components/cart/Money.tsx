import React from 'react';
import { formatMoney } from '@/lib/cart/pricing';
import { vars } from '@/components/home/palette';
import './cart.css';

const DIGITS = [...'0123456789'];

/** A price whose digits roll like a counter when it changes. */
export function Money({ value, className = '' }: { value: number; className?: string }) {
  const text = formatMoney(value);
  return (
    <span className={`money ${className}`}>
      <span className="sr-only">{text}</span>
      {[...text].map((char, i) => (
        // Counted from the right, so cents stay cents when the price gains a digit
        <span key={text.length - i} aria-hidden="true" className="money-slot">
          {/\d/.test(char) ? (
            <span className="money-roll" style={vars({ '--d': char })}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          ) : (
            char
          )}
        </span>
      ))}
    </span>
  );
}
