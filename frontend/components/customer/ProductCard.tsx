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
 * Clean editorial product card matching the mobile fashion catalog reference:
 * rounded-2xl photo, floating heart save button, single bottom-left tag, crisp 2-line footer.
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
      ? 'Out of stock'
      : product.newArrival
      ? 'New in'
      : product.featured
      ? 'Featured'
      : product.popular
      ? 'Popular'
      : null;

  return (
    <Link href={`/products/${product.slug}`} className="group block space-y-2.5">
      <div className="relative aspect-[3/4] w-full rounded-2xl bg-ivory-deep overflow-hidden border border-border-soft">
        {cover ? (
          <img
            src={cover}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-maroon/25">
            <ImageIcon className="h-9 w-9" strokeWidth={1.3} />
          </div>
        )}

        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          aria-pressed={saved}
          className={cn(
            'absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/92 backdrop-blur border border-border-soft transition-colors duration-150 cursor-pointer',
            saved ? 'text-maroon' : 'text-charcoal hover:text-maroon'
          )}
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.6}
            fill={saved ? 'currentColor' : 'none'}
          />
        </button>

        {tagLabel && (
          <span
            className={cn(
              'absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium',
              product.availability === 'out_of_stock'
                ? 'bg-charcoal/85 text-white'
                : 'bg-white/95 text-charcoal'
            )}
          >
            {tagLabel}
          </span>
        )}
      </div>

      <div className="px-0.5 space-y-0.5">
        <h3 className="text-[13px] sm:text-sm font-medium text-charcoal leading-snug line-clamp-1 group-hover:text-maroon transition-colors duration-150">
          {product.name}
        </h3>
        <div className="flex items-center justify-between gap-2">
          {showPrices && product.price !== null ? (
            <span className="text-[13px] sm:text-sm font-semibold text-charcoal tabular-nums">
              {formatInrPrice(product.price)}
            </span>
          ) : (
            <span className="text-xs text-ink-muted">Inquire for price</span>
          )}
          <span className="font-mono text-[10px] text-ink-subtle truncate">{product.sku}</span>
        </div>
      </div>
    </Link>
  );
}
