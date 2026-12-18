'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MessageCircle, Search } from 'lucide-react';
import { PwaInstallButton } from './PwaInstallButton';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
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

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border-soft">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 min-w-0 shrink-0">
          {logoUrl && (
            <img
              src={logoUrl}
              alt={companyName}
              className="h-8 w-8 rounded-full object-cover border border-border-soft"
            />
          )}
          <div className="min-w-0 leading-none">
            <span className="block font-sans text-[22px] sm:text-2xl font-extrabold leading-none tracking-[-0.045em] text-maroon truncate lowercase">
              {companyName}
            </span>
            <span className="block text-[10px] font-medium text-ink-muted mt-0.5 text-right truncate">
              by Ankit Patel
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
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-soft bg-white text-charcoal transition-colors duration-150 hover:bg-ivory-deep"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </Link>

          <Link
            href="/saved"
            aria-label="Saved pieces"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-soft bg-white text-charcoal transition-colors duration-150 hover:bg-ivory-deep"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-semibold text-white tabular-nums">
                {count}
              </span>
            )}
          </Link>

          <PwaInstallButton />

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Inquire on WhatsApp"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-maroon px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-maroon-dark"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}
