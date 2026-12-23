'use client';

import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { paletteVars } from '@/components/home/palette';
import { ProductPicture } from '@/components/product/ProductPicture';
import { formatMoney } from '@/lib/cart/pricing';
import type { DeskProduct } from '@/lib/desk/products';
import { Head, Pager, Tools } from './kit';

interface ProductsProps {
  products: DeskProduct[];
  total: number;
  categories: { name: string }[];
  shows: Record<string, string>;
  low: number;
  page: number;
  size: number;
  filtered: boolean;
}

export function Products({ products, total, categories, shows, low, page, size, filtered }: ProductsProps) {
  return (
    <div className="desk-page">
      <Head title="Products" count={String(total)}>
        <Link href="/admin/products/new" className="desk-button">
          <Plus size={20} aria-hidden="true" />
          Add a product
        </Link>
      </Head>
      <Tools
        placeholder="Search products"
        choices={[
          { name: 'category', label: 'Every category', options: categories.map(({ name }) => [name, name]) },
          { name: 'show', label: 'All products', options: Object.entries(shows) },
        ]}
      />
      {products.length === 0 && <p className="desk-empty">{filtered ? 'No products fit these filters.' : 'No products yet.'}</p>}
      <ul className="desk-products">
        {products.map(({ id, hidden, product }) => (
          <li key={id}>
            <Link href={`/admin/products/${id}`} className="desk-product" data-hidden={hidden}>
              <span className="palette desk-product-picture" style={paletteVars(product)}>
                <span>
                  <ProductPicture product={product} sizes="260px" />
                </span>
                {hidden && <i>Hidden</i>}
              </span>
              <b>{product.name}</b>
              <span className="desk-product-price">
                {formatMoney(product.price)}
                {product.oldPrice && <s>{formatMoney(product.oldPrice)}</s>}
              </span>
              <small data-low={product.stock <= low}>{product.stock === 0 ? 'Sold out' : `${product.stock} in stock`}</small>
            </Link>
          </li>
        ))}
      </ul>
      <Pager page={page} total={total} size={size} />
    </div>
  );
}
