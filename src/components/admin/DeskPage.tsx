import React, { Suspense } from 'react';
import { cookies } from 'next/headers';
import { unstable_rethrow } from 'next/navigation';
import { Member, getMember } from '@/lib/admin';

interface DeskPageProps {
  title: string;
  /** Reads what the page needs. Runs only for someone who is logged in. */
  children: (me: Member) => Promise<React.ReactNode>;
}

/** One page of the admin. The layout around it shows the login, but this check does not rely on that. */
export function DeskPage(props: DeskPageProps) {
  return (
    <Suspense
      fallback={
        <div className="desk-page" aria-busy="true">
          <header className="desk-head">
            <h1 className="desk-title">{props.title}</h1>
          </header>
          <div className="desk-wait" />
        </div>
      }
    >
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ children }: DeskPageProps) {
  await cookies();
  try {
    const me = await getMember();
    return me ? await children(me) : null;
  } catch (error) {
    // "Not found" and the like are messages for Next.js
    unstable_rethrow(error);
    console.error('An admin page could not be read:', error);
    return <p className="desk-notice">The database did not answer. Reload the page in a moment.</p>;
  }
}
