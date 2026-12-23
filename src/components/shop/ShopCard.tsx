'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Plus } from 'lucide-react';
import { paletteVars, vars } from '@/components/home/palette';
import { ProductPicture } from '@/components/product/ProductPicture';
import { formatMoney } from '@/lib/cart/pricing';
import { throwToCart } from '@/lib/cart/throwToCart';
import { useCart } from '@/lib/context/CartContext';
import { CatalogProduct, productPath, toCartProduct } from '@/lib/data/catalog';
import { EASE_OUT } from '@/lib/motion/hooks';
import type { Span } from './spans';

export function ShopCard({ product, span, ref }: { product: CatalogProduct; span: Span; ref?: React.Ref<HTMLLIElement> }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const liked = isInWishlist(product.slug);
  const soldOut = product.stock === 0;

  return (
    <motion.li
      ref={ref}
      layout="position"
      className={`shop-item ${span.wide > 3 ? 'shop-item-wide' : ''} ${span.narrow > 1 ? 'shop-item-row' : ''}`}
      style={vars({ '--wide': span.wide, '--narrow': span.narrow })}
      initial={{ opacity: 0, y: 110 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.86, transition: { duration: 0.22 } }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.9, ease: EASE_OUT, layout: { duration: 0.6, ease: EASE_OUT } }}
    >
      <article className={`palette shop-card ${product.photo ? 'shop-card-photo' : ''}`} style={paletteVars(product)}>
        <span className="shop-disc" aria-hidden="true" />
        <Link href={productPath(product.slug)} draggable={false} tabIndex={-1} aria-hidden="true" className="shop-picture">
          <span>
            <ProductPicture product={product} sizes={product.small ? '520px' : '(min-width: 1024px) 700px, 90vw'} />
          </span>
        </Link>

        <button
          type="button"
          className="shop-heart"
          aria-pressed={liked}
          aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          onClick={() => toggleWishlist(product.slug)}
        >
          <Heart size={20} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        <div className="shop-text">
          {product.badges && (
            <p className="shop-badges">
              {product.badges.map((badge) => (
                <span key={badge}>{badge}</span>
              ))}
            </p>
          )}
          <h3>
            <Link href={productPath(product.slug)}>{product.name}</Link>
          </h3>
          <p className="shop-note">{product.description}</p>
          <div className="shop-buy">
            <p className="shop-price">
              <b>{formatMoney(product.price)}</b>
              {product.oldPrice && (
                <s>
                  <span className="sr-only">Before: </span>
                  {formatMoney(product.oldPrice)}
                </s>
              )}
            </p>
            <button
              type="button"
              className="palette-button shop-add"
              disabled={soldOut}
              aria-label={soldOut ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
              onClick={(e) => {
                addToCart(toCartProduct(product));
                throwToCart(e.currentTarget, product.image);
              }}
            >
              <span>{soldOut ? 'Out of Stock' : 'Add to Cart'}</span>
              {!soldOut && <Plus size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </article>
    </motion.li>
  );
}
