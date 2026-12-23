import React from 'react';
import { Dashboard } from '@/components/admin/Dashboard';
import { DeskPage } from '@/components/admin/DeskPage';
import { getOverview, getWaiting } from '@/lib/desk/overview';
import { SHOP_ZONE } from '@/lib/shopTime';

export const metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <DeskPage title="Dashboard">
      {async (me) => {
        const [data, waiting] = await Promise.all([getOverview(), getWaiting()]);
        const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: SHOP_ZONE });
        return <Dashboard name={me.name.split(' ')[0]} today={today} waiting={waiting} data={data} />;
      }}
    </DeskPage>
  );
}
