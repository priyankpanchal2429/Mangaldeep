'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Search, Phone, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

const MOBILE_NAV = [
  { href: '/', label: 'Home', icon: Home, exact: true },
  { href: '/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/products', label: 'Search', icon: Search },
  { href: '/contact', label: 'Contact', icon: Phone },
];

export function CustomerBottomNav({ whatsappUrl }: { whatsappUrl: string }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-border-soft bg-ivory/95 backdrop-blur-md grid grid-cols-5 h-16 px-1 pb-[env(safe-area-inset-bottom)]"
    >
      {MOBILE_NAV.map((item) => {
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
  );
}
