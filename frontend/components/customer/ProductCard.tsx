'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Image as ImageIcon } from 'lucide-react';
import { Product } from '@/types';
import { formatInrPrice } from '@/lib/formatters';
import { resolveColorSwatch } from '@/lib/colorSwatches';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { useToast } from '@/components/ui';
import { cn } from '@/lib/cn';

interface ProductCardProps {
  product: Product;
  showPrices: boolean;
}

/**
 * Accessible boutique product card with independent sibling interactive controls
 * (no nested interactive buttons inside links), 44x44px save tap area,
 * portrait 3/3.7 image, color dot row, 2-line title, and global showPrices support.
 */
export function ProductCard({ product, showPrices }: ProductCardProps) {
  const cover = product.images[0]?.url;
  const { isSaved, toggleSaved } = useSavedProducts();
  const toast = useToast();
  const saved = isSaved(product.id);
  const primaryColor = product.colors[0] || null;

  const handleToggleSave = () => {
    const nowSaved = toggleSaved(product);
    toast.info(nowSaved ? 'Saved to your shortlist' : 'Removed from saved');
  };

  const tagLabel =
    product.availability === 'out_of_stock'
      ? 'Sold Out'
      : product.newArrival
      ? 'New In'
      : product.featured
      ? 'Best Seller'
      : product.popular
      ? 'Trending'
      : null;

  return (
    <article className="group relative flex flex-col rounded-2xl overflow-hidden bg-surface border border-border-soft shadow-soft transition-shadow duration-200 hover:shadow-md hover:border-border-strong">
      {/* 44x44 accessible tap target around crisp 32x32 visual pill (sibling to Link) */}
      <button
        type="button"
        onClick={handleToggleSave}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
        className="absolute top-1 right-1 z-10 flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon cursor-pointer"
      >
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-xs transition-colors duration-150',
            saved ? 'text-maroon' : 'text-ink-muted hover:text-maroon'
          )}
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={2.1}
            fill={saved ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </span>
      </button>

      <Link
        href={`/products/${product.slug}`}
        className="flex flex-1 flex-col w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
      >
        <div className="relative aspect-[3/3.7] w-full overflow-hidden bg-champagne/40">
          {cover ? (
            <img
              src={cover}
              alt={product.name}
              loading="lazy"
              className="block h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-maroon/20">
              <ImageIcon className="h-9 w-9" strokeWidth={1.3} aria-hidden="true" />
            </div>
          )}

          {tagLabel && (
            <span
              className={cn(
                'absolute left-2 bottom-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-2xs',
                product.availability === 'out_of_stock'
                  ? 'bg-charcoal text-white'
                  : 'bg-white text-maroon'
              )}
            >
              {tagLabel}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3">
          {primaryColor && (
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: resolveColorSwatch(primaryColor) }}
                aria-hidden="true"
              />
              <span className="truncate">{primaryColor}</span>
            </div>
          )}

          <h3 className="text-sm font-normal leading-snug text-charcoal line-clamp-2 group-hover:text-maroon transition-colors">
            {product.name}
          </h3>

          <div className="mt-auto pt-2 flex items-baseline gap-2 tabular-nums">
            {showPrices && product.price !== null ? (
              <span className="text-[15px] font-extrabold text-charcoal">
                {formatInrPrice(product.price)}
              </span>
            ) : (
              <span className="text-xs font-medium text-ink-muted">Inquire for price</span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
