'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, X, Image as ImageIcon } from 'lucide-react';
import { ProductImage } from '@/types';
import { cn } from '@/lib/cn';

interface ImageGalleryZoomProps {
  images: ProductImage[];
  productName: string;
}

/**
 * Mobile: full-bleed portrait photo with vertical indicator dots (matching reference screen 3).
 * Desktop: rounded-3xl framed gallery with thumbnail strip below.
 * Tap image or zoom button for fullscreen lightbox.
 */
export function ImageGalleryZoom({ images, productName }: ImageGalleryZoomProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!images.length) {
    return (
      <div className="aspect-[3/4] w-full md:rounded-3xl bg-ivory-deep flex items-center justify-center text-maroon/25">
        <ImageIcon className="h-14 w-14" strokeWidth={1.3} />
      </div>
    );
  }

  const current = images[activeIndex] ?? images[0];
  const prev = () => setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full md:rounded-3xl md:border md:border-border-soft bg-ivory-deep overflow-hidden">
        <img
          src={current.url}
          alt={current.alt || productName}
          onClick={() => setZoomOpen(true)}
          className="h-full w-full object-cover cursor-zoom-in"
        />

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom product photo"
          className="hidden sm:inline-flex absolute bottom-4 right-4 items-center gap-1.5 rounded-full bg-white/92 backdrop-blur px-3 py-1.5 text-xs font-medium text-charcoal border border-border-soft hover:bg-white cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.6} />
          Zoom
        </button>

        {/* Vertical dot indicator on mobile (matches reference screen 3) */}
        {images.length > 1 && (
          <div className="md:hidden absolute right-3.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-10">
            {images.map((img, i) => (
              <button
                key={`${img.publicId}-dot-${i}`}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`Photo ${i + 1}`}
                className={cn(
                  'w-1.5 rounded-full transition-[height,background-color] duration-150 cursor-pointer',
                  i === activeIndex ? 'h-5 bg-maroon' : 'h-1.5 bg-white/75'
                )}
              />
            ))}
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="hidden md:flex absolute left-3.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-charcoal items-center justify-center hover:bg-white border border-border-soft cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={next}
              className="hidden md:flex absolute right-3.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-charcoal items-center justify-center hover:bg-white border border-border-soft cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </>
        )}
      </div>

      {/* Desktop Thumbnail Strip */}
      {images.length > 1 && (
        <div className="hidden md:grid grid-cols-5 sm:grid-cols-6 gap-2.5">
          {images.map((img, idx) => (
            <button
              key={`${img.publicId}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'aspect-[3/4] rounded-xl overflow-hidden border-2 transition-colors duration-150 cursor-pointer bg-ivory-deep',
                idx === activeIndex ? 'border-maroon' : 'border-transparent hover:border-border-strong'
              )}
              aria-label={`View image ${idx + 1}`}
            >
              <img
                src={img.url}
                alt={img.alt || `${productName} ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[90] bg-charcoal/95 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
            aria-label="Close zoom"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>

          <img
            src={current.url}
            alt={current.alt || productName}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] object-contain rounded-xl"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
