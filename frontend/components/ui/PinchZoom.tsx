'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface PinchZoomProps {
  children: React.ReactNode;
  minScale?: number;
  maxScale?: number;
  doubleTapScale?: number;
  step?: number;
  showControls?: boolean;
  className?: string;
}

interface TransformState {
  scale: number;
  x: number;
  y: number;
}

interface Point {
  x: number;
  y: number;
}

interface SafariGestureEvent extends Event {
  scale: number;
  clientX?: number;
  clientY?: number;
}

const getDistance = (t1: Touch, t2: Touch): number =>
  Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

const getMidpoint = (t1: Touch, t2: Touch, rect: DOMRect): Point => ({
  x: (t1.clientX + t2.clientX) / 2 - rect.left,
  y: (t1.clientY + t2.clientY) / 2 - rect.top,
});

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Root-fixed reusable PinchZoom wrapper:
 * - Mutates DOM transform directly during pinch/pan for 60–120fps (no full-page React re-renders).
 * - Handles both standard touch events AND iOS Safari gesturestart/gesturechange events.
 * - Uses visible viewport center (-rect.top + innerHeight / 2) for +/- button zoom.
 * - Portals the floating control pill to document.body so no ancestor transform traps it.
 */
export function PinchZoom({
  children,
  minScale = 1,
  maxScale = 4,
  doubleTapScale = 2,
  step = 0.5,
  showControls = true,
  className,
}: PinchZoomProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [scaleDisplay, setScaleDisplay] = useState(minScale);

  const transformRef = useRef<TransformState>({ scale: minScale, x: 0, y: 0 });
  const pinchRef = useRef<{ initialDistance: number; initialScale: number } | null>(null);
  const safariGestureRef = useRef<{ initialScale: number } | null>(null);
  const panRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    setMounted(true);
    return () => {
      document.documentElement.removeAttribute('data-pinch-zoomed');
    };
  }, []);

  const syncDom = useCallback(
    (next: TransformState) => {
      transformRef.current = next;
      const content = contentRef.current;
      const container = containerRef.current;
      const zoomed = next.scale > minScale + 0.01;

      if (content) {
        if (zoomed) {
          content.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
          content.style.transformOrigin = '0 0';
          content.style.willChange = 'transform';
        } else {
          content.style.transform = '';
          content.style.transformOrigin = '';
          content.style.willChange = '';
        }
      }

      if (container) {
        container.style.overflow = zoomed ? 'hidden' : 'visible';
        container.style.touchAction = zoomed ? 'none' : '';
      }

      if (zoomed) {
        document.documentElement.setAttribute('data-pinch-zoomed', 'true');
      } else {
        document.documentElement.removeAttribute('data-pinch-zoomed');
      }

      setScaleDisplay((prev) =>
        Math.round(prev * 100) === Math.round(next.scale * 100) ? prev : next.scale
      );
    },
    [minScale]
  );

  const clampOffset = useCallback((x: number, y: number, scale: number): Point => {
    const el = containerRef.current;
    const content = contentRef.current;
    if (!el || scale <= 1) return { x: 0, y: 0 };

    const viewW = el.clientWidth;
    const viewH = Math.max(el.clientHeight, window.innerHeight);
    const contentW = (content?.scrollWidth ?? viewW) * scale;
    const contentH = (content?.scrollHeight ?? viewH) * scale;

    const minX = Math.min(0, viewW - contentW);
    const minY = Math.min(0, viewH - contentH);
    return { x: clamp(x, minX, 0), y: clamp(y, minY, 0) };
  }, []);

  const applyZoom = useCallback(
    (nextScaleRaw: number, focalPoint?: Point) => {
      const prev = transformRef.current;
      const nextScale = clamp(nextScaleRaw, minScale, maxScale);

      if (nextScale <= minScale + 0.01) {
        syncDom({ scale: minScale, x: 0, y: 0 });
        return;
      }

      const el = containerRef.current;
      const rect = el?.getBoundingClientRect();
      // Always zoom around the currently visible center of the screen when no focal point is passed
      const origin: Point = focalPoint ?? {
        x: (rect?.width ?? window.innerWidth) / 2,
        y: rect ? Math.max(0, -rect.top + window.innerHeight / 2) : window.innerHeight / 2,
      };
      const ratio = nextScale / prev.scale;
      const clamped = clampOffset(
        origin.x - (origin.x - prev.x) * ratio,
        origin.y - (origin.y - prev.y) * ratio,
        nextScale
      );
      syncDom({ scale: nextScale, x: clamped.x, y: clamped.y });
    },
    [clampOffset, maxScale, minScale, syncDom]
  );

  const zoomIn = useCallback(() => applyZoom(transformRef.current.scale + step), [applyZoom, step]);
  const zoomOut = useCallback(() => applyZoom(transformRef.current.scale - step), [applyZoom, step]);
  const resetZoom = useCallback(() => syncDom({ scale: minScale, x: 0, y: 0 }), [minScale, syncDom]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[role="dialog"], [aria-modal="true"]')) return;

      if (e.touches.length === 2) {
        pinchRef.current = {
          initialDistance: getDistance(e.touches[0], e.touches[1]),
          initialScale: transformRef.current.scale,
        };
        panRef.current = null;
        return;
      }

      if (e.touches.length === 1) {
        const isInteractive = Boolean(target?.closest('a, button, input, select, textarea, label'));
        if (!isInteractive) {
          const now = Date.now();
          if (now - lastTapRef.current < 280) {
            const rect = el.getBoundingClientRect();
            applyZoom(
              transformRef.current.scale > minScale + 0.01 ? minScale : doubleTapScale,
              { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
            );
            lastTapRef.current = 0;
            return;
          }
          lastTapRef.current = now;
        }

        if (transformRef.current.scale > minScale + 0.01) {
          panRef.current = {
            startX: e.touches[0].clientX,
            startY: e.touches[0].clientY,
            originX: transformRef.current.x,
            originY: transformRef.current.y,
          };
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        if (e.cancelable) e.preventDefault();
        if (pinchRef.current.initialDistance <= 0) return;
        const rect = el.getBoundingClientRect();
        const nextScale =
          (getDistance(e.touches[0], e.touches[1]) / pinchRef.current.initialDistance) *
          pinchRef.current.initialScale;
        applyZoom(nextScale, getMidpoint(e.touches[0], e.touches[1], rect));
        return;
      }

      if (e.touches.length === 1 && panRef.current && transformRef.current.scale > minScale + 0.01) {
        if (e.cancelable) e.preventDefault();
        const clamped = clampOffset(
          panRef.current.originX + (e.touches[0].clientX - panRef.current.startX),
          panRef.current.originY + (e.touches[0].clientY - panRef.current.startY),
          transformRef.current.scale
        );
        syncDom({ scale: transformRef.current.scale, x: clamped.x, y: clamped.y });
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinchRef.current = null;
      if (e.touches.length === 0) panRef.current = null;
    };

    // iOS Safari native pinch gesture hooks
    const handleGestureStart = (raw: Event) => {
      const e = raw as SafariGestureEvent;
      if (e.cancelable) e.preventDefault();
      safariGestureRef.current = { initialScale: transformRef.current.scale };
    };

    const handleGestureChange = (raw: Event) => {
      const e = raw as SafariGestureEvent;
      if (e.cancelable) e.preventDefault();
      if (!safariGestureRef.current) return;
      const rect = el.getBoundingClientRect();
      const focal: Point =
        typeof e.clientX === 'number' && typeof e.clientY === 'number'
          ? { x: e.clientX - rect.left, y: e.clientY - rect.top }
          : { x: rect.width / 2, y: Math.max(0, -rect.top + window.innerHeight / 2) };
      applyZoom(safariGestureRef.current.initialScale * (e.scale || 1), focal);
    };

    const handleGestureEnd = () => {
      safariGestureRef.current = null;
    };

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      applyZoom(transformRef.current.scale * (1 - e.deltaY * 0.005), {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    el.addEventListener('gesturestart', handleGestureStart, { passive: false });
    el.addEventListener('gesturechange', handleGestureChange, { passive: false });
    el.addEventListener('gestureend', handleGestureEnd, { passive: true });
    el.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
      el.removeEventListener('gesturestart', handleGestureStart);
      el.removeEventListener('gesturechange', handleGestureChange);
      el.removeEventListener('gestureend', handleGestureEnd);
      el.removeEventListener('wheel', handleWheel);
    };
  }, [applyZoom, clampOffset, doubleTapScale, minScale, syncDom]);

  const isZoomed = scaleDisplay > minScale + 0.01;

  const controls =
    mounted && showControls
      ? createPortal(
          <div
            className="fixed bottom-20 right-4 z-30 flex items-center gap-0.5 rounded-full border border-border-soft bg-surface/95 p-1 text-charcoal shadow-dock backdrop-blur-md md:bottom-6 md:right-6"
            role="group"
            aria-label="Zoom controls"
          >
            <button
              type="button"
              onClick={zoomOut}
              disabled={scaleDisplay <= minScale + 0.01}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-ivory-deep disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={resetZoom}
              disabled={!isZoomed}
              aria-label="Reset zoom"
              className="flex h-8 min-w-[46px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums transition-colors hover:bg-ivory-deep disabled:opacity-65 cursor-pointer disabled:cursor-default"
            >
              {Math.round(scaleDisplay * 100)}%
            </button>

            <button
              type="button"
              onClick={zoomIn}
              disabled={scaleDisplay >= maxScale - 0.01}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-ivory-deep disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={cn('relative w-full', className)}>
      <div ref={containerRef} className="w-full overflow-visible">
        <div ref={contentRef}>{children}</div>
      </div>
      {controls}
    </div>
  );
}
