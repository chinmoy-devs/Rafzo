import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { listCategories } from '@/lib/desk/products';

export const metadata = { title: 'New product' };

export default function NewProductPage() {
  return <DeskPage title="New product">{async () => <ProductEditor id={null} categories={await listCategories()} />}</DeskPage>;
}
