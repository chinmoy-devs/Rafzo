import React from 'react';
import Image from 'next/image';
import type { CatalogProduct } from '@/lib/data/catalog';

/** Fills a square box: cutouts edge to edge, photos in a rounded frame. */
export function ProductPicture({ product, sizes, priority }: { product: CatalogProduct; sizes: string; priority?: boolean }) {
  const [zoom, x, y] = product.frame;
  return (
    <span className={product.photo ? 'product-photo' : 'product-cutout'} data-fade={product.fade} style={{ transformOrigin: `${product.focus[0]}% ${product.focus[1]}%` }}>
      <Image
        src={product.image}
        alt=""
        fill
        draggable={false}
        priority={priority}
        sizes={sizes}
        className={product.photo ? 'object-cover' : 'object-contain'}
        style={product.photo ? { transformOrigin: 'inherit' } : { transform: `scale(${zoom}) translate(${x}%, ${y}%)` }}
      />
    </span>
  );
}
