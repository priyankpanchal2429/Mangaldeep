'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, LayoutGrid, Search, Phone, MessageCircle, X } from 'lucide-react';
import { useSettings } from '@/features/settings/hooks';
import { PwaInstallButton } from './PwaInstallButton';
import {
  buildGeneralWhatsappUrl,
  cn,
} from '@/lib/formatters';
import { DEFAULT_BRAND_NAME, DEFAULT_PHONE, DEFAULT_WHATSAPP } from '@/lib/constants';
import { Button } from '@/components/ui/Button';

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: settings, isLoading } = useSettings();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const phone = settings?.phone || DEFAULT_PHONE;
  const whatsappNumber = settings?.whatsappNumber || DEFAULT_WHATSAPP;
  const whatsappUrl = buildGeneralWhatsappUrl(whatsappNumber, companyName);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  if (!isLoading && settings && settings.catalogEnabled === false) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl border border-border-soft bg-white p-8 shadow-elevated space-y-5">
          {settings.logo?.url && (
            <img
              src={settings.logo.url}
              alt={companyName}
              className="h-14 w-auto mx-auto object-contain"
            />
          )}
          <h1 className="font-display text-4xl font-semibold text-maroon">{companyName}</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Our digital catalog is currently being refreshed with new seasonal arrivals. Please reach out directly on WhatsApp for product inquiries and availability.
          </p>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block">
            <Button variant="whatsapp" size="lg" className="w-full">
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </Button>
          </a>
          {phone && (
            <a href={`tel:${phone}`} className="block text-sm font-medium text-maroon hover:underline">
              Call {phone}
            </a>
          )}
        </div>
      </div>
    );
  }

  const desktopNav = [
    { href: '/', label: 'Home', exact: true },
    { href: '/products', label: 'Collection' },
    { href: '/categories', label: 'Categories' },
    { href: '/contact', label: 'Contact' },
  ];

  const mobileNav = [
    { href: '/', label: 'Home', icon: Home, exact: true },
    { href: '/categories', label: 'Categories', icon: LayoutGrid },
    { href: '/products', label: 'Search', icon: Search },
    { href: '/contact', label: 'Contact', icon: Phone },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border-soft bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
            {settings?.logo?.url && (
              <img
                src={settings.logo.url}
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

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            {desktopNav.map((item) => {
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

          {/* Header Actions */}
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

        {/* Expandable Search Bar */}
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

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border-soft bg-maroon-dark text-ivory pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <h3 className="font-display text-3xl font-semibold tracking-wide text-ivory">
              {companyName}
            </h3>
            <p className="text-sm text-ivory/75 leading-relaxed max-w-sm">
              {settings?.description ||
                'Curated Indian traditional wear — sarees, chaniya choli, blouses, dupattas, lehengas, and ethnic accessories.'}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li><Link href="/products" className="hover:text-gold-light">Full Collection</Link></li>
              <li><Link href="/categories" className="hover:text-gold-light">Categories</Link></li>
              <li><Link href="/products?featured=true" className="hover:text-gold-light">Featured Pieces</Link></li>
              <li><Link href="/products?newArrival=true" className="hover:text-gold-light">New Arrivals</Link></li>
              <li><Link href="/contact" className="hover:text-gold-light">Contact & Store Info</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Get in Touch
            </h4>
            <div className="space-y-2 text-sm text-ivory/80">
              {phone && (
                <p>
                  <a href={`tel:${phone}`} className="hover:text-gold-light">
                    {phone}
                  </a>
                </p>
              )}
              {settings?.email && (
                <p>
                  <a href={`mailto:${settings.email}`} className="hover:text-gold-light">
                    {settings.email}
                  </a>
                </p>
              )}
              {settings?.address && <p className="text-ivory/70 leading-relaxed">{settings.address}</p>}
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D7A48] px-4 py-2 text-xs font-medium text-white hover:bg-[#166239]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Inquiry
                </a>
                {settings?.socialLinks?.instagram && (
                  <a
                    href={settings.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full border border-ivory/25 px-3.5 py-2 text-xs hover:border-gold-light hover:text-gold-light"
                  >
                    Instagram
                  </a>
                )}
                {settings?.socialLinks?.facebook && (
                  <a
                    href={settings.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full border border-ivory/25 px-3.5 py-2 text-xs hover:border-gold-light hover:text-gold-light"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-ivory/55">
          © {new Date().getFullYear()} {companyName}. Digital catalog for inquiry only.
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-border-soft bg-ivory/95 backdrop-blur-md grid grid-cols-5 h-16 px-1 pb-[env(safe-area-inset-bottom)]"
      >
        {mobileNav.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
                active ? 'text-maroon' : 'text-ink-muted'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#1D7A48]"
        >
          <MessageCircle className="h-5 w-5" />
          <span>WhatsApp</span>
        </a>
      </nav>
    </div>
  );
}
