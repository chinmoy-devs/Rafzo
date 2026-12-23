'use client';

import React, { useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { Money } from '@/components/cart/Money';
import { Digit } from '@/components/motion/Countdown';
import { formatMoney } from '@/lib/cart/pricing';
import { useCart } from '@/lib/context/CartContext';
import { CatalogProduct, toCartProduct } from '@/lib/data/catalog';
import '@/components/cart/cart.css';

/** Throws a copy of the picture from the button into the cart of the navbar. */
function throwToCart(from: HTMLElement, image: string) {
  const cart = document.querySelector('.site-nav a[href="/cart"]');
  if (!cart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = from.getBoundingClientRect();
  const end = cart.getBoundingClientRect();
  const copy = new Image();
  copy.src = image;
  copy.alt = '';
  copy.className = 'product-thrown';
  copy.style.left = `${start.left + start.width / 2 - 60}px`;
  copy.style.top = `${start.top - 90}px`;
  document.body.append(copy);

  const x = end.left + end.width / 2 - (start.left + start.width / 2);
  const y = end.top + end.height / 2 - (start.top - 30);
  copy
    .animate(
      [
        { transform: 'translate(0, 60px) scale(0.3)', opacity: 0, easing: 'cubic-bezier(0.2, 1.3, 0.4, 1)' },
        { transform: 'translate(0, -20px) scale(1) rotate(-8deg)', opacity: 1, offset: 0.35, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
        { transform: `translate(${x}px, ${y}px) scale(0.12) rotate(200deg)`, opacity: 1 },
      ],
      { duration: 1000 }
    )
    .finished.finally(() => copy.remove());
}

export function BuyBar({ product }: { product: CatalogProduct }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState(product.colors[0]?.name);
  const button = useRef<HTMLButtonElement>(null);
  const soldOut = product.stock === 0;

  const add = () => {
    addToCart(toCartProduct(product), quantity, color);
    throwToCart(button.current!, product.image);
    setQuantity(1);
  };

  return (
    <div className="product-buy" role="group" aria-label={`Buy ${product.name}`}>
      <div className="product-buy-name">
        <p className="truncate font-semibold">{product.name}</p>
        <p className="flex items-baseline gap-2 tabular-nums">
          <Money value={product.price * quantity} className="text-xl font-semibold text-[var(--blue)]" />
          {product.oldPrice && (
            <s className="text-base text-[var(--soft)]">
              <span className="sr-only">Before: </span>
              {formatMoney(product.oldPrice * quantity)}
            </s>
          )}
        </p>
      </div>

      {product.colors.length > 0 && !soldOut && (
        <fieldset className="product-colors">
          <legend className="sr-only">Colour</legend>
          {product.colors.map(({ name, hex }) => (
            <label key={name}>
              <input type="radio" name="colour" value={name} checked={color === name} onChange={() => setColor(name)} className="sr-only" />
              <span style={{ background: hex }} />
              {name}
            </label>
          ))}
        </fieldset>
      )}

      <div className="product-buy-do">
        {!soldOut && (
          <div className="cart-step" role="group" aria-label="Quantity">
            <button type="button" onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} aria-label="One less">
              <Minus size={18} aria-hidden="true" />
            </button>
            <span className="flex justify-center min-w-7 text-lg tabular-nums" aria-live="polite" aria-label={String(quantity)}>
              {[...String(quantity)].map((d, i, all) => (
                <Digit key={all.length - i} value={d} />
              ))}
            </span>
            <button type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= product.stock} aria-label="One more">
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        <button ref={button} type="button" onClick={add} disabled={soldOut} className="product-add">
          {soldOut ? (
            'Out of Stock'
          ) : (
            <>
              Add to Cart
              <ShoppingBag size={20} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
