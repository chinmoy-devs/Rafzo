import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { Products } from '@/components/admin/Products';
import { PAGE_SIZE } from '@/lib/desk/collections';
import { pageOf, param } from '@/lib/desk/params';
import { LOW_STOCK, PRODUCT_FILTERS, listProducts } from '@/lib/desk/products';

export const metadata = { title: 'Products' };

export default function ProductsPage({ searchParams }: PageProps<'/admin/products'>) {
  return (
    <DeskPage title="Products">
      {async () => {
        const params = await searchParams;
        const filter = { search: param(params, 'q'), category: param(params, 'category'), show: param(params, 'show') };
        const page = pageOf(params);
        return (
          <Products {...await listProducts(filter, page)} shows={PRODUCT_FILTERS} low={LOW_STOCK} page={page} size={PAGE_SIZE} filtered={Object.values(filter).some(Boolean)} />
        );
      }}
    </DeskPage>
  );
}
