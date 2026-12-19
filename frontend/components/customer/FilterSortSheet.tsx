'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AvailabilityStatus } from '@/types';
import { AVAILABILITY_META } from '@/lib/constants';
import { resolveColorSwatch } from '@/lib/colorSwatches';
import { cn } from '@/lib/cn';

interface SortOption {
  value: string;
  label: string;
}

interface FilterSortSheetProps {
  open: boolean;
  sort: string;
  sortOptions: readonly SortOption[];
  availability: '' | AvailabilityStatus;
  color?: string;
  availableColors?: string[];
  size?: string;
  availableSizes?: string[];
  onSelectSort: (sort: string) => void;
  onSelectAvailability: (availability: '' | AvailabilityStatus) => void;
  onSelectColor?: (color: string) => void;
  onSelectSize?: (size: string) => void;
  onReset: () => void;
  onClose: () => void;
}

const AVAILABILITY_OPTIONS: Array<{ value: '' | AvailabilityStatus; label: string }> = [
  { value: '', label: 'Any availability' },
  { value: 'in_stock', label: AVAILABILITY_META.in_stock.label },
  { value: 'low_stock', label: AVAILABILITY_META.low_stock.label },
  { value: 'made_to_order', label: AVAILABILITY_META.made_to_order.label },
];

/**
 * Accessible bottom sheet (mobile) / centered dialog (desktop) for sorting
 * and availability filtering, portaled to document.body to avoid stacking-context clipping.
 */
export function FilterSortSheet({
  open,
  sort,
  sortOptions,
  availability,
  color = '',
  availableColors = [],
  size = '',
  availableSizes = [],
  onSelectSort,
  onSelectAvailability,
  onSelectColor,
  onSelectSize,
  onReset,
  onClose,
}: FilterSortSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 backdrop-blur-xs md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-sort-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md space-y-5 rounded-t-3xl border border-border-soft bg-surface p-5 text-charcoal shadow-2xl sm:p-6 md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="filter-sort-title" className="text-lg font-extrabold">
            Filter &amp; Sort Collection
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Sort By
          </p>
          <div className="flex flex-wrap gap-2">
            {sortOptions.map((option) => {
              const selected = sort === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSelectSort(option.value)}
                  aria-pressed={selected}
                  className={cn(
                    'min-h-11 rounded-xl border px-4 text-xs font-bold transition-colors cursor-pointer sm:text-sm',
                    selected
                      ? 'border-maroon bg-maroon text-white'
                      : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne'
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Availability
          </p>
          <div className="flex flex-wrap gap-2">
            {AVAILABILITY_OPTIONS.map((option) => {
              const selected = availability === option.value;
              return (
                <button
                  key={option.value || 'any'}
                  type="button"
                  onClick={() => onSelectAvailability(option.value)}
                  aria-pressed={selected}
                  className={cn(
                    'min-h-11 rounded-full border px-4 text-xs font-bold transition-colors cursor-pointer sm:text-sm',
                    selected
                      ? 'border-maroon bg-maroon text-white'
                      : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne'
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {onSelectColor && availableColors.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Color
            </p>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => onSelectColor('')}
                aria-pressed={color === ''}
                className={cn(
                  'min-h-10 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer',
                  color === ''
                    ? 'border-maroon bg-maroon text-white'
                    : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne'
                )}
              >
                All colors
              </button>
              {availableColors.map((colorName) => {
                const selected = color.toLowerCase() === colorName.toLowerCase();
                return (
                  <button
                    key={colorName}
                    type="button"
                    onClick={() => onSelectColor(selected ? '' : colorName)}
                    aria-pressed={selected}
                    className={cn(
                      'inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer',
                      selected
                        ? 'border-maroon bg-maroon text-white'
                        : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne'
                    )}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: resolveColorSwatch(colorName) }}
                      aria-hidden="true"
                    />
                    {colorName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {onSelectSize && availableSizes.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Size
            </p>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => onSelectSize('')}
                aria-pressed={size === ''}
                className={cn(
                  'min-h-10 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer',
                  size === ''
                    ? 'border-maroon bg-maroon text-white'
                    : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne'
                )}
              >
                All sizes
              </button>
              {availableSizes.map((sizeVal) => {
                const selected = size.toLowerCase() === sizeVal.toLowerCase();
                return (
                  <button
                    key={sizeVal}
                    type="button"
                    onClick={() => onSelectSize(selected ? '' : sizeVal)}
                    aria-pressed={selected}
                    className={cn(
                      'min-w-[46px] min-h-10 rounded-2xl border px-3.5 text-xs font-bold transition-colors cursor-pointer',
                      selected
                        ? 'border-maroon bg-maroon text-white'
                        : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne'
                    )}
                  >
                    {sizeVal}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onReset}
            className="min-h-12 rounded-full border border-border-strong px-5 text-sm font-bold text-charcoal hover:bg-ivory-deep cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 flex-1 rounded-full bg-maroon text-sm font-extrabold text-white shadow-md transition-opacity hover:opacity-95 cursor-pointer"
          >
            Show Matching Outfits
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
