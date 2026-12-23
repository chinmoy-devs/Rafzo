import React from 'react';
import { notFound } from 'next/navigation';
import { DeskPage } from '@/components/admin/DeskPage';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { HOME_SLUGS } from '@/lib/data/catalog';
import { getDeskProduct, listCategories } from '@/lib/desk/products';

export const metadata = { title: 'Product' };

export default function EditProductPage({ params }: PageProps<'/admin/products/[id]'>) {
  return (
    <DeskPage title="Product">
      {async () => {
        const { id } = await params;
        const [found, categories] = await Promise.all([getDeskProduct(id), listCategories()]);
        if (!found) notFound();
        const { product, hidden, categoryId, history } = found;
        return (
          <ProductEditor key={id} id={id} product={product} hidden={hidden} categoryId={categoryId} categories={categories} history={history} fixed={HOME_SLUGS.includes(product.slug)} />
        );
      }}
    </DeskPage>
  );
}
