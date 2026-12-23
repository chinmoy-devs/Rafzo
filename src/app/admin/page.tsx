import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { hasPassword, isAdmin } from '@/lib/admin';
import { listMessages } from '@/lib/messages';
import { Inbox } from '@/components/admin/Inbox';
import { Login } from '@/components/admin/Login';
import '@/components/contact/contact.css';
import '@/components/admin/admin.css';

export const metadata: Metadata = {
  title: 'Messages | Rafzo Admin',
  robots: { index: false, follow: false },
};

type Search = PageProps<'/admin'>['searchParams'];

export default function AdminPage({ searchParams }: PageProps<'/admin'>) {
  return (
    <main>
      <div className="mail admin">
        <Suspense fallback={<p className="admin-notice">Loading...</p>}>
          <Admin searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

async function Admin({ searchParams }: { searchParams: Search }) {
  await cookies();
  const params = await searchParams;
  const filter = {
    onlyNew: one(params.show) === 'new',
    search: one(params.q).replaceAll('\0', '').trim().slice(0, 200),
    page: Math.min(Math.max(Math.floor(Number(one(params.page))) || 1, 1), 100_000),
  };

  const result = await load(filter);
  if (result === 'no database') {
    return <p className="admin-notice">The database did not answer. Reload the page in a moment.</p>;
  }
  if ('messages' in result) return <Inbox {...result} filter={filter} />;
  return <Login ready={result.ready} />;
}

async function load(filter: Parameters<typeof listMessages>[0]) {
  try {
    if (await isAdmin()) return await listMessages(filter);
    return { ready: await hasPassword() };
  } catch (error) {
    console.error('The admin page could not read the database:', error);
    return 'no database' as const;
  }
}
