'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCategories } from '@/features/categories/hooks';
import { useProducts } from '@/features/products/hooks';
import { useSettings } from '@/features/settings/hooks';
import { ProductCard } from '@/components/customer/ProductCard';
import { Button, EmptyState, Modal, ProductCardSkeleton } from '@/components/ui';
import { AVAILABILITY_META, PRODUCT_SORT_OPTIONS } from '@/lib/constants';
import { AvailabilityStatus } from '@/types';
import { cn } from '@/lib/cn';

const AVAILABILITY_OPTIONS: Array<{ value: '' | AvailabilityStatus; label: string }> = [
  { value: '', label: 'Any availability' },
  { value: 'in_stock', label: AVAILABILITY_META.in_stock.label },
  { value: 'low_stock', label: AVAILABILITY_META.low_stock.label },
  { value: 'made_to_order', label: AVAILABILITY_META.made_to_order.label },
];

function CatalogBrowserInner() {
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
  const [availability, setAvailability] = useState<'' | AvailabilityStatus>('');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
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
    availability: availability || undefined,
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
    setAvailability('');
    setSort('newest');
    setPage(1);
    setFilterSheetOpen(false);
    router.push('/products');
  };

  const activeCategoryName = categories.find((c) => c.slug === category)?.name;
  const heading = featured
    ? 'Featured'
    : newArrival
    ? 'New arrivals'
    : popular
    ? 'Popular pieces'
    : activeCategoryName || 'Collection';

  const hasFilters = Boolean(debouncedQ || category || availability || featured || newArrival || popular);
  const activeSheetCount = (availability ? 1 : 0) + (sort !== 'newest' ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 pb-10 sm:py-10 space-y-4 sm:space-y-6">
      {/* Minimal Header Bar (Reference Screen 2) */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="md:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white border border-border-soft text-charcoal hover:bg-ivory-deep cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        </button>

        <div className="text-center md:text-left flex-1 min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal tracking-tight truncate">
            {heading}
          </h1>
          {meta && !isLoading && (
            <p className="text-xs text-ink-muted tabular-nums">
              {meta.total} {meta.total === 1 ? 'piece' : 'pieces'}
            </p>
          )}
        </div>

        <div className="w-10 md:hidden shrink-0" aria-hidden="true" />
      </div>

      {/* Pill Search + Solid Maroon Filter Button */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-ink-subtle absolute left-4 top-3.5" strokeWidth={1.6} />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or SKU"
            className="w-full h-11 rounded-full border border-border-soft bg-white pl-11 pr-4 text-sm text-charcoal placeholder:text-ink-subtle focus:border-maroon focus:outline-none focus:ring-2 focus:ring-maroon/15"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterSheetOpen(true)}
          aria-label="Filter and sort products"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-maroon text-white hover:bg-maroon-dark transition-colors duration-150 cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.7} />
          {activeSheetCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-semibold text-white tabular-nums">
              {activeSheetCount}
            </span>
          )}
        </button>
      </div>

      {/* Scrollable Pill Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => {
            setCategory('');
            setPage(1);
          }}
          className={cn(
            'rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
            category === ''
              ? 'bg-maroon text-white'
              : 'bg-ivory-deep text-charcoal hover:bg-champagne'
          )}
        >
          All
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
              'rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
              category === cat.slug
                ? 'bg-maroon text-white'
                : 'bg-ivory-deep text-charcoal hover:bg-champagne'
            )}
          >
            {cat.name}
          </button>
        ))}
        {hasFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 rounded-full bg-white border border-border-strong px-3 py-2 text-xs font-medium text-charcoal whitespace-nowrap hover:bg-ivory-deep cursor-pointer"
          >
            <X className="h-3 w-3" strokeWidth={1.8} />
            Reset
          </button>
        )}
      </div>

      {/* 2-Column Mobile / 3-4 Column Desktop Grid */}
      {isError ? (
        <EmptyState
          title="Unable to load products"
          description="We could not reach the catalog server right now. Please check your connection and try again."
          action={<Button onClick={() => void refetch()}>Retry</Button>}
        />
      ) : isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" strokeWidth={1.5} />}
          title="No matching pieces"
          description="Try another name, SKU code, or clear your active filters."
          action={
            <Button variant="outline" onClick={clearAllFilters}>
              View all products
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
          <span className="text-xs font-medium text-ink-muted tabular-nums">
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

      {/* Filter & Sort Bottom Sheet Modal */}
      <Modal
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filter & sort"
        maxWidth="md"
      >
        <div className="space-y-6">
          <div className="space-y-2.5">
            <h3 className="text-xs font-medium text-ink-muted">Sort by</h3>
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSort(opt.value);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer',
                    sort === opt.value
                      ? 'bg-maroon text-white'
                      : 'bg-ivory-deep text-charcoal hover:bg-champagne'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-medium text-ink-muted">Availability</h3>
            <div className="flex flex-wrap gap-2">
              {AVAILABILITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value || 'any'}
                  type="button"
                  onClick={() => {
                    setAvailability(opt.value);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer',
                    availability === opt.value
                      ? 'bg-maroon text-white'
                      : 'bg-ivory-deep text-charcoal hover:bg-champagne'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-border-soft">
            <Button variant="ghost" className="flex-1" onClick={clearAllFilters}>
              Reset all
            </Button>
            <Button className="flex-1" onClick={() => setFilterSheetOpen(false)}>
              Show results
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function CatalogBrowser() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      }
    >
      <CatalogBrowserInner />
    </Suspense>
  );
}
