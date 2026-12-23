import 'server-only';
import { isAdmin } from '@/lib/admin';
import { query } from '@/lib/db';
import type { Letter } from '@/components/contact/details';

export interface StoredMessage extends Letter {
  id: string;
  sentAt: string;
  read: boolean;
}

export const PAGE_SIZE = 50;

/** One page of messages, newest first. */
export async function listMessages({ onlyNew, search, page }: { onlyNew: boolean; search: string; page: number }) {
  if (!(await isAdmin())) throw new Error('Not logged in');
  const [list, counts] = await Promise.all([
    query<Omit<StoredMessage, 'sentAt'> & { sentAt: Date }>(
      `select id::text as id, first_name as "firstName", last_name as "lastName", email, phone, subject, message,
         created_at as "sentAt", read_at is not null as read
       from contact_messages
       where (not $1 or read_at is null)
         and strpos(lower(concat_ws(' ', first_name, last_name, email, phone, subject, message)), lower($2)) > 0
       order by contact_messages.id desc
       limit $3 offset $4`,
      [onlyNew, search, PAGE_SIZE + 1, (page - 1) * PAGE_SIZE]
    ),
    query<{ all: number; unread: number }>(
      'select count(*)::int as "all", (count(*) filter (where read_at is null))::int as unread from contact_messages'
    ),
  ]);
  return {
    messages: list.rows.slice(0, PAGE_SIZE).map((row): StoredMessage => ({ ...row, sentAt: row.sentAt.toISOString() })),
    more: list.rows.length > PAGE_SIZE,
    ...counts.rows[0],
  };
}
