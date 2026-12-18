'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Home, LayoutGrid, MessageCircle } from 'lucide-react';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { cn } from '@/lib/cn';

/**
 * Compact centered floating pill bottom dock matching the boutique mobile layout:
 * Solid crimson rounded-full active icon, 44x44px hit targets, soft rose shadow.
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
    <div className="pointer-events-none fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)] md:hidden">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto flex w-full max-w-[298px] items-center gap-1 rounded-full border border-border-soft bg-surface/95 p-1.5 shadow-dock backdrop-blur-md"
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
                'relative flex h-11 flex-1 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 ease-out active:scale-90',
                active ? 'bg-maroon text-white scale-[1.03]' : 'text-charcoal hover:bg-ivory-deep'
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={1.9} />
              {item.badge && item.badge > 0 ? (
                <span
                  className={cn(
                    'absolute top-1.5 right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold tabular-nums',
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
          className="flex h-11 flex-1 items-center justify-center rounded-full text-charcoal transition-[background-color,color,transform] duration-200 ease-out hover:bg-ivory-deep active:scale-90"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.9} />
        </a>
      </nav>
    </div>
  );
}
