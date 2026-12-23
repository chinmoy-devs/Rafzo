'use client';

import React, { useRef, useState } from 'react';
import Form from 'next/form';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { setRead } from '@/app/admin/actions';
import type { StoredMessage } from '@/lib/messages';
import { When } from './kit';
import { OpenLetter } from './OpenLetter';

interface Filter {
  onlyNew: boolean;
  search: string;
  page: number;
}

interface InboxProps {
  messages: StoredMessage[];
  more: boolean;
  all: number;
  unread: number;
  filter: Filter;
}

function address({ onlyNew, search, page }: Filter) {
  const params = new URLSearchParams();
  if (onlyNew) params.set('show', 'new');
  if (search) params.set('q', search);
  if (page > 1) params.set('page', String(page));
  return params.size ? `/admin/messages?${params}` : '/admin/messages';
}

export function Inbox({ messages, more, all, unread, filter }: InboxProps) {
  const params = useSearchParams();
  // Read and unread as changed here, on top of what the server sent
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);
  const rows = useRef<HTMLUListElement>(null);

  const isRead = (message: StoredMessage) => changed[message.id] ?? message.read;
  const waiting = messages.reduce((sum, m) => sum + Number(m.read) - Number(isRead(m)), unread);
  // A message that was just read leaves the list of new ones, but stays open
  const [opened, setOpened] = useState<StoredMessage>();
  const open = [...messages, ...(opened ? [opened] : [])].find((message) => message.id === params.get('open'));

  const mark = async (id: string, read: boolean) => {
    setChanged((now) => ({ ...now, [id]: read }));
    const saved = await setRead(id, read).catch(() => false);
    setFailed(!saved);
    if (!saved) setChanged((now) => ({ ...now, [id]: !read }));
  };

  // The open message is part of the address, so the back button of a phone closes it
  const show = (id?: string) => {
    const next = new URLSearchParams(params.toString());
    if (id) next.set('open', id);
    else next.delete('open');
    window.history.pushState(null, '', next.size ? `/admin/messages?${next}` : '/admin/messages');
  };

  const close = () => {
    const id = open?.id;
    setOpened(undefined);
    show();
    // Back to the row it came from, for the keyboard
    requestAnimationFrame(() => rows.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus());
  };

  return (
    <div className={`admin admin-desk ${open ? 'admin-reading' : ''}`}>
      <section className="admin-list" aria-labelledby="admin-title">
        <div className="admin-tools">
          <h1 id="admin-title" className="desk-title">
            Messages
          </h1>
          <Form key={filter.search} action="/admin/messages" className="admin-search" role="search">
            {filter.onlyNew && <input type="hidden" name="show" value="new" />}
            <Search size={20} aria-hidden="true" />
            <input type="search" name="q" aria-label="Search messages" placeholder="Name, email or words" defaultValue={filter.search} maxLength={200} />
          </Form>
          <nav className="admin-tabs" aria-label="Which messages">
            <Link href={address({ ...filter, onlyNew: false, page: 1 })} aria-current={filter.onlyNew ? undefined : 'page'}>
              All <span>{all}</span>
            </Link>
            <Link href={address({ ...filter, onlyNew: true, page: 1 })} aria-current={filter.onlyNew ? 'page' : undefined}>
              New <span>{waiting}</span>
            </Link>
          </nav>
          <p role="alert" className="text-[16px] font-medium text-[var(--error)] empty:hidden">
            {failed && 'That change was not saved. Try again in a moment.'}
          </p>
        </div>

        <div className="admin-scroll" data-lenis-prevent>
          {messages.length === 0 && (
            <p className="px-6 py-10 text-[18px] leading-relaxed">
              {filter.search ? `Nothing found for "${filter.search}".` : filter.onlyNew ? 'No new messages.' : 'No messages yet. They show up here when someone uses the contact form.'}
            </p>
          )}
          <ul ref={rows}>
            {messages.map((message) => {
              const read = isRead(message);
              return (
                <li key={message.id}>
                  <button
                    type="button"
                    data-id={message.id}
                    className={`admin-row ${read ? '' : 'admin-row-new'}`}
                    aria-current={message.id === open?.id || undefined}
                    onClick={() => {
                      setOpened(message);
                      if (message.id !== open?.id) show(message.id);
                      if (!read) mark(message.id, true);
                    }}
                  >
                    <span className="admin-row-name">
                      {!read && <span className="sr-only">New: </span>}
                      {message.firstName} {message.lastName}
                    </span>
                    <When value={message.sentAt} options={{ day: 'numeric', month: 'short' }} />
                    <span className="admin-row-subject">{message.subject}</span>
                    <span className="admin-row-text">{message.message}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {(filter.page > 1 || more) && (
            <nav className="flex justify-between gap-4 p-5 text-[17px] font-semibold" aria-label="Pages">
              {filter.page > 1 ? <Link href={address({ ...filter, page: filter.page - 1 })}>Newer</Link> : <span />}
              {more && <Link href={address({ ...filter, page: filter.page + 1 })}>Older</Link>}
            </nav>
          )}
        </div>
      </section>

      {open ? (
        <OpenLetter key={open.id} message={open} onBack={close} onUnread={() => mark(open.id, false).then(close)} onDeleted={close} />
      ) : (
        <div className="admin-empty">
          <p className="text-[21px] font-medium">{messages.length > 0 && 'Pick a message to read it.'}</p>
        </div>
      )}
    </div>
  );
}
