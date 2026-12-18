'use client';

import React from 'react';
import Link from 'next/link';
import { Category, HomepageSection } from '@/types';
import { Skeleton } from '@/components/ui';

/**
 * Circular thumbnail category strip matching the mobile fashion catalog reference.
 */
export function CategoriesSection({
  section,
  categories,
  loading,
}: {
  section: HomepageSection;
  categories: Category[];
  loading: boolean;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-4 sm:py-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-charcoal tracking-tight">
          {section.title}
        </h2>
        <Link
          href="/categories"
          className="text-xs font-medium text-ink-muted hover:text-maroon transition-colors shrink-0"
        >
          See all
        </Link>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2 shrink-0">
              <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 rounded-full" />
              <Skeleton className="h-3 w-12 rounded-md" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col items-center gap-2 shrink-0 w-[68px] sm:w-[88px] text-center"
            >
              <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-full overflow-hidden bg-ivory-deep border border-border-soft transition-colors duration-150 group-hover:border-maroon/40">
                {cat.image?.url ? (
                  <img
                    src={cat.image.url}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-champagne font-display text-2xl font-semibold text-maroon">
                    {cat.name.slice(0, 1)}
                  </div>
                )}
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-charcoal leading-tight line-clamp-1 group-hover:text-maroon transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
