'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, MessageCircle, X } from 'lucide-react';
import { PwaInstallButton } from './PwaInstallButton';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const DESKTOP_NAV = [
  { href: '/', label: 'Home', exact: true },
  { href: '/products', label: 'Collection' },
  { href: '/categories', label: 'Categories' },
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
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
          {logoUrl && (
            <img
              src={logoUrl}
              alt={companyName}
              className="h-9 w-9 rounded-full object-cover border border-gold/40"
            />
          )}
          <div className="min-w-0">
            <span className="block font-display text-2xl sm:text-3xl font-semibold leading-none tracking-wide text-maroon truncate">
              {companyName}
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.22em] text-gold-dark mt-0.5">
              Traditional Couture
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {DESKTOP_NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-sm font-medium transition-colors',
                  active ? 'text-maroon border-b-2 border-gold pb-0.5' : 'text-charcoal/80 hover:text-maroon'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-soft bg-white text-charcoal hover:border-gold cursor-pointer"
            aria-label="Toggle search"
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>
          <PwaInstallButton />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#1D7A48] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#166239] transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border-soft bg-white px-4 py-3 sm:px-6">
          <form onSubmit={handleSearch} className="mx-auto max-w-2xl flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-3" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sarees, lehengas, or SKU code..."
                className="w-full h-10 rounded-full border border-border-soft bg-ivory pl-10 pr-4 text-sm text-charcoal focus:border-maroon focus:outline-none focus:ring-2 focus:ring-gold/30"
              />
            </div>
            <Button type="submit" size="md" className="rounded-full">
              Search
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
