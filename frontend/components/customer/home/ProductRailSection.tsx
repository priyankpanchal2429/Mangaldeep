'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HomepageSection, Product } from '@/types';
import { ProductCard } from '@/components/customer/ProductCard';
import { ProductCardSkeleton } from '@/components/ui';

interface ProductRailSectionProps {
  section: HomepageSection;
  products: Product[];
  loading: boolean;
  showPrices: boolean;
  viewAllHref: string;
  surfaceClass?: string;
}

/**
 * Reusable editorial product grid section used for Featured, New Arrivals, and Popular collections.
 */
export function ProductRailSection({
  section,
  products,
  loading,
  showPrices,
  viewAllHref,
  surfaceClass = '',
}: ProductRailSectionProps) {
  if (!loading && products.length === 0) return null;

  return (
    <section className={surfaceClass}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">{section.title}</h2>
            {section.subtitle && <p className="text-sm text-ink-muted mt-1">{section.subtitle}</p>}
          </div>
          <Link href={viewAllHref} className="text-xs font-semibold text-maroon inline-flex items-center gap-1 shrink-0">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {loading
            ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
            : products.map((p) => <ProductCard key={p.id} product={p} showPrices={showPrices} />)}
        </div>
      </div>
    </section>
  );
}
