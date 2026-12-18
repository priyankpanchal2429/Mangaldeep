'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { AVAILABILITY_META } from '@/lib/constants';
import { formatInrPrice } from '@/lib/formatters';
import { Badge } from '@/components/ui/Feedback';
import { Image as ImageIcon } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  showPrices: boolean;
}

export function ProductCard({ product, showPrices }: ProductCardProps) {
  const cover = product.images[0]?.url;
  const avail = AVAILABILITY_META[product.availability];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-xl border border-border-soft bg-white overflow-hidden transition-all duration-200 hover:border-gold hover:shadow-elevated"
    >
      <div className="relative aspect-[3/4] w-full bg-champagne/60 overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-maroon/25">
            <ImageIcon className="h-10 w-10" />
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
          {product.newArrival && (
            <span className="rounded-full bg-maroon/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ivory">
              New
            </span>
          )}
          {product.featured && !product.newArrival && (
            <span className="rounded-full bg-gold/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1 gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-dark truncate">
            {product.category?.name ?? 'Traditional Wear'}
          </span>
          <span className="font-mono text-[10px] text-ink-subtle shrink-0">{product.sku}</span>
        </div>

        <h3 className="font-display text-lg sm:text-xl font-semibold text-charcoal leading-snug line-clamp-2 group-hover:text-maroon transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2 flex-wrap">
          {showPrices && product.price !== null ? (
            <span className="text-sm font-semibold text-maroon">
              {formatInrPrice(product.price)}
            </span>
          ) : (
            <span className="text-xs font-medium text-ink-muted italic">
              Inquire for price
            </span>
          )}
          <Badge className={avail.badgeClass}>
            <span className={`h-1.5 w-1.5 rounded-full ${avail.dotClass}`} />
            {avail.label}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
