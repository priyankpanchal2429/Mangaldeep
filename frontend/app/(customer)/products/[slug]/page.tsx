'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, Share2, Tag } from 'lucide-react';
import { useProduct } from '@/features/products/hooks';
import { useSettings } from '@/features/settings/hooks';
import { ImageGalleryZoom } from '@/components/customer/ImageGalleryZoom';
import { Badge, EmptyState, Skeleton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { AVAILABILITY_META, DEFAULT_WHATSAPP } from '@/lib/constants';
import {
  buildProductWhatsappUrl,
  formatInrPrice,
  getCanonicalProductUrl,
} from '@/lib/formatters';
import { useToast } from '@/components/ui/Toast';

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const toast = useToast();
  const { data: settings } = useSettings();
  const { data, isLoading, isError } = useProduct(slug);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError || !data?.product) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16">
        <EmptyState
          title="Product not found"
          description="This item may have been removed or is temporarily unavailable."
          action={
            <Link href="/products">
              <Button>Explore Collection</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { product, showPrices } = data;
  const avail = AVAILABILITY_META[product.availability];
  const productUrl = getCanonicalProductUrl(product.slug);
  const whatsappUrl = buildProductWhatsappUrl({
    whatsappNumber: settings?.whatsappNumber || DEFAULT_WHATSAPP,
    productName: product.name,
    sku: product.sku,
    productUrl,
  });

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} | Mangaldeep`,
          text: `Check out ${product.name} (${product.sku}) at Mangaldeep.`,
          url: productUrl,
        });
      } else {
        await navigator.clipboard.writeText(productUrl);
        toast.success('Product link copied.');
      }
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-12 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href={product.category ? `/products?category=${product.category.slug}` : '/products'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-maroon"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {product.category?.name ?? 'Collection'}
        </Link>
        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-white px-3 py-1.5 text-xs font-medium text-charcoal hover:border-gold cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        <ImageGalleryZoom images={product.images} productName={product.name} />

        <div className="space-y-6 md:sticky md:top-24">
          <div className="space-y-2.5 border-b border-border-soft pb-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <Link
                href={product.category ? `/products?category=${product.category.slug}` : '/products'}
                className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark hover:text-maroon"
              >
                {product.category?.name ?? 'Traditional Wear'}
              </Link>
              <Badge className={avail.badgeClass}>
                <span className={`h-1.5 w-1.5 rounded-full ${avail.dotClass}`} />
                {avail.label}
              </Badge>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-charcoal leading-tight">
              {product.name}
            </h1>

            <p className="font-mono text-xs text-ink-muted inline-flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-gold-dark" />
              Product Code: <strong className="text-charcoal">{product.sku}</strong>
            </p>

            <div className="pt-2">
              {showPrices && product.price !== null ? (
                <p className="text-2xl sm:text-3xl font-semibold text-maroon">
                  {formatInrPrice(product.price)}
                </p>
              ) : (
                <p className="inline-block rounded-lg border border-border-strong bg-champagne px-3.5 py-2 text-sm font-medium text-maroon">
                  Price available on WhatsApp inquiry
                </p>
              )}
            </div>
          </div>

          {product.description && (
            <div className="space-y-1.5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Description
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Details Grid */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-border-soft bg-white p-4">
            {product.fabric && (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Fabric Details
                </dt>
                <dd className="mt-1 text-sm font-medium text-charcoal">{product.fabric}</dd>
              </div>
            )}
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Availability
              </dt>
              <dd className="mt-1 text-sm font-medium text-charcoal">{avail.label}</dd>
            </div>
            {product.colors.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle mb-1.5">
                  Available Colors
                </dt>
                <dd className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="rounded-full border border-border-soft bg-ivory px-3 py-1 text-xs font-medium text-charcoal"
                    >
                      {color}
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {product.sizes.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle mb-1.5">
                  Available Sizes
                </dt>
                <dd className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg border border-border-strong bg-champagne/60 px-3 py-1 text-xs font-medium text-maroon"
                    >
                      {size}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          {/* Primary WhatsApp Inquiry CTA */}
          <div className="space-y-3 pt-1">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block">
              <Button variant="whatsapp" size="lg" className="w-full h-14 text-base rounded-xl shadow-soft">
                <MessageCircle className="h-5 w-5" />
                Inquire on WhatsApp
              </Button>
            </a>
            <p className="text-center text-xs text-ink-muted">
              No online payment or cart needed — send this piece directly to Mangaldeep on WhatsApp for sizing, availability, and ordering details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
