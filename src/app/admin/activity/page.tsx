import React from 'react';
import { ActivityList } from '@/components/admin/Dashboard';
import { DeskPage } from '@/components/admin/DeskPage';
import { Head, Pager, Tools } from '@/components/admin/kit';
import { PAGE_SIZE } from '@/lib/desk/collections';
import { listActivity } from '@/lib/desk/overview';
import { pageOf, param } from '@/lib/desk/params';

export const metadata = { title: 'Activity' };

export default function ActivityPage({ searchParams }: PageProps<'/admin/activity'>) {
  return (
    <DeskPage title="Activity">
      {async () => {
        const params = await searchParams;
        const page = pageOf(params);
        const search = param(params, 'q');
        const { entries, total } = await listActivity(search, page);
        return (
          <div className="desk-page">
            <Head title="Activity" count={String(total)} />
            <Tools placeholder="Who or what" />
            {entries.length === 0 && <p className="desk-empty">{search ? `Nothing found for "${search}".` : 'No changes yet. Everything the team changes is written down here.'}</p>}
            <ActivityList entries={entries} />
            <Pager page={page} total={total} size={PAGE_SIZE} />
          </div>
        );
      }}
    </DeskPage>
  );
}
