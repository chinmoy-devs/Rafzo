'use client';

import React, { useRef, useState, useSyncExternalStore, useTransition } from 'react';
import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogOut, Moon, RotateCw, Search, Sun } from 'lucide-react';
import { logOut, setRead } from '@/app/admin/actions';
import { toggleTheme } from '@/lib/motion/theme';
import type { StoredMessage } from '@/lib/messages';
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
  return params.size ? `/admin?${params}` : '/admin';
}

export function Inbox({ messages, more, all, unread, filter }: InboxProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [refreshing, startRefresh] = useTransition();
  // Read and unread as changed here, on top of what the server sent
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);
  const rows = useRef<HTMLUListElement>(null);

  const isRead = (message: StoredMessage) => changed[message.id] ?? message.read;
  const waiting = messages.reduce((sum, m) => sum + Number(m.read) - Number(isRead(m)), unread);
  const open = messages.find((message) => message.id === params.get('open'));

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
    window.history.pushState(null, '', next.size ? `/admin?${next}` : '/admin');
  };

  const close = () => {
    const id = open?.id;
    show();
    // Back to the row it came from, for the keyboard
    requestAnimationFrame(() => rows.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus());
  };

  return (
    <div className={`admin-desk ${open ? 'admin-reading' : ''}`}>
      <header className="admin-bar">
        <Link href="/" className="admin-logo">
          <Image src="/assets/rafzo-logo.webp" alt="Rafzo, back to the shop" fill sizes="140px" priority className="object-contain" />
        </Link>
        <div className="flex items-center gap-1">
          <button type="button" className="admin-icon" aria-label="Check for new messages" onClick={() => startRefresh(() => router.refresh())}>
            <RotateCw size={21} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon"
            aria-label="Switch between light and dark"
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              toggleTheme(box.left + box.width / 2, box.top + box.height / 2);
            }}
          >
            <Sun size={21} className="admin-sun" aria-hidden="true" />
            <Moon size={21} className="admin-moon" aria-hidden="true" />
          </button>
          <form action={logOut}>
            <button type="submit" className="admin-out">
              <LogOut size={19} aria-hidden="true" />
              Log out
            </button>
          </form>
        </div>
      </header>

      <section className="admin-list" aria-labelledby="admin-title">
        <div className="admin-tools">
          <h1 id="admin-title" className="mail-title text-[42px]">
            Messages
          </h1>
          <Form key={filter.search} action="/admin" className="admin-search" role="search">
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
                    aria-current={message === open || undefined}
                    onClick={() => {
                      if (message !== open) show(message.id);
                      if (!read) mark(message.id, true);
                    }}
                  >
                    <span className="admin-row-name">
                      {!read && <span className="sr-only">New: </span>}
                      {message.firstName} {message.lastName}
                    </span>
                    <SentAt value={message.sentAt} options={{ day: 'numeric', month: 'short' }} />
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

const never = () => () => {};

/** The server does not know the visitor's time zone, so the final text appears once the page runs. */
export function SentAt({ value, options }: { value: string; options: Intl.DateTimeFormatOptions }) {
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => 'UTC');
  return <time dateTime={value}>{new Intl.DateTimeFormat('en-GB', { ...options, timeZone: zone }).format(new Date(value))}</time>;
}
