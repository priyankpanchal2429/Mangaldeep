'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FolderTree } from 'lucide-react';
import { useCategories } from '@/features/categories/hooks';
import { EmptyState, Skeleton } from '@/components/ui';
import { optimizeImageUrl } from '@/lib/formatters';

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories(false);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-5 pb-12 sm:py-12 space-y-6">
      <div className="border-b border-border-soft pb-5">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-charcoal tracking-tight">
          Categories
        </h1>
        <p className="text-sm text-ink-muted mt-1 max-w-xl">
          Explore curated Indian traditional collections crafted for weddings, festivities, and timeless occasions.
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
              className="group relative overflow-hidden rounded-3xl border border-border-soft bg-ivory-deep aspect-[4/3] flex flex-col justify-end p-6 transition-colors duration-150 hover:border-maroon/40"
            >
              {cat.image?.url ? (
                <img
                  src={optimizeImageUrl(cat.image.url, 720)}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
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
