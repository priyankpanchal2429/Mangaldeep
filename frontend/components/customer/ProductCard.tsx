'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Image as ImageIcon } from 'lucide-react';
import { Product } from '@/types';
import { formatInrPrice } from '@/lib/formatters';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { useToast } from '@/components/ui';
import { cn } from '@/lib/cn';

interface ProductCardProps {
  product: Product;
  showPrices: boolean;
}

/**
 * Exact reference product card:
 * White rounded-2xl surface, soft #F3F6F4 portrait image, circular white heart top-right,
 * clean white pill bottom-left, crisp sans product name + bold tabular price (no SKU clutter).
 */
export function ProductCard({ product, showPrices }: ProductCardProps) {
  const cover = product.images[0]?.url;
  const { isSaved, toggleSaved } = useSavedProducts();
  const toast = useToast();
  const saved = isSaved(product.id);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-2xl bg-white border border-border-soft p-2 transition-colors duration-150 hover:border-border-strong"
    >
      <div className="relative aspect-[3/4] w-full rounded-xl bg-ivory-deep overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-maroon/20">
            <ImageIcon className="h-9 w-9" strokeWidth={1.3} />
          </div>
        )}

        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          aria-pressed={saved}
          className={cn(
            'absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition-colors duration-150 cursor-pointer',
            saved ? 'text-maroon' : 'text-charcoal hover:text-maroon'
          )}
        >
          <Heart className="h-4 w-4" strokeWidth={1.7} fill={saved ? 'currentColor' : 'none'} />
        </button>

        {tagLabel && (
          <span
            className={cn(
              'absolute bottom-2 left-2 rounded-full px-2.5 py-1 text-[10px] font-semibold shadow-sm',
              product.availability === 'out_of_stock'
                ? 'bg-charcoal text-white'
                : 'bg-white text-charcoal'
            )}
          >
            {tagLabel}
          </span>
        )}
      </div>

      <div className="px-1 pt-2.5 pb-1 space-y-1">
        <h3 className="text-[13px] font-medium text-charcoal leading-snug line-clamp-1 group-hover:text-maroon transition-colors">
          {product.name}
        </h3>
        {showPrices && product.price !== null ? (
          <p className="text-[14px] font-bold text-charcoal tabular-nums">
            {formatInrPrice(product.price)}
          </p>
        ) : (
          <p className="text-xs font-medium text-ink-muted">Inquire for price</p>
        )}
      </div>
    </Link>
  );
}
