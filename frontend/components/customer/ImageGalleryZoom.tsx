'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, X, Image as ImageIcon } from 'lucide-react';
import { ProductImage } from '@/types';
import { cn } from '@/lib/formatters';

interface ImageGalleryZoomProps {
  images: ProductImage[];
  productName: string;
}

export function ImageGalleryZoom({ images, productName }: ImageGalleryZoomProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!images.length) {
    return (
      <div className="aspect-[3/4] w-full rounded-2xl border border-border-soft bg-champagne/60 flex items-center justify-center text-maroon/30">
        <ImageIcon className="h-14 w-14" />
      </div>
    );
  }

  const current = images[activeIndex] ?? images[0];
  const prev = () => setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] w-full rounded-2xl border border-border-soft bg-champagne/40 overflow-hidden group">
        <img
          src={current.url}
          alt={current.alt || productName}
          onClick={() => setZoomOpen(true)}
          className="h-full w-full object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
        />

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-charcoal/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-charcoal cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          Zoom
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-charcoal shadow flex items-center justify-center hover:bg-white cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-charcoal shadow flex items-center justify-center hover:bg-white cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
          {images.map((img, idx) => (
            <button
              key={`${img.publicId}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'aspect-[3/4] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer bg-champagne/40',
                idx === activeIndex ? 'border-maroon' : 'border-transparent hover:border-gold'
              )}
              aria-label={`View image ${idx + 1}`}
            >
              <img src={img.url} alt={img.alt || `${productName} ${idx + 1}`} className="h-full w-full object-cover" />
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
            <X className="h-5 w-5" />
          </button>

          <img
            src={current.url}
            alt={current.alt || productName}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] object-contain rounded-lg"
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
                <ChevronLeft className="h-5 w-5" />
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
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
