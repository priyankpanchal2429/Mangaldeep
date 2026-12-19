'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, X, Image as ImageIcon } from 'lucide-react';
import { ProductImage } from '@/types';
import { getProductImageLabel, optimizeImageUrl } from '@/lib/formatters';
import { cn } from '@/lib/cn';

interface ImageGalleryZoomProps {
  images: ProductImage[];
  productName: string;
  overlayTop?: React.ReactNode;
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  hideThumbnails?: boolean;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  const dx = t2.clientX - t1.clientX;
  const dy = t2.clientY - t1.clientY;
  return Math.hypot(dx, dy);
}

/**
 * Swipeable snap-x multi-angle photo carousel with full pinch-to-zoom (1x–4x),
 * drag-to-pan, and double-tap zoom inside the fullscreen lightbox.
 */
export function ImageGalleryZoom({
  images,
  productName,
  overlayTop,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  hideThumbnails = false,
}: ImageGalleryZoomProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const activeIndex = controlledIndex ?? internalIndex;

  const setActiveIndex = useCallback(
    (idx: number) => {
      if (onActiveIndexChange) {
        onActiveIndexChange(idx);
      } else {
        setInternalIndex(idx);
      }
    },
    [onActiveIndexChange]
  );

  const [zoomOpen, setZoomOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const programmaticScrollRef = useRef<number | null>(null);
  const pinchRef = useRef<{ startDist: number; startScale: number } | null>(null);
  const panRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    pinchRef.current = null;
    panRef.current = null;
  }, []);

  useEffect(() => {
    resetZoom();
  }, [activeIndex, zoomOpen, resetZoom]);

  // Keep carousel scroll position synced when controlled externally (e.g. from detail sheet pills)
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !el.clientWidth || controlledIndex === undefined) return;
    const targetLeft = controlledIndex * el.clientWidth;
    if (Math.abs(el.scrollLeft - targetLeft) > 8) {
      if (programmaticScrollRef.current) {
        window.clearTimeout(programmaticScrollRef.current);
      }
      // Temporarily ignore onScroll during smooth jump so it cannot bounce activeIndex back to 0
      programmaticScrollRef.current = window.setTimeout(() => {
        programmaticScrollRef.current = null;
      }, 450);
      el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [controlledIndex]);

  useEffect(() => {
    return () => {
      if (programmaticScrollRef.current) {
        window.clearTimeout(programmaticScrollRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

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
      if (programmaticScrollRef.current) {
        window.clearTimeout(programmaticScrollRef.current);
      }
      programmaticScrollRef.current = window.setTimeout(() => {
        programmaticScrollRef.current = null;
      }, 450);
      trackRef.current.scrollTo({
        left: clamped * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    if (programmaticScrollRef.current !== null) return;
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  const handleLightboxTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      panRef.current = null;
      pinchRef.current = {
        startDist: getTouchDistance(e.touches[0], e.touches[1]),
        startScale: scale,
      };
      return;
    }

    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (scale > 1.05) {
          resetZoom();
        } else {
          setScale(DOUBLE_TAP_SCALE);
          setOffset({ x: 0, y: 0 });
        }
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1.02) {
        panRef.current = {
          startX: e.touches[0].clientX,
          startY: e.touches[0].clientY,
          originX: offset.x,
          originY: offset.y,
        };
      }
    }
  };

  const handleLightboxTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      if (pinchRef.current.startDist <= 0) return;
      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, pinchRef.current.startScale * (dist / pinchRef.current.startDist))
      );
      setScale(nextScale);
      if (nextScale <= 1.02) {
        setOffset({ x: 0, y: 0 });
      }
      return;
    }

    if (e.touches.length === 1 && panRef.current && scale > 1.02) {
      const dx = e.touches[0].clientX - panRef.current.startX;
      const dy = e.touches[0].clientY - panRef.current.startY;
      setOffset({
        x: panRef.current.originX + dx,
        y: panRef.current.originY + dy,
      });
    }
  };

  const handleLightboxTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
    if (e.touches.length === 0) {
      panRef.current = null;
      if (scale < 1.05) {
        resetZoom();
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/3.4] w-full overflow-hidden border-b border-border-soft bg-champagne/40 md:rounded-3xl md:border">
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
                src={optimizeImageUrl(img.url, 1000)}
                alt={img.alt || `${productName} ${idx + 1}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                onClick={() => setZoomOpen(true)}
                className="block h-full w-full object-cover object-top cursor-zoom-in"
              />
            </div>
          ))}
        </div>

        {/* Optional floating top controls (mobile Back / Share / Save) */}
        {overlayTop}

        {/* Bottom-left counter pill */}
        <span className="absolute left-3.5 bottom-9 md:bottom-4 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs tabular-nums">
          {activeIndex + 1}/{images.length} · {getProductImageLabel(current.alt, activeIndex, productName)}
        </span>

        {/* Desktop zoom trigger */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom product photo"
          className="hidden sm:inline-flex absolute right-3.5 bottom-4 z-10 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#1F1113] shadow-sm hover:bg-white cursor-pointer"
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
              className="hidden md:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[#1F1113] shadow-sm hover:bg-white cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => jumpTo(activeIndex + 1)}
              className="hidden md:flex absolute right-12 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[#1F1113] shadow-sm hover:bg-white cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </>
        )}
      </div>

      {/* Horizontal Angle Thumbnail Pills */}
      {!hideThumbnails && images.length > 1 && (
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
                  src={optimizeImageUrl(img.url, 120)}
                  alt={img.alt || `${productName} ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-9 rounded-lg object-cover object-top"
                />
                <span>{getProductImageLabel(img.alt, idx, productName)}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Pinch-to-Zoom Lightbox */}
      {zoomOpen && (
        <div
          data-allow-zoom="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 p-4 touch-none overflow-hidden select-none"
          onClick={() => {
            if (scale <= 1.05) setZoomOpen(false);
          }}
          onTouchStart={handleLightboxTouchStart}
          onTouchMove={handleLightboxTouchMove}
          onTouchEnd={handleLightboxTouchEnd}
          onTouchCancel={handleLightboxTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setZoomOpen(false);
            }}
            className="absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Close zoom"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>

          <img
            src={current.url}
            alt={current.alt || productName}
            draggable={false}
            onClick={(e) => e.stopPropagation()}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              transition: pinchRef.current || panRef.current ? 'none' : 'transform 180ms ease-out',
            }}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain will-change-transform"
          />

          <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white/90">
            {scale > 1.05 ? `${scale.toFixed(1)}× · Double-tap to reset` : 'Pinch or double-tap to zoom'}
          </span>

          {images.length > 1 && scale <= 1.05 && (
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
