'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Category, HomepageSection } from '@/types';
import { Skeleton } from '@/components/ui';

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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
      <div className="flex items-end justify-between gap-4 mb-7">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">{section.title}</h2>
          {section.subtitle && <p className="text-sm text-ink-muted mt-1">{section.subtitle}</p>}
        </div>
        <Link
          href="/categories"
          className="text-xs font-semibold text-maroon hover:text-maroon-dark inline-flex items-center gap-1 shrink-0"
        >
          All Categories <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="group relative overflow-hidden rounded-2xl border border-border-soft bg-champagne aspect-[4/3] flex flex-col justify-end p-4 transition-all hover:border-gold hover:shadow-elevated"
            >
              {cat.image?.url ? (
                <img
                  src={cat.image.url}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-maroon to-maroon-dark" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
              <div className="relative z-10 text-ivory">
                <h3 className="font-display text-2xl font-semibold leading-tight">{cat.name}</h3>
                <p className="text-[11px] text-gold-light mt-0.5">
                  {cat.productCount} {cat.productCount === 1 ? 'piece' : 'pieces'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
