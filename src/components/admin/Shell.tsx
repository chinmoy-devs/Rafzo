'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ExternalLink, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from 'lucide-react';
import { logOut } from '@/app/admin/actions';
import { paletteVars } from '@/components/home/palette';
import { LETTERS } from '@/components/motion/RafzoWordmark';
import type { Member } from '@/lib/admin';
import { EASE_OUT } from '@/lib/motion/hooks';
import { toggleTheme } from '@/lib/motion/theme';
import { Said, askBeforeLeaving } from './kit';
import { GROUPS, sectionOf } from './sections';

type Waiting = { orders: number; messages: number };

const SLIM = 'rafzo_desk_slim';
/** Whether the menu shows icons only. Remembered in this browser. */
const slimMenu = {
  listeners: new Set<() => void>(),
  subscribe: (notify: () => void) => {
    slimMenu.listeners.add(notify);
    return () => slimMenu.listeners.delete(notify);
  },
  read: () => {
    try {
      return localStorage.getItem(SLIM) === '1';
    } catch {
      return false;
    }
  },
  write: (slim: boolean) => {
    try {
      localStorage.setItem(SLIM, slim ? '1' : '0');
    } catch {
      // Private mode: the menu keeps its width
    }
    slimMenu.listeners.forEach((notify) => notify());
  },
};

const Mark = () => (
  <svg viewBox="0 0 1220 452" className="desk-mark" role="img" aria-label="Rafzo">
    {LETTERS.map((d) => (
      <path key={d.slice(0, 20)} d={d} fill="currentColor" />
    ))}
  </svg>
);

function Sections({ me, waiting, current, tab, onPick }: { me: Member; waiting: Waiting; current: string; tab?: boolean; onPick?: () => void }) {
  return GROUPS.map(({ title, sections }) => (
    <div key={title} className="desk-group">
      {title && <p className="desk-group-title">{title}</p>}
      <ul>
        {sections.map(({ href, label, icon: Icon, waiting: key, adminOnly }) => {
          if (adminOnly && me.role === 'manager') return null;
          const count = key ? waiting[key] : 0;
          return (
            <li key={href}>
              <Link href={href} className="desk-link" title={label} aria-current={href === current ? 'page' : undefined} onClick={onPick} onNavigate={askBeforeLeaving}>
                {tab && href === current && <motion.span layoutId="desk-tab" className="desk-tab" transition={{ duration: 0.5, ease: EASE_OUT }} />}
                <Icon size={21} aria-hidden="true" />
                <span className="desk-link-label">{label}</span>
                {count > 0 && (
                  <span className="desk-count">
                    {count}
                    <span className="sr-only"> waiting</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

function ThemeButton() {
  return (
    <button
      type="button"
      className="desk-icon"
      aria-label="Switch between light and dark"
      title="Light or dark"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        toggleTheme(box.left + box.width / 2, box.top + box.height / 2);
      }}
    >
      <Sun size={21} className="admin-sun" aria-hidden="true" />
      <Moon size={21} className="admin-moon" aria-hidden="true" />
    </button>
  );
}

const LogOutButton = () => (
  <form action={logOut}>
    <button type="submit" className="desk-icon" aria-label="Log out" title="Log out">
      <LogOut size={20} aria-hidden="true" />
    </button>
  </form>
);

export function Shell({ me, waiting, children }: { me: Member; waiting: Waiting; children: React.ReactNode }) {
  const router = useRouter();
  const section = sectionOf(usePathname());
  const slim = useSyncExternalStore(slimMenu.subscribe, slimMenu.read, () => false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  // New orders and messages show up by themselves
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === 'visible' && router.refresh(), 60_000);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    if (open) menu.current?.showModal();
    else menu.current?.close();
  }, [open]);

  return (
    // The sheet scrolls by itself, so the smooth scrolling of the shop must leave the mouse wheel alone here
    <div className={`palette desk ${slim ? 'desk-slim' : ''}`} style={paletteVars(section)} data-lenis-prevent>
      <div className="desk-side">
        <Link href="/admin" className="desk-home" aria-label="Rafzo, dashboard" onNavigate={askBeforeLeaving}>
          <Mark />
        </Link>
        <motion.nav layoutScroll className="desk-nav" aria-label="Admin">
          <Sections me={me} waiting={waiting} current={section.href} tab />
        </motion.nav>
        <div className="desk-foot">
          <p className="desk-me">
            <b>{me.name}</b>
            <span>{me.email}</span>
          </p>
          <div className="desk-foot-buttons">
            <button type="button" className="desk-icon" onClick={() => slimMenu.write(!slim)} aria-label={slim ? 'Wide menu' : 'Narrow menu'} title={slim ? 'Wide menu' : 'Narrow menu'}>
              {slim ? <PanelLeftOpen size={21} aria-hidden="true" /> : <PanelLeftClose size={21} aria-hidden="true" />}
            </button>
            <ThemeButton />
            <Link href="/" target="_blank" className="desk-icon" aria-label="Open the shop in a new tab" title="Open the shop">
              <ExternalLink size={20} aria-hidden="true" />
            </Link>
            <LogOutButton />
          </div>
        </div>
      </div>

      <div className="desk-top">
        <Link href="/admin" aria-label="Rafzo, dashboard">
          <Mark />
        </Link>
        <div className="flex items-center">
          <ThemeButton />
          <button type="button" className="desk-menu-button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
            <Menu size={22} aria-hidden="true" />
            Menu
            {waiting.orders + waiting.messages > 0 && <span className="desk-count">{waiting.orders + waiting.messages}</span>}
          </button>
        </div>
      </div>

      <dialog ref={menu} className="desk-menu" aria-label="Menu" onClose={() => setOpen(false)} data-lenis-prevent>
        <div className="desk-top">
          <Mark />
          <button type="button" className="desk-menu-button" onClick={() => setOpen(false)}>
            <X size={22} aria-hidden="true" />
            Close
          </button>
        </div>
        <nav aria-label="Admin">
          <Sections me={me} waiting={waiting} current={section.href} onPick={() => setOpen(false)} />
        </nav>
        <div className="desk-menu-foot">
          <p className="desk-me">
            <b>{me.name}</b>
            <span>{me.email}</span>
          </p>
          <Link href="/" target="_blank" className="desk-icon" aria-label="Open the shop in a new tab">
            <ExternalLink size={20} aria-hidden="true" />
          </Link>
          <LogOutButton />
        </div>
      </dialog>

      {/* Not a <main> element: globals.css paints those white or black */}
      <div role="main" className="desk-sheet">
        {children}
      </div>
      <Said />
    </div>
  );
}
