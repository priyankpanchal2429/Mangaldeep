'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MessageCircle, Moon, MoreVertical, Phone, Search, Sun } from 'lucide-react';
import { PwaInstallButton } from './PwaInstallButton';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { useTheme } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/cn';

const DESKTOP_NAV = [
  { href: '/', label: 'Home', exact: true },
  { href: '/products', label: 'Collection' },
  { href: '/categories', label: 'Categories' },
  { href: '/saved', label: 'Saved' },
  { href: '/contact', label: 'Contact' },
];

export function CustomerHeader({
  companyName,
  logoUrl,
  whatsappUrl,
}: {
  companyName: string;
  logoUrl?: string;
  whatsappUrl: string;
}) {
  const pathname = usePathname();
  const { count } = useSavedProducts();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2">
          {logoUrl && (
            <img
              src={logoUrl}
              alt={companyName}
              className="h-8 w-8 rounded-full border border-border-soft object-cover"
            />
          )}
          <div className="min-w-0 leading-none">
            <span className="block truncate font-sans text-[22px] font-extrabold leading-none tracking-[-0.045em] text-maroon lowercase sm:text-2xl">
              {companyName}
            </span>
            <span className="mt-0.5 block truncate text-right text-[10px] font-medium text-ink-muted">
              by Ankit Patel
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {DESKTOP_NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-sm transition-colors duration-150',
                  active ? 'font-semibold text-maroon' : 'font-medium text-ink-muted hover:text-charcoal'
                )}
              >
                {item.label}
                {item.href === '/saved' && count > 0 && (
                  <span className="ml-1.5 text-[11px] text-ink-subtle tabular-nums">({count})</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/products"
            aria-label="Search collection"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal transition-colors duration-150 hover:bg-ivory-deep sm:inline-flex"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </Link>

          <Link
            href="/saved"
            aria-label="Saved pieces"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal transition-colors duration-150 hover:bg-ivory-deep"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.8} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-bold text-white tabular-nums">
                {count}
              </span>
            )}
          </Link>

          <div className="hidden md:flex md:items-center md:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal transition-colors duration-150 hover:bg-ivory-deep cursor-pointer"
            >
              {isDark ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
            <PwaInstallButton />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Inquire on WhatsApp"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-maroon px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-maroon-dark"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Mobile compact 3-dot overflow menu */}
          <div className="relative flex items-center gap-1.5 md:hidden" ref={menuRef}>
            <PwaInstallButton />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="More options"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal transition-colors hover:bg-ivory-deep cursor-pointer"
            >
              <MoreVertical className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-2xl border border-border-soft bg-surface py-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-charcoal hover:bg-ivory-deep cursor-pointer"
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-maroon" strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-maroon" strokeWidth={1.8} aria-hidden="true" />
                  )}
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
                <div className="my-1 border-t border-border-soft" />
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-charcoal hover:bg-ivory-deep"
                >
                  <Phone className="h-4 w-4 text-maroon" strokeWidth={1.8} />
                  Contact Store
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-maroon hover:bg-ivory-deep"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
                  Chat on WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
