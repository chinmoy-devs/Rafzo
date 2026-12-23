import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { Orders } from '@/components/admin/Orders';
import { PAGE_SIZE } from '@/lib/desk/collections';
import { ORDER_FILTERS, listOrders } from '@/lib/desk/orders';
import { orderFilter, pageOf } from '@/lib/desk/params';

export const metadata = { title: 'Orders' };

export default function OrdersPage({ searchParams }: PageProps<'/admin/orders'>) {
  return (
    <DeskPage title="Orders">
      {async () => {
        const params = await searchParams;
        const page = pageOf(params);
        return <Orders {...await listOrders(orderFilter(params), page)} page={page} size={PAGE_SIZE} shows={ORDER_FILTERS} />;
      }}
    </DeskPage>
  );
}
