import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Login } from '@/components/admin/Login';
import { Shell } from '@/components/admin/Shell';
import { getMember, hasPassword } from '@/lib/admin';
import { getWaiting } from '@/lib/desk/overview';
import '@/components/contact/contact.css';
import '@/components/admin/admin.css';

export const metadata: Metadata = {
  title: { template: '%s | Rafzo Admin', default: 'Rafzo Admin' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="desk-notice">Loading...</p>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await cookies();
  const state = await look();
  if (state === 'no database') return <p className="desk-notice">The database did not answer. Reload the page in a moment.</p>;
  if (!state.me) return <Login ready={state.ready} />;
  return (
    <Shell me={state.me} waiting={state.waiting}>
      {children}
    </Shell>
  );
}

async function look() {
  try {
    const me = await getMember();
    return me ? { me, waiting: await getWaiting() } : { me, ready: await hasPassword() };
  } catch (error) {
    console.error('The admin could not read the database:', error);
    return 'no database' as const;
  }
}
