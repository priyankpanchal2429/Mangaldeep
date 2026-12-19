'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, MessageCircle, Share2 } from 'lucide-react';
import { useProduct } from '@/features/products/hooks';
import { useSettings } from '@/features/settings/hooks';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { ImageGalleryZoom } from '@/components/customer/ImageGalleryZoom';
import { Button, EmptyState, Skeleton, useToast } from '@/components/ui';
import { AVAILABILITY_META, DEFAULT_WHATSAPP } from '@/lib/constants';
import { formatInrPrice, getProductImageLabel, optimizeImageUrl } from '@/lib/formatters';
import { resolveColorSwatch } from '@/lib/colorSwatches';
import { buildProductWhatsappUrl, getCanonicalProductUrl } from '@/lib/whatsapp';
import { cn } from '@/lib/cn';

export function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const toast = useToast();
  const { data: settings } = useSettings();
  const { data, isLoading, isError } = useProduct(slug);
  const { isSaved, toggleSaved } = useSavedProducts();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    const prod = data?.product;
    if (!prod) return;
    setActiveImage(0);
    setSelectedSize(prod.sizes.length > 0 ? prod.sizes[0] : null);
    setSelectedColor(prod.colors.length > 0 ? prod.colors[0] : null);
  }, [data?.product]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl md:px-6 md:py-10 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        <Skeleton className="aspect-[3/3.4] w-full md:rounded-3xl" />
        <div className="px-5 md:px-0 space-y-4">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-28 w-full rounded-2xl" />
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

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
      return;
    }
    router.push('/products');
  };

  const handleSave = () => {
    toggleSaved(product);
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

  const longDescription = product.description.length > 180;
  const visibleDescription =
    longDescription && !descExpanded
      ? `${product.description.slice(0, 180).trim()}...`
      : product.description;

  const primaryColorLabel = selectedColor || product.colors[0] || '';
  const specs = [
    ...(product.fabric ? [{ label: 'Fabric', value: product.fabric }] : []),
    { label: 'Availability', value: avail.label },
    ...(primaryColorLabel ? [{ label: 'Color', value: primaryColorLabel }] : []),
    { label: 'Code', value: product.sku },
  ];

  return (
    <div className="pb-28 md:pb-12">
      {/* Desktop Breadcrumb Bar */}
      <div className="hidden md:flex mx-auto max-w-6xl items-center justify-between px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-maroon transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          Back
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? 'Remove from saved' : 'Save product'}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3.5 text-xs font-semibold cursor-pointer hover:bg-ivory-deep transition-colors',
              saved ? 'text-maroon border-maroon/40' : 'text-charcoal'
            )}
          >
            <Heart className="h-3.5 w-3.5" strokeWidth={1.8} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3.5 text-xs font-semibold text-charcoal cursor-pointer hover:bg-ivory-deep transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            Share
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="mx-auto max-w-6xl md:px-6 grid grid-cols-1 md:grid-cols-2 md:gap-10 lg:gap-14 items-start">
        <ImageGalleryZoom
          images={product.images}
          productName={product.name}
          activeIndex={activeImage}
          onActiveIndexChange={setActiveImage}
          hideThumbnails
          overlayTop={
            <div className="md:hidden absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#1F1113] shadow-sm cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                aria-label={`Share ${product.name}`}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#1F1113] shadow-sm cursor-pointer"
              >
                <Share2 className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
              </button>
            </div>
          }
        />

        {/* Overlapping Rounded-T-3xl Detail Sheet (matches reference layout) */}
        <div className="relative z-10 -mt-6 md:mt-0 rounded-t-[30px] md:rounded-3xl bg-surface md:border md:border-border-soft px-5 pt-5 pb-8 md:p-7 space-y-5 md:sticky md:top-24">
          {/* Angle Switcher Thumbnail Pills */}
          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
              {product.images.map((img, idx) => {
                const active = activeImage === idx;
                const label = getProductImageLabel(img.alt, idx, product.name);
                return (
                  <button
                    key={`${img.publicId}-pill-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    aria-pressed={active}
                    className={cn(
                      'inline-flex h-14 shrink-0 items-center gap-2.5 rounded-2xl border pl-1.5 pr-4 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap',
                      active
                        ? 'border-maroon bg-champagne/55 text-maroon'
                        : 'border-border-soft bg-surface text-charcoal hover:bg-ivory-deep'
                    )}
                  >
                    <img
                      src={optimizeImageUrl(img.url, 120)}
                      alt={label}
                      loading="lazy"
                      decoding="async"
                      className="h-11 w-10 rounded-xl object-cover object-top"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Category (left) + Color (right) in brand red */}
          <div className="flex items-center justify-between gap-3 text-xs font-extrabold text-maroon">
            <Link
              href={product.category ? `/products?category=${product.category.slug}` : '/products'}
              className="hover:underline truncate"
            >
              {product.category?.name ?? 'Collection'}
              {product.newArrival ? ' · New In' : ''}
            </Link>
            {primaryColorLabel && (
              <span className="shrink-0 truncate">{primaryColorLabel}</span>
            )}
          </div>

          {/* Product Title (left) + Price (right) */}
          <div className="flex items-start justify-between gap-4 -mt-3">
            <h1 className="min-w-0 font-sans text-[22px] sm:text-3xl font-extrabold text-charcoal leading-[1.2] tracking-[-0.025em]">
              {product.name}
            </h1>
            <div className="shrink-0 text-right">
              {showPrices && product.price !== null ? (
                <p className="text-[22px] sm:text-2xl font-extrabold text-maroon leading-none tabular-nums">
                  {formatInrPrice(product.price)}
                </p>
              ) : (
                <p className="rounded-full bg-champagne px-3 py-1 text-[11px] font-bold text-maroon whitespace-nowrap">
                  Inquire for price
                </p>
              )}
            </div>
          </div>

          {/* SELECT SIZE / FIT (rounded-2xl buttons matching screenshot) */}
          {product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-ink-muted">
                Select Size / Fit
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(active ? null : size)}
                      aria-pressed={active}
                      className={cn(
                        'min-w-[50px] h-12 rounded-2xl border px-4 text-sm font-extrabold transition-colors duration-150 cursor-pointer',
                        active
                          ? 'bg-maroon border-maroon text-white shadow-xs'
                          : 'bg-surface border-border-soft text-charcoal hover:border-maroon/40'
                      )}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Color Selector when multiple colors exist */}
          {product.colors.length > 1 && (
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-ink-muted">
                Available Colors
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-pressed={active}
                      className={cn(
                        'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer',
                        active
                          ? 'bg-maroon border-maroon text-white'
                          : 'bg-ivory-deep border-border-soft text-charcoal hover:border-maroon/40'
                      )}
                    >
                      <span>{color}</span>
                      <span
                        className={cn(
                          'h-3.5 w-3.5 shrink-0 rounded-full border',
                          active ? 'border-white/60' : 'border-black/15'
                        )}
                        style={{ backgroundColor: resolveColorSwatch(color) }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2x2 Rounded Specs Box (Fabric / Availability / Color / Code) */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-[22px] border border-border-soft bg-ivory-deep p-4">
            {specs.map((item) => (
              <div key={item.label} className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.07em] text-ink-muted">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[13.5px] font-extrabold text-charcoal leading-snug break-words">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-[14px] text-ink-muted leading-relaxed whitespace-pre-line">
              {visibleDescription}
              {longDescription && (
                <button
                  type="button"
                  onClick={() => setDescExpanded((v) => !v)}
                  className="ml-1.5 font-bold text-maroon hover:underline cursor-pointer"
                >
                  {descExpanded ? 'Read less' : 'Read more'}
                </button>
              )}
            </p>
          )}

          {/* Soft Red Inquiry Only Notice Box */}
          <div className="rounded-xl border border-border-soft bg-champagne/65 px-3.5 py-2.5 text-[11px] font-semibold leading-snug text-maroon">
            Inquiry Only: Online checkout is disabled. Tap For More Details on WhatsApp to check
            stock, sizes &amp; final price.
          </div>

          {/* Desktop Action Row */}
          <div className="hidden md:flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleSave}
              className={cn(
                'inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border px-6 text-sm font-extrabold transition-colors cursor-pointer',
                saved
                  ? 'border-maroon/40 bg-champagne/60 text-maroon'
                  : 'border-border-soft bg-ivory-deep text-charcoal hover:bg-champagne/40'
              )}
            >
              <Heart className="h-4 w-4" strokeWidth={2.1} fill={saved ? 'currentColor' : 'none'} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
              <Button size="lg" className="w-full h-12 text-sm font-extrabold">
                <MessageCircle className="h-4 w-4" strokeWidth={2.1} />
                For More Details
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (Saved + For More Details) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border-soft bg-surface/96 backdrop-blur-md px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              'inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border px-5 text-sm font-extrabold transition-colors cursor-pointer',
              saved
                ? 'border-maroon/40 bg-champagne/60 text-maroon'
                : 'border-border-soft bg-ivory-deep text-charcoal'
            )}
          >
            <Heart className="h-4 w-4" strokeWidth={2.1} fill={saved ? 'currentColor' : 'none'} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-0">
            <Button size="lg" className="w-full h-12 text-sm font-extrabold">
              <MessageCircle className="h-4 w-4" strokeWidth={2.1} />
              For More Details
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
