'use client';

import React from 'react';
import Link from 'next/link';
import { Category, HomepageSection } from '@/types';
import { Skeleton } from '@/components/ui';
import { optimizeImageUrl } from '@/lib/formatters';

/**
 * Circular Category strip:
 * Warm-rose circles with tight sans label underneath and "See all" link on right.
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
      <div className="flex items-center justify-between gap-4 mb-3.5">
        <h2 className="font-sans text-lg sm:text-xl font-bold text-charcoal tracking-[-0.02em]">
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
        <div className="flex gap-3.5 overflow-hidden">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2 shrink-0">
              <Skeleton className="h-[62px] w-[62px] sm:h-20 sm:w-20 rounded-full" />
              <Skeleton className="h-3 w-12 rounded-md" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-3.5 sm:gap-6 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col items-center gap-1.5 shrink-0 w-[64px] sm:w-[84px] text-center"
            >
              <div className="relative h-[64px] w-[64px] sm:h-20 sm:w-20 rounded-full overflow-hidden bg-champagne/50 border border-border-soft shadow-2xs transition-colors duration-150 group-hover:border-maroon/40">
                {cat.image?.url ? (
                  <img
                    src={optimizeImageUrl(cat.image.url, 200)}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-champagne font-sans text-lg font-bold text-maroon">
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
