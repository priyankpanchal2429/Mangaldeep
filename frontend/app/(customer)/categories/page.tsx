'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FolderTree } from 'lucide-react';
import { useCategories } from '@/features/categories/hooks';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories(false);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="border-b border-border-soft pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Explore Mangaldeep
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal mt-1">
          Categories
        </h1>
        <p className="text-sm text-ink-muted mt-1 max-w-xl">
          Browse our dynamically curated traditional Indian collections crafted for weddings, festivities, and timeless elegance.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="h-5 w-5" />}
          title="No categories available yet"
          description="Categories added by Mangaldeep will appear here automatically."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="group relative overflow-hidden rounded-2xl border border-border-soft bg-champagne aspect-[4/3] flex flex-col justify-end p-6 transition-all hover:border-gold hover:shadow-elevated"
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
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-transparent" />
              <div className="relative z-10 text-ivory space-y-1">
                <h2 className="font-display text-3xl font-semibold leading-tight">{cat.name}</h2>
                {cat.description && (
                  <p className="text-xs text-ivory/80 line-clamp-2">{cat.description}</p>
                )}
                <div className="pt-1 flex items-center justify-between text-xs text-gold-light font-medium">
                  <span>
                    {cat.productCount} {cat.productCount === 1 ? 'piece' : 'pieces'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Browse <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
