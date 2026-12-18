'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, MessageCircle, Share2, Tag } from 'lucide-react';
import { useProduct } from '@/features/products/hooks';
import { useSettings } from '@/features/settings/hooks';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { ImageGalleryZoom } from '@/components/customer/ImageGalleryZoom';
import { Button, EmptyState, Skeleton, useToast } from '@/components/ui';
import { AVAILABILITY_META, DEFAULT_WHATSAPP } from '@/lib/constants';
import { formatInrPrice } from '@/lib/formatters';
import { buildProductWhatsappUrl, getCanonicalProductUrl } from '@/lib/whatsapp';
import { cn } from '@/lib/cn';

export function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const toast = useToast();
  const { data: settings } = useSettings();
  const { data, isLoading, isError } = useProduct(slug);
  const { isSaved, toggleSaved } = useSavedProducts();

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    const prod = data?.product;
    if (!prod) return;
    setSelectedSize(prod.sizes.length === 1 ? prod.sizes[0] : null);
    setSelectedColor(prod.colors.length === 1 ? prod.colors[0] : null);
  }, [data?.product]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl md:px-6 md:py-10 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        <Skeleton className="aspect-[3/3.6] w-full md:rounded-3xl" />
        <div className="px-4 md:px-0 space-y-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    );
  }

  if (isError || !data?.product) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16">
        <EmptyState
          title="Product not found"
          description="This piece may have been removed or is temporarily unavailable."
          action={
            <Link href="/products">
              <Button>Explore collection</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { product, showPrices } = data;
  const avail = AVAILABILITY_META[product.availability];
  const saved = isSaved(product.id);
  const productUrl = getCanonicalProductUrl(product.slug);

  const whatsappUrl = buildProductWhatsappUrl({
    whatsappNumber: settings?.whatsappNumber || DEFAULT_WHATSAPP,
    productName: product.name,
    sku: product.sku,
    productUrl,
    selectedSize,
    selectedColor,
  });

  const handleSave = () => {
    const nowSaved = toggleSaved(product);
    toast.info(nowSaved ? 'Saved to your shortlist' : 'Removed from saved');
  };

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
        toast.success('Product link copied');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const longDescription = product.description.length > 160;
  const visibleDescription =
    longDescription && !descExpanded
      ? `${product.description.slice(0, 160).trim()}...`
      : product.description;

  return (
    <div className="pb-28 md:pb-12">
      {/* Desktop Breadcrumb Bar */}
      <div className="hidden md:flex mx-auto max-w-6xl items-center justify-between px-6 pt-6 pb-4">
        <Link
          href={product.category ? `/products?category=${product.category.slug}` : '/products'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-maroon transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          Back to {product.category?.name ?? 'collection'}
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? 'Remove from saved' : 'Save product'}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3.5 text-xs font-medium cursor-pointer hover:bg-ivory-deep transition-colors',
              saved ? 'text-maroon' : 'text-charcoal'
            )}
          >
            <Heart className="h-3.5 w-3.5" strokeWidth={1.6} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3.5 text-xs font-medium text-charcoal cursor-pointer hover:bg-ivory-deep transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            Share
          </button>
        </div>
      </div>

      {/* Main Split (Mobile: edge-to-edge swipe gallery + overlapping rounded-t-3xl sheet) */}
      <div className="mx-auto max-w-6xl md:px-6 grid grid-cols-1 md:grid-cols-2 md:gap-10 lg:gap-14 items-start">
        <ImageGalleryZoom
          images={product.images}
          productName={product.name}
          overlayTop={
            <div className="md:hidden absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="Back to catalog"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-charcoal shadow-sm cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  aria-label={`Share ${product.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-charcoal shadow-sm cursor-pointer"
                >
                  <Share2 className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  aria-pressed={saved}
                  aria-label={`${saved ? 'Remove' : 'Save'} ${product.name}`}
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-sm cursor-pointer',
                    saved ? 'text-maroon' : 'text-charcoal'
                  )}
                >
                  <Heart
                    className="h-[18px] w-[18px]"
                    strokeWidth={2.1}
                    fill={saved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          }
        />

        {/* Overlapping White Detail Sheet */}
        <div className="relative z-10 -mt-6 md:mt-0 rounded-t-3xl md:rounded-3xl bg-surface md:border md:border-border-soft px-5 pt-6 pb-8 md:p-8 space-y-5 md:sticky md:top-24">
          {/* Meta row: Category / Status dot (NO fake star reviews) */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <Link
              href={product.category ? `/products?category=${product.category.slug}` : '/products'}
              className="text-ink-muted hover:text-maroon transition-colors"
            >
              {product.newArrival ? 'New season' : product.category?.name ?? 'Collection'}
            </Link>
            <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
              <span className={cn('h-2 w-2 rounded-full', avail.dotClass)} />
              {avail.label}
            </span>
          </div>

          {/* Title Left + Price Right */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <h1 className="font-sans text-2xl sm:text-3xl font-bold text-charcoal leading-[1.15] tracking-[-0.025em]">
                {product.name}
              </h1>
              <p className="text-xs text-ink-subtle font-mono">
                Code: {product.sku}
              </p>
            </div>
            <div className="shrink-0 text-right pt-0.5">
              {showPrices && product.price !== null ? (
                <p className="text-xl sm:text-2xl font-bold text-charcoal tabular-nums">
                  {formatInrPrice(product.price)}
                </p>
              ) : (
                <p className="rounded-full bg-ivory-deep px-3 py-1 text-[11px] font-medium text-maroon whitespace-nowrap">
                  Inquire for price
                </p>
              )}
            </div>
          </div>

          {/* Interactive Size Pills */}
          {product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-charcoal">Size</span>
                {selectedSize && (
                  <span className="text-xs text-ink-muted">{selectedSize}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(active ? null : size)}
                      className={cn(
                        'min-w-[44px] h-10 rounded-full px-4 text-xs font-medium transition-colors duration-150 cursor-pointer',
                        active
                          ? 'bg-maroon text-white'
                          : 'bg-ivory-deep text-charcoal hover:bg-champagne'
                      )}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Color Pills */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-charcoal">Color</span>
                {selectedColor && (
                  <span className="text-xs text-ink-muted">{selectedColor}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(active ? null : color)}
                      className={cn(
                        'h-9 rounded-full px-4 text-xs font-medium transition-colors duration-150 cursor-pointer border',
                        active
                          ? 'bg-maroon text-white border-maroon'
                          : 'bg-surface text-charcoal border-border-soft hover:bg-ivory-deep'
                      )}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Description with Read more */}
          {product.description && (
            <div className="space-y-1.5">
              <h2 className="text-xs font-semibold text-charcoal">Description</h2>
              <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
                {visibleDescription}
                {longDescription && (
                  <button
                    type="button"
                    onClick={() => setDescExpanded((v) => !v)}
                    className="ml-1.5 font-medium text-maroon hover:underline cursor-pointer"
                  >
                    {descExpanded ? 'Read less' : 'Read more'}
                  </button>
                )}
              </p>
            </div>
          )}

          {/* Fabric Meta */}
          {product.fabric && (
            <div className="flex items-center justify-between gap-4 border-t border-border-soft pt-4 text-xs">
              <span className="text-ink-muted">Fabric</span>
              <span className="font-medium text-charcoal text-right">{product.fabric}</span>
            </div>
          )}

          {/* Desktop Action Row */}
          <div className="hidden md:flex items-center gap-3 pt-2">
            <div className="inline-flex h-12 items-center gap-1.5 rounded-full bg-ivory-deep px-4 text-xs font-mono text-charcoal shrink-0">
              <Tag className="h-3.5 w-3.5 text-maroon" strokeWidth={1.6} />
              {product.sku}
            </div>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
              <Button size="lg" className="w-full h-12 text-sm">
                <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
                Inquire on WhatsApp
              </Button>
            </a>
          </div>
          <p className="hidden md:block text-center text-[11px] text-ink-subtle">
            Digital catalog only — selected size &amp; color are included in your WhatsApp message
          </p>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (Matches Reference Screen 3) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border-soft bg-surface/96 backdrop-blur-md px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2.5">
          <Link
            href={product.category ? `/products?category=${product.category.slug}` : '/products'}
            className="inline-flex h-12 items-center justify-center rounded-full bg-ivory-deep px-4 text-xs font-medium text-charcoal whitespace-nowrap shrink-0"
          >
            {product.category?.name ?? product.sku}
          </Link>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-0">
            <Button size="lg" className="w-full h-12 text-sm">
              <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
              Inquire on WhatsApp
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
