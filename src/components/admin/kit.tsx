'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import type { Answer } from '@/lib/desk/act';

const never = () => () => {};

/** The server does not know the visitor's time zone, so the final text appears once the page runs. */
export function When({ value, options = { day: 'numeric', month: 'short', year: 'numeric' } }: { value: string; options?: Intl.DateTimeFormatOptions }) {
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => 'UTC');
  return <time dateTime={value}>{new Intl.DateTimeFormat('en-GB', { ...options, timeZone: zone }).format(new Date(value))}</time>;
}
export const DAY_AND_TIME: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
/** For days without a time, like 2026-12-24. They are the same day everywhere. */
export const dayText = (day: string) => new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Runs a change on the server and keeps what went wrong. */
export function useAct() {
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const run = (work: () => Promise<Answer>, done?: (answer: Answer) => void) =>
    start(async () => {
      setError('');
      const answer = await work().catch((): Answer => ({ error: 'The shop did not answer. Check your connection and try again.' }));
      if (answer.error) setError(answer.error);
      else done?.(answer);
    });
  return { run, pending, error, setError };
}

/** Whether an editor holds changes that are not saved. Leaving asks first. */
const unsaved = { current: false };
export function useUnsaved(dirty: boolean) {
  useEffect(() => {
    unsaved.current = dirty;
    const warn = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => {
      unsaved.current = false;
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty]);
}
/** For the onNavigate of a link. */
export const askBeforeLeaving = (e: { preventDefault: () => void }) => {
  if (unsaved.current && !window.confirm('Leave without saving your changes?')) e.preventDefault();
};

const SAID = 'desk-said';
/** Shows a short message at the lower edge. */
export const say = (message: string) => window.dispatchEvent(new CustomEvent(SAID, { detail: message }));
export function Said() {
  const [message, setMessage] = useState({ text: '', id: 0 });
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      // Opened anew each time, so it stands above a drawer that opened meanwhile
      if (box.current?.matches(':popover-open')) box.current.hidePopover();
      box.current?.showPopover?.();
      setMessage(({ id }) => ({ text: (e as CustomEvent<string>).detail, id: id + 1 }));
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(({ id }) => ({ text: '', id })), 3500);
    };
    window.addEventListener(SAID, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(SAID, show);
    };
  }, []);
  return (
    <div ref={box} role="status" popover="manual" className="desk-said">
      {message.text && <p key={message.id}>{message.text}</p>}
    </div>
  );
}

export function Head({ title, count, children }: { title: string; count?: string; children?: React.ReactNode }) {
  return (
    <header className="desk-head">
      <h1 className="desk-title">
        {title}
        {count && <span>{count}</span>}
      </h1>
      {children && <div className="desk-head-actions">{children}</div>}
    </header>
  );
}

export const Problem = ({ children }: { children: string }) => (
  <p role="alert" className="desk-problem">
    {children}
  </p>
);

/** Asks once more before something is gone for good. */
export function Remove({ label = 'Delete', question, pending, onRemove }: { label?: string; question: string; pending: boolean; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className="desk-quiet desk-danger" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <div className="desk-ask">
      <p role="alert">{question}</p>
      <button type="button" className="desk-quiet" autoFocus onClick={() => setAsking(false)}>
        Keep it
      </button>
      <button type="button" className="desk-quiet desk-danger" disabled={pending} onClick={onRemove}>
        {pending ? 'One moment...' : `Yes, ${label.toLowerCase()}`}
      </button>
    </div>
  );
}

interface DrawerProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  /** In the middle and wide, for picking files. */
  wide?: boolean;
}
/** A sheet that slides in from the right. It is there as long as it is rendered. */
export function Drawer({ title, onClose, children, wide }: DrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  // Closing it before it leaves the page gives the focus back to where it came from
  useLayoutEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className={`desk-drawer ${wide ? 'desk-drawer-wide' : ''}`}
      aria-labelledby={heading}
      data-lenis-prevent
      onCancel={(e) => {
        // A file field also sends this when no file was picked
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
    >
      <div className="desk-drawer-head">
        <h2 id={heading}>{title}</h2>
        <button type="button" className="desk-icon" aria-label="Close" onClick={onClose}>
          <X size={23} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export interface Choice {
  name: string;
  label: string;
  options: [value: string, label: string][];
}

/** Search and filters. They live in the address, so a filtered list can be bookmarked and the back button works. */
export function Tools({ placeholder, choices = [], days, children }: { placeholder: string; choices?: Choice[]; days?: boolean; children?: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [term, setTerm] = useState(params.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const set = (name: string, value: string) => {
    // The address as it is now, also when two filters change shortly after each other
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete('page');
    start(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  };
  const filtered = ['q', ...choices.map(({ name }) => name), 'from', 'to'].some((name) => params.get(name));

  return (
    <div className="desk-tools" data-busy={pending} role="search">
      <label className="desk-search">
        <Search size={20} aria-hidden="true" />
        <span className="sr-only">Search</span>
        <input
          type="search"
          value={term}
          placeholder={placeholder}
          maxLength={200}
          onChange={(e) => {
            const value = e.target.value;
            setTerm(value);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => set('q', value.trim()), 350);
          }}
        />
      </label>
      {choices.map(({ name, label, options }) => (
        <select key={name} className="desk-select" aria-label={label} value={params.get(name) ?? ''} data-on={Boolean(params.get(name))} onChange={(e) => set(name, e.target.value)}>
          <option value="">{label}</option>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      ))}
      {days &&
        (['from', 'to'] as const).map((name) => (
          <label key={name} className="desk-day" data-on={Boolean(params.get(name))}>
            {name === 'from' ? 'From' : 'To'}
            <input type="date" value={params.get(name) ?? ''} onChange={(e) => set(name, e.target.value)} />
          </label>
        ))}
      {filtered && (
        <button
          type="button"
          className="desk-text-button"
          onClick={() => {
            clearTimeout(timer.current);
            setTerm('');
            start(() => router.replace(pathname, { scroll: false }));
          }}
        >
          Clear
        </button>
      )}
      {children}
    </div>
  );
}

export function Pager({ page, total, size }: { page: number; total: number; size: number }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const pages = Math.ceil(total / size);
  if (pages < 2 && page === 1) return null;
  const to = (target: number) => {
    const next = new URLSearchParams(params.toString());
    if (target > 1) next.set('page', String(target));
    else next.delete('page');
    return next.size ? `${pathname}?${next}` : pathname;
  };
  return (
    <nav className="desk-pager" aria-label="Pages">
      {page > 1 ? (
        <Link href={to(page - 1)}>
          <ArrowLeft size={19} aria-hidden="true" /> Before
        </Link>
      ) : (
        <span />
      )}
      <p>
        Page {page} of {Math.max(pages, 1)}
      </p>
      {page < pages ? (
        <Link href={to(page + 1)}>
          Next <ArrowRight size={19} aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function Labeled({ label, hint, half, swatch, children }: { label: string; hint?: string; half?: boolean; swatch?: string; children: React.ReactNode }) {
  return (
    <label className={`desk-field ${half ? 'desk-half' : ''}`}>
      <span>
        {label}
        {swatch && <i style={{ background: swatch }} />}
      </span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Switch({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <label className="desk-switch">
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}
