'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/context/CartContext';
import { Menu, X, Search, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  onSearchChange?: (term: string) => void;
  activeNav?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onSearchChange,
  activeNav,
}) => {
  const pathname = usePathname();
  const { totalCartItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Sync state with HTML class on mount
  useEffect(() => {
    try {
      const isLight = document.documentElement.classList.contains('light');
      setTheme(isLight ? 'light' : 'dark');
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    const nextTheme = isCurrentlyDark ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      localStorage.setItem('rafzo_theme', nextTheme);
      if (nextTheme === 'light') {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      }
    } catch {
      // ignore
    }
  };

  const currentPath = activeNav || (pathname === '/' ? 'home' : pathname.replace('/', ''));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchChange) onSearchChange(searchTerm);
  };

  const navLinks = [
    { label: 'Home', href: '/', id: 'home' },
    { label: 'Shop', href: '/shop', id: 'shop' },
    { label: 'Categories', href: '/shop#categories', id: 'categories' },
    { label: 'Support', href: '/contact', id: 'support' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white dark:bg-[#020d18] border-b border-slate-200 dark:border-[#449df6]/30 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-[84px] h-[72px] flex items-center justify-between gap-4">
        {/* Brand Logo - 3D Blue Metallic Text from Figma */}
        <Link href="/" className="flex items-center shrink-0">
          <div className="relative w-[160px] sm:w-[215px] h-[52px] sm:h-[64px]">
            <Image
              src="/assets/figma/imgMagnific3DBlueMetallicTextThatSaysRafzoOnAWhiteB302661.png"
              alt="Rafzo"
              fill
              className="object-contain"
              priority
            />
          </div>
        </Link>

        {/* Center Nav Links matching Figma navbar */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-[14px] lg:text-[15px] uppercase tracking-wider font-medium">
          {navLinks.map((item) => {
            const isActive =
              currentPath === item.id ||
              (item.id !== 'home' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`transition-colors py-1 relative ${
                  isActive
                    ? 'text-[#0582ff] font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:text-[#0582ff]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#0582ff] rounded-full shadow-[0_0_8px_#0582ff]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Icons (Theme Toggle, Search, Cart, User) */}
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Light / Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full border border-slate-300 dark:border-slate-700/80 hover:border-[#0582ff] bg-slate-100 dark:bg-white/5 hover:bg-[#0582ff]/10 text-slate-800 dark:text-slate-200 hover:text-amber-500 transition-all cursor-pointer flex items-center justify-center shadow-sm"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400 animate-spin-slow" />
            ) : (
              <Moon className="w-5 h-5 text-[#0582ff]" />
            )}
          </button>

          {/* 1. Search Trigger (Figma imgFrame2.svg) */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="relative p-1 text-slate-800 dark:text-white hover:text-[#0582ff] transition-colors cursor-pointer"
            aria-label="Search"
          >
            <div className="w-[24px] h-[24px] relative flex items-center justify-center invert dark:invert-0 transition-all">
              <Image
                src="/assets/figma/imgFrame2.svg"
                alt="Search"
                width={24}
                height={24}
              />
            </div>
          </button>

          {/* 2. Shopping Bag / Cart (Figma imgFrame1.svg) */}
          <Link
            href="/cart"
            className="relative p-1 text-slate-800 dark:text-white hover:text-[#0582ff] transition-colors cursor-pointer"
            aria-label="Shopping Cart"
          >
            <div className="w-[24px] h-[24px] relative flex items-center justify-center invert dark:invert-0 transition-all">
              <Image
                src="/assets/figma/imgFrame1.svg"
                alt="Cart"
                width={24}
                height={24}
              />
              {totalCartItems > 0 && (
                <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#0582ff] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_6px_#0582ff]">
                  {totalCartItems}
                </span>
              )}
            </div>
          </Link>

          {/* 3. User / Account (Figma imgFrame3.svg) */}
          <Link
            href="/track-order"
            className="relative p-1 text-slate-800 dark:text-white hover:text-[#0582ff] transition-colors"
            title="Account & Order Tracking"
            aria-label="Account"
          >
            <div className="w-[24px] h-[24px] relative flex items-center justify-center invert dark:invert-0 transition-all">
              <Image
                src="/assets/figma/imgFrame3.svg"
                alt="Account"
                width={24}
                height={24}
              />
            </div>
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 text-slate-800 dark:text-white hover:text-[#0582ff]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Input Bar */}
      {searchOpen && (
        <div className="bg-slate-50 dark:bg-[#041221] border-b border-slate-200 dark:border-[#449df6]/40 px-6 py-3 transition-colors">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-3">
            <Search className="w-5 h-5 text-[#0582ff]" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (onSearchChange) onSearchChange(e.target.value);
              }}
              placeholder="Search smartphones, headphones, laptops, speakers..."
              className="w-full bg-transparent border-none text-slate-900 dark:text-white text-sm focus:outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#0582ff] hover:bg-[#046fd8] text-white text-xs font-semibold rounded-full transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-[#020d18] border-b border-slate-200 dark:border-[#449df6]/30 px-6 py-4 space-y-3 transition-colors">
          {navLinks.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-slate-800 dark:text-white font-medium py-1 text-sm hover:text-[#0582ff] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <button onClick={toggleTheme} className="text-[#0582ff] font-semibold cursor-pointer">
              Toggle {theme === 'dark' ? 'Light' : 'Dark'} Mode
            </button>
            <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#0582ff]">
              Cart ({totalCartItems})
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
