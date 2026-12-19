'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCategories } from '@/features/categories/hooks';
import { useProducts } from '@/features/products/hooks';
import { useSettings } from '@/features/settings/hooks';
import { ProductCard } from '@/components/customer/ProductCard';
import { FilterSortSheet } from '@/components/customer/FilterSortSheet';
import { Button, EmptyState, ProductCardSkeleton } from '@/components/ui';
import { PRODUCT_SORT_OPTIONS } from '@/lib/constants';
import { resolveColorSwatch } from '@/lib/colorSwatches';
import { isBlouseCategory } from '@/lib/formatters';
import { AvailabilityStatus } from '@/types';
import { cn } from '@/lib/cn';

function CatalogBrowserInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL searchParams are the single source of truth so Back navigation and
  // reloads always match the exact category, color, search, sort, and page.
  const urlQ = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const color = searchParams.get('color') || '';
  const size = searchParams.get('size') || '';
  const sort = searchParams.get('sort') || 'newest';
  const availability = (searchParams.get('availability') as '' | AvailabilityStatus) || '';
  const rawPage = Number(searchParams.get('page') || '1');
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const featured = searchParams.get('featured') === 'true';
  const newArrival = searchParams.get('newArrival') === 'true';
  const popular = searchParams.get('popular') === 'true';

  const [searchInput, setSearchInput] = useState(urlQ);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const updateUrlParams = useCallback(
    (overrides: {
      q?: string;
      category?: string;
      color?: string;
      size?: string;
      availability?: '' | AvailabilityStatus;
      sort?: string;
      page?: number;
      clearCollectionFlags?: boolean;
    }) => {
      const next = new URLSearchParams(searchParams.toString());
      if (overrides.clearCollectionFlags) {
        next.delete('featured');
        next.delete('newArrival');
        next.delete('popular');
      }
      const apply = (key: string, val: string | undefined, defaultVal = '') => {
        if (val === undefined) return;
        if (!val || val === defaultVal) next.delete(key);
        else next.set(key, val);
      };
      apply('q', overrides.q);
      apply('category', overrides.category);
      apply('color', overrides.color);
      apply('size', overrides.size);
      apply('availability', overrides.availability);
      apply('sort', overrides.sort, 'newest');
      if (overrides.page !== undefined) {
        if (overrides.page <= 1) next.delete('page');
        else next.set('page', String(overrides.page));
      }
      const qs = next.toString();
      router.replace(qs ? `/products?${qs}` : '/products', { scroll: false });
    },
    [router, searchParams]
  );

  // Sync input field when navigating via browser Back/Forward or external links
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQ) return;
    const t = window.setTimeout(() => {
      updateUrlParams({ q: trimmed, page: 1 });
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchInput, urlQ, updateUrlParams]);

  const { data: settings } = useSettings();
  const { data: categories = [] } = useCategories(false);
  const { data: productData, isLoading, isError, refetch } = useProducts({
    q: urlQ || undefined,
    category: category || undefined,
    color: color || undefined,
    size: size || undefined,
    availability: availability || undefined,
    featured: featured || undefined,
    newArrival: newArrival || undefined,
    popular: popular || undefined,
    includeFacets: true,
    sort,
    page,
    limit: 12,
  });

  const showPrices = productData?.showPrices ?? settings?.showPrices ?? true;
  const items = productData?.items ?? [];
  const availableColors = productData?.availableColors ?? [];
  const availableSizes = productData?.availableSizes ?? [];
  const meta = productData?.meta;

  const sortOptions = showPrices
    ? PRODUCT_SORT_OPTIONS
    : PRODUCT_SORT_OPTIONS.filter((opt) => !opt.value.startsWith('price_'));

  const clearAllFilters = () => {
    setSearchInput('');
    setFilterSheetOpen(false);
    router.replace('/products', { scroll: false });
  };

  const activeCategory = categories.find((c) => c.slug === category);
  const activeCategoryName = activeCategory?.name;
  const isBlouseView = isBlouseCategory(activeCategory ?? { slug: category });
  const heading = featured
    ? 'Featured'
    : newArrival
    ? 'New arrivals'
    : popular
    ? 'Popular pieces'
    : activeCategoryName || 'Collection';

  const hasFilters = Boolean(urlQ || category || color || size || availability || featured || newArrival || popular);
  const activeSheetCount =
    (availability ? 1 : 0) + (color ? 1 : 0) + (size ? 1 : 0) + (sort !== 'newest' ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 pb-10 sm:py-10 space-y-4 sm:space-y-6">
      {/* Minimal Header Bar (Reference Screen 2) */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="md:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface border border-border-soft text-charcoal hover:bg-ivory-deep cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        </button>

        <div className="text-center md:text-left flex-1 min-w-0">
          <h1 className="font-sans text-xl sm:text-3xl font-bold text-charcoal tracking-[-0.025em] truncate">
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
            placeholder="Search name, code or color"
            className="w-full h-11 rounded-full border border-border-soft bg-surface pl-11 pr-4 text-sm text-charcoal placeholder:text-ink-subtle focus:border-maroon focus:outline-none focus:ring-2 focus:ring-maroon/15"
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
          onClick={() => updateUrlParams({ category: '', color: '', size: '', page: 1, clearCollectionFlags: true })}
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
            onClick={() => updateUrlParams({ category: cat.slug, color: '', size: '', page: 1, clearCollectionFlags: true })}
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
            className="inline-flex items-center gap-1 rounded-full bg-surface border border-border-strong px-3 py-2 text-xs font-medium text-charcoal whitespace-nowrap hover:bg-ivory-deep cursor-pointer"
          >
            <X className="h-3 w-3" strokeWidth={1.8} />
            Reset
          </button>
        )}
      </div>

      {/* Dynamic Color Filter Chips (from admin-managed product colors) */}
      {availableColors.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" aria-label="Filter by color">
          <span className="shrink-0 text-xs font-medium text-ink-muted pr-1">
            Color
          </span>
          <button
            type="button"
            onClick={() => updateUrlParams({ color: '', page: 1 })}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
              color === ''
                ? 'border-maroon bg-maroon text-white'
                : 'border-border-soft bg-surface text-charcoal hover:bg-ivory-deep'
            )}
          >
            All
          </button>
          {availableColors.map((colorName) => {
            const selected = color.toLowerCase() === colorName.toLowerCase();
            return (
              <button
                key={colorName}
                type="button"
                onClick={() => updateUrlParams({ color: selected ? '' : colorName, page: 1 })}
                aria-pressed={selected}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
                  selected
                    ? 'border-maroon bg-maroon text-white'
                    : 'border-border-soft bg-surface text-charcoal hover:bg-ivory-deep'
                )}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: resolveColorSwatch(colorName) }}
                  aria-hidden="true"
                />
                {colorName}
              </button>
            );
          })}
        </div>
      )}

      {/* Dynamic Blouse Size Filter Chips (from admin-managed product sizes) */}
      {(isBlouseView || Boolean(size)) && availableSizes.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" aria-label="Filter by size">
          <span className="shrink-0 text-xs font-medium text-ink-muted pr-1">
            Size
          </span>
          <button
            type="button"
            onClick={() => updateUrlParams({ size: '', page: 1 })}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
              size === ''
                ? 'border-maroon bg-maroon text-white'
                : 'border-border-soft bg-surface text-charcoal hover:bg-ivory-deep'
            )}
          >
            All
          </button>
          {availableSizes.map((sizeVal) => {
            const selected = size.toLowerCase() === sizeVal.toLowerCase();
            return (
              <button
                key={sizeVal}
                type="button"
                onClick={() => updateUrlParams({ size: selected ? '' : sizeVal, page: 1 })}
                aria-pressed={selected}
                className={cn(
                  'min-w-[44px] rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors duration-150 cursor-pointer',
                  selected
                    ? 'border-maroon bg-maroon text-white'
                    : 'border-border-soft bg-surface text-charcoal hover:bg-ivory-deep'
                )}
              >
                {sizeVal}
              </button>
            );
          })}
        </div>
      )}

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
          description="Try another name, product code, or clear your active filters."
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
              updateUrlParams({ page: page - 1 });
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
              updateUrlParams({ page: page + 1 });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Next
          </Button>
        </div>
      )}

      {/* Filter & Sort Bottom Sheet */}
      <FilterSortSheet
        open={filterSheetOpen}
        sort={sort}
        sortOptions={sortOptions}
        availability={availability}
        color={color}
        availableColors={availableColors}
        size={size}
        availableSizes={isBlouseView || Boolean(size) ? availableSizes : []}
        onSelectSort={(nextSort) => updateUrlParams({ sort: nextSort, page: 1 })}
        onSelectAvailability={(nextAvail) => updateUrlParams({ availability: nextAvail, page: 1 })}
        onSelectColor={(nextColor) => updateUrlParams({ color: nextColor, page: 1 })}
        onSelectSize={(nextSize) => updateUrlParams({ size: nextSize, page: 1 })}
        onReset={clearAllFilters}
        onClose={() => setFilterSheetOpen(false)}
      />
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
