'use client';

import React from 'react';
import Link from 'next/link';
import { HomepageSection, Product } from '@/types';
import { ProductCard } from '@/components/customer/ProductCard';
import { ProductCardSkeleton } from '@/components/ui';

interface ProductRailSectionProps {
  section: HomepageSection;
  products: Product[];
  loading: boolean;
  showPrices: boolean;
  viewAllHref: string;
}

export function ProductRailSection({
  section,
  products,
  loading,
  showPrices,
  viewAllHref,
}: ProductRailSectionProps) {
  if (!loading && products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-4 sm:py-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-charcoal tracking-tight">
          {section.title}
        </h2>
        <Link
          href={viewAllHref}
          className="text-xs font-medium text-ink-muted hover:text-maroon transition-colors shrink-0"
        >
          See all
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {loading
          ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
          : products.map((p) => <ProductCard key={p.id} product={p} showPrices={showPrices} />)}
      </div>
    </section>
  );
}
