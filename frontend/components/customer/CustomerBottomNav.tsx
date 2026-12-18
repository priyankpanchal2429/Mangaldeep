'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Home, LayoutGrid, MessageCircle } from 'lucide-react';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { cn } from '@/lib/cn';

/**
 * Floating rounded-full bottom navigation dock matching the mobile fashion catalog layout.
 * Uses solid deep maroon capsule for active state — zero cart/checkout icons.
 */
export function CustomerBottomNav({ whatsappUrl }: { whatsappUrl: string }) {
  const pathname = usePathname();
  const { count } = useSavedProducts();

  const items = [
    { href: '/', label: 'Home', icon: Home, exact: true },
    { href: '/categories', label: 'Categories', icon: LayoutGrid },
    { href: '/saved', label: 'Saved', icon: Heart, badge: count },
  ];

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 md:hidden flex justify-center px-5 pb-[env(safe-area-inset-bottom)] pointer-events-none">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-border-soft px-3 py-2 shadow-[0_12px_32px_rgba(26,22,21,0.12),0_2px_6px_rgba(26,22,21,0.06)]"
      >
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-11 w-14 items-center justify-center rounded-full transition-colors duration-150',
                active
                  ? 'bg-maroon text-white'
                  : 'text-ink-muted hover:text-charcoal hover:bg-ivory-deep'
              )}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {item.badge && item.badge > 0 ? (
                <span
                  className={cn(
                    'absolute top-1.5 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-medium tabular-nums',
                    active ? 'bg-white text-maroon' : 'bg-maroon text-white'
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex h-11 w-14 items-center justify-center rounded-full text-maroon hover:bg-ivory-deep transition-colors duration-150"
        >
          <MessageCircle className="h-[19px] w-[19px]" strokeWidth={1.6} />
        </a>
      </nav>
    </div>
  );
}
