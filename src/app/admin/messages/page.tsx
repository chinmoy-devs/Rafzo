import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { Inbox } from '@/components/admin/Inbox';
import { pageOf, param } from '@/lib/desk/params';
import { listMessages } from '@/lib/messages';

export const metadata = { title: 'Messages' };

export default function MessagesPage({ searchParams }: PageProps<'/admin/messages'>) {
  return (
    <DeskPage title="Messages">
      {async () => {
        const params = await searchParams;
        const filter = { onlyNew: param(params, 'show') === 'new', search: param(params, 'q'), page: pageOf(params) };
        return <Inbox {...await listMessages(filter)} filter={filter} />;
      }}
    </DeskPage>
  );
}
