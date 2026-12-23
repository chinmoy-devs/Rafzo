'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Moon, Package, Search, ShoppingBag, Sun } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { useSite } from '@/lib/context/CatalogContext';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';
import { toggleTheme } from '@/lib/motion/theme';
import { toneAt } from '@/lib/tones';
import { Palette, paletteVars, vars } from '@/components/home/palette';
import './header.css';

interface HeaderProps {
  /** Pages that list products filter them while the visitor types. Everywhere else a search opens the shop. */
  onSearchChange?: (term: string) => void;
  activeNav?: string;
}

interface MenuItem extends Palette {
  id: string;
  label: string;
  href: string;
  image: string;
  zoom: number;
}

const MENU: MenuItem[] = [
  { id: 'home', label: 'Home', href: '/', image: '/assets/figma/imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png', zoom: 1.15, light: ['#ff7d4d', '#3b1206', '#3b1206'], dark: ['#d9562a', '#ffffff', '#ffffff'] },
  { id: 'shop', label: 'Shop', href: '/shop', image: '/assets/figma/imgImage55.png', zoom: 1.12, light: ['#9cc8ff', '#04214a', '#0258b8'], dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'] },
  { id: 'categories', label: 'Categories', href: '/shop#categories', image: '/assets/figma/imgMagnificSleekBlackHeadphones88051.png', zoom: 1.6, light: ['#ffcb3d', '#2f2400', '#6b5200'], dark: ['#d9a21b', '#221900', '#221900'] },
  { id: 'discount', label: 'Discounts', href: '/discount', image: '/assets/figma/imgImage59.png', zoom: 1.05, light: ['#bfe573', '#1b2a04', '#3f5f0c'], dark: ['#5c8019', '#f4ffdc', '#dcff96'] },
  { id: 'about', label: 'About Us', href: '/about', image: '/assets/figma/imgRealisticDigitalPhotoCameraTripod1.png', zoom: 1.1, light: ['#cfd8e3', '#10151c', '#0258b8'], dark: ['#4c5c70', '#f1f6fc', '#a9d1ff'] },
  { id: 'blog', label: 'Blog', href: '/blog', image: '/assets/figma/imgImage56.png', zoom: 1.35, light: ['#ffc2cb', '#3a0717', '#a3183f'], dark: ['#7c2740', '#ffe9ed', '#ffb3c1'] },
  { id: 'support', label: 'Support', href: '/contact', image: '/assets/film/smartwatch.webp', zoom: 1.45, light: ['#7fd9b1', '#062a1d', '#0b6a46'], dark: ['#1b7f5b', '#e4fbf1', '#7cf0c0'] },
];
const BAR = MENU.filter((item) => ['home', 'shop', 'categories', 'support'].includes(item.id));

/** The message of the shop, above everything else. Scrolls away with the page. */
function Strip() {
  const { banner } = useSite();
  if (!banner) return null;
  const { message, link, linkLabel, tone } = banner;
  const text = linkLabel && <u>{linkLabel}</u>;
  return (
    <aside className="palette site-strip" style={paletteVars(toneAt(tone))} aria-label="News">
      <p>
        {message} {link && (link.startsWith('/') ? <Link href={link}>{text || 'More'}</Link> : <a href={link}>{text || 'More'}</a>)}
      </p>
    </aside>
  );
}

export const Header: React.FC<HeaderProps> = ({ onSearchChange, activeNav }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCartItems } = useCart();
  const { hasBlog } = useSite();
  const menu = MENU.filter(({ id }) => id !== 'blog' || hasBlog);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // The pictures in the menu load when it is first opened
  const [opened, setOpened] = useState(false);
  const [term, setTerm] = useState('');
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchField = useRef<HTMLInputElement>(null);

  const current = activeNav ?? (pathname === '/' ? 'home' : pathname.slice(1));
  const [pointed, setPointed] = useState<string | null>(null);
  const shown = MENU.find((item) => item.id === (pointed ?? current)) ?? MENU[1];

  useEffect(() => {
    // Two thresholds, so the bar never flickers around one
    const onScroll = () => setScrolled((was) => window.scrollY > (was ? 15 : 45));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const onScroll = () => {
      // A phone keyboard also moves the page, so typing keeps the menu open
      if (Math.abs(window.scrollY - from) > 120 && document.activeElement !== searchField.current) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const show = (next: boolean) => {
    setOpen(next);
    if (next) setOpened(true);
    setPointed(null);
  };

  const openSearch = () => {
    show(true);
    // The panel only takes focus once it is no longer inert
    requestAnimationFrame(() => requestAnimationFrame(() => searchField.current?.focus({ preventScroll: true })));
  };

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    show(false);
    if (onSearchChange) {
      onSearchChange(term);
      smoothScrollTo('#products', -40);
    } else router.push(`/shop?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <>
      <Strip />
      <header className="site-nav" data-mode={open ? 'open' : scrolled ? 'pill' : 'top'} data-scrolled={scrolled}>
        <div className="site-nav-island">
          <div className="site-nav-bar">
            <Link href="/" className="site-nav-logo" onClick={() => show(false)}>
              <Image
                src="/assets/rafzo-logo.webp"
                alt="Rafzo"
                fill
                sizes="200px"
                className="object-contain object-left"
                priority
              />
            </Link>

            <nav className="site-nav-links" aria-label="Main">
              {BAR.map((item) => (
                <Link key={item.id} href={item.href} className="site-nav-link" aria-current={current === item.id ? 'page' : undefined}>
                  <span data-label={item.label}>{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="site-nav-actions">
              <button type="button" onClick={openSearch} className="site-nav-button site-nav-extra" aria-label="Search">
                <Search size={21} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  toggleTheme(box.left + box.width / 2, box.top + box.height / 2);
                }}
                className="site-nav-button site-nav-theme"
                aria-label="Switch between light and dark"
              >
                <Sun size={21} className="site-nav-sun" aria-hidden="true" />
                <Moon size={21} className="site-nav-moon" aria-hidden="true" />
              </button>
              <Link href="/cart" className="site-nav-button" aria-label={`Cart, ${totalCartItems} items`} onClick={() => show(false)}>
                <ShoppingBag size={21} aria-hidden="true" />
                {totalCartItems > 0 && (
                  <span key={totalCartItems} className="site-nav-count">
                    {totalCartItems}
                  </span>
                )}
              </Link>
              <button
                ref={menuButton}
                type="button"
                onClick={() => show(!open)}
                className="site-nav-menu"
                aria-expanded={open}
                aria-controls="site-menu"
              >
                <span className="site-nav-lines" aria-hidden="true" />
                {open ? 'Close' : 'Menu'}
              </button>
            </div>
          </div>

          <div id="site-menu" className="site-nav-panel" inert={!open}>
            <div className="site-nav-clip">
              <div className="site-nav-content" data-lenis-prevent>
                <div className="grid md:grid-cols-[1fr_300px] gap-4">
                  <nav aria-label="Menu" onPointerLeave={() => setPointed(null)}>
                    {menu.map((item, i) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => show(false)}
                        onPointerEnter={() => setPointed(item.id)}
                        onFocus={() => setPointed(item.id)}
                        className="site-nav-item"
                        aria-current={current === item.id ? 'page' : undefined}
                        style={vars({ '--i': i })}
                      >
                        <span>{item.label}</span>
                        <ArrowRight size={20} aria-hidden="true" />
                      </Link>
                    ))}
                  </nav>
                  <div className="palette site-nav-preview hidden md:block" style={paletteVars(shown)} aria-hidden="true">
                    {opened &&
                      menu.map((item) => (
                        <div key={item.id} data-on={item === shown}>
                          <Image src={item.image} alt="" fill sizes="300px" className="object-contain" style={{ scale: item.zoom }} />
                        </div>
                      ))}
                  </div>
                </div>

                <div className="mt-3 grid sm:grid-cols-[1fr_auto] gap-2.5">
                  <form onSubmit={search} role="search" className="site-nav-search flex items-center gap-3 h-[52px] pl-5 pr-1.5 rounded-full">
                    <Search size={20} className="shrink-0" aria-hidden="true" />
                    <input
                      ref={searchField}
                      type="search"
                      enterKeyHint="search"
                      value={term}
                      onChange={(e) => {
                        setTerm(e.target.value);
                        onSearchChange?.(e.target.value);
                      }}
                      placeholder="Search products"
                      aria-label="Search products"
                      className="w-full min-w-0 text-base"
                    />
                    <button type="submit" className="grid place-items-center shrink-0 w-10 h-10 rounded-full bg-[#0258b8] !text-white cursor-pointer" aria-label="Search">
                      <ArrowRight size={20} aria-hidden="true" />
                    </button>
                  </form>
                  <Link
                    href="/track-order"
                    onClick={() => show(false)}
                    className="site-nav-search flex items-center justify-center gap-2.5 h-[52px] px-6 rounded-full text-base font-medium"
                  >
                    <Package size={20} aria-hidden="true" />
                    Track Order
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="site-nav-shade" data-open={open} onClick={() => show(false)} aria-hidden="true" />

      {/* The bar is fixed; this keeps its place, so the page never jumps */}
      <div className="w-full h-[72px] shrink-0" aria-hidden="true" />
    </>
  );
};
