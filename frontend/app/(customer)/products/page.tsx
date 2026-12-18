'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useCategories } from '@/features/categories/hooks';
import { useProducts } from '@/features/products/hooks';
import { useSettings } from '@/features/settings/hooks';
import { ProductCard } from '@/components/customer/ProductCard';
import { EmptyState, ProductCardSkeleton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { PRODUCT_SORT_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/formatters';

function ProductsCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQ = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialSort = searchParams.get('sort') || 'newest';
  const featured = searchParams.get('featured') === 'true';
  const newArrival = searchParams.get('newArrival') === 'true';
  const popular = searchParams.get('popular') === 'true';

  const [searchInput, setSearchInput] = useState(initialQ);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSearchInput(searchParams.get('q') || '');
    setDebouncedQ(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQ(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const { data: settings } = useSettings();
  const { data: categories = [] } = useCategories(false);
  const { data: productData, isLoading, isError, refetch } = useProducts({
    q: debouncedQ || undefined,
    category: category || undefined,
    featured: featured || undefined,
    newArrival: newArrival || undefined,
    popular: popular || undefined,
    sort,
    page,
    limit: 12,
  });

  const showPrices = productData?.showPrices ?? settings?.showPrices ?? true;
  const items = productData?.items ?? [];
  const meta = productData?.meta;

  const sortOptions = showPrices
    ? PRODUCT_SORT_OPTIONS
    : PRODUCT_SORT_OPTIONS.filter((opt) => !opt.value.startsWith('price_'));

  const clearAllFilters = () => {
    setSearchInput('');
    setDebouncedQ('');
    setCategory('');
    setSort('newest');
    setPage(1);
    router.push('/products');
  };

  const activeCategoryName = categories.find((c) => c.slug === category)?.name;
  const heading = featured
    ? 'Featured Collections'
    : newArrival
    ? 'New Arrivals'
    : popular
    ? 'Most Loved Pieces'
    : activeCategoryName || 'Our Collection';

  const hasFilters = Boolean(debouncedQ || category || featured || newArrival || popular);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-soft pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Mangaldeep Digital Catalog
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal mt-1">
            {heading}
          </h1>
          {meta && !isLoading && (
            <p className="text-xs text-ink-muted mt-1">{meta.total} curated piece(s) found</p>
          )}
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-3" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name or SKU..."
              className="w-full h-10 rounded-full border border-border-soft bg-white pl-10 pr-4 text-sm focus:border-maroon focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>
          <div className="relative flex items-center">
            <SlidersHorizontal className="h-3.5 w-3.5 text-ink-subtle absolute left-3.5 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="h-10 w-full sm:w-44 rounded-full border border-border-soft bg-white pl-9 pr-4 text-sm text-charcoal focus:border-maroon focus:outline-none focus:ring-2 focus:ring-gold/30"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Dynamic Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => {
            setCategory('');
            setPage(1);
          }}
          className={cn(
            'rounded-full border px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
            category === ''
              ? 'bg-maroon border-maroon text-ivory'
              : 'bg-white border-border-soft text-charcoal hover:border-gold'
          )}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.slug);
              setPage(1);
            }}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
              category === cat.slug
                ? 'bg-maroon border-maroon text-ivory'
                : 'bg-white border-border-soft text-charcoal hover:border-gold'
            )}
          >
            {cat.name}
          </button>
        ))}
        {hasFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 rounded-full border border-danger/30 bg-[#F8EAEB] px-3 py-1.5 text-xs font-medium text-danger whitespace-nowrap cursor-pointer"
          >
            <X className="h-3 w-3" /> Reset
          </button>
        )}
      </div>

      {/* Grid */}
      {isError ? (
        <EmptyState
          title="Unable to load products"
          description="We could not reach the catalog server right now. Please check your connection and try again."
          action={
            <Button onClick={() => void refetch()}>Retry</Button>
          }
        />
      ) : isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No pieces matched your search"
          description="Try another product name, SKU code, or explore all available categories."
          action={
            <Button variant="outline" onClick={clearAllFilters}>
              View All Products
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} showPrices={showPrices} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => p - 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Previous
          </Button>
          <span className="text-xs font-medium text-ink-muted">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => {
              setPage((p) => p + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      }
    >
      <ProductsCatalogContent />
    </Suspense>
  );
}
