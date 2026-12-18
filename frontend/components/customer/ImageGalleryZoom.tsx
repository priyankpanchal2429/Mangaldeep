'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, X, Image as ImageIcon } from 'lucide-react';
import { ProductImage } from '@/types';
import { cn } from '@/lib/cn';

interface ImageGalleryZoomProps {
  images: ProductImage[];
  productName: string;
  overlayTop?: React.ReactNode;
}

/**
 * Swipeable snap-x multi-angle photo carousel matching the reference design:
 * - Portrait 3/3.6 gallery with dark counter pill (bottom-left) and vertical dot capsule (right)
 * - Horizontal clickable thumbnail pills below on desktop
 * - Tap photo or zoom button to open fullscreen lightbox
 */
export function ImageGalleryZoom({ images, productName, overlayTop }: ImageGalleryZoomProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (!images.length) {
    return (
      <div className="relative aspect-[3/3.6] w-full md:rounded-3xl md:border md:border-border-soft bg-champagne/40 flex items-center justify-center text-maroon/25">
        {overlayTop}
        <ImageIcon className="h-14 w-14" strokeWidth={1.3} aria-hidden="true" />
      </div>
    );
  }

  const current = images[activeIndex] ?? images[0];

  const jumpTo = (index: number) => {
    const clamped = (index + images.length) % images.length;
    setActiveIndex(clamped);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: clamped * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/3.6] w-full overflow-hidden border-b border-border-soft bg-champagne/40 md:rounded-3xl md:border">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          aria-label={`${productName} photos`}
          className="flex h-full w-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {images.map((img, idx) => (
            <div
              key={`${img.publicId}-${idx}`}
              className="h-full w-full shrink-0 snap-start overflow-hidden"
            >
              <img
                src={img.url}
                alt={img.alt || `${productName} ${idx + 1}`}
                onClick={() => setZoomOpen(true)}
                className="block h-full w-full object-cover object-top cursor-zoom-in"
              />
            </div>
          ))}
        </div>

        {/* Optional floating top controls (mobile Back / Share / Save) */}
        {overlayTop}

        {/* Bottom-left counter pill */}
        <span className="absolute left-3.5 bottom-9 md:bottom-4 z-10 rounded-full bg-charcoal/75 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
          {activeIndex + 1}/{images.length}
        </span>

        {/* Desktop zoom trigger */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom product photo"
          className="hidden sm:inline-flex absolute right-3.5 bottom-4 z-10 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-charcoal shadow-sm hover:bg-white cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.8} />
          Zoom
        </button>

        {/* Right-side vertical capsule carousel dots */}
        {images.length > 1 && (
          <div
            role="group"
            aria-label="Product photo slides"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-1.5 rounded-full bg-white/80 px-1.5 py-2 backdrop-blur-xs"
          >
            {images.map((img, i) => {
              const active = i === activeIndex;
              return (
                <button
                  key={`${img.publicId}-dot-${i}`}
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-pressed={active}
                  aria-label={`Photo ${i + 1}`}
                  className={cn(
                    'w-2 rounded-full transition-[height,background-color] duration-150 cursor-pointer',
                    active ? 'h-[18px] bg-maroon' : 'h-[7px] bg-maroon/35'
                  )}
                />
              );
            })}
          </div>
        )}

        {/* Desktop prev/next buttons */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => jumpTo(activeIndex - 1)}
              className="hidden md:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-white/92 text-charcoal shadow-sm hover:bg-white cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => jumpTo(activeIndex + 1)}
              className="hidden md:flex absolute right-12 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-white/92 text-charcoal shadow-sm hover:bg-white cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </>
        )}
      </div>

      {/* Horizontal Angle Thumbnail Pills */}
      {images.length > 1 && (
        <div className="hidden md:flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {images.map((img, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${img.publicId}-thumb-${idx}`}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-pressed={active}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border py-1 pl-1 pr-3 text-xs font-bold transition-colors cursor-pointer',
                  active
                    ? 'border-maroon bg-champagne/60 text-maroon'
                    : 'border-border-soft bg-ivory-deep text-charcoal hover:border-border-strong'
                )}
              >
                <img
                  src={img.url}
                  alt={img.alt || `${productName} ${idx + 1}`}
                  className="h-9 w-9 rounded-lg object-cover object-top"
                />
                <span>Photo {idx + 1}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/95 p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Close zoom"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>

          <img
            src={current.url}
            alt={current.alt || productName}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  jumpTo(activeIndex - 1);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  jumpTo(activeIndex + 1);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
