'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/cn';

const PULL_THRESHOLD = 52;
const MAX_PULL_DISTANCE = 88;
const DAMPING = 0.58;
const MIN_SPIN_MS = 450;

function getScrollTop(): number {
  return Math.max(window.scrollY || 0, document.documentElement.scrollTop || 0, document.body.scrollTop || 0);
}

/**
 * Returns true if the touch target is inside an open modal/dialog
 * or a vertically scrollable nested container that isn't at scrollTop === 0.
 */
function shouldIgnoreTouchStart(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('[role="dialog"], [aria-modal="true"]')) return true;

  let el: Element | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const canScrollY =
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 2;
    if (canScrollY && el.scrollTop > 0) return true;
    el = el.parentElement;
  }
  return false;
}

/**
 * Reliable pull-to-refresh gesture shared by Customer and Admin PWAs:
 * - Sensitive threshold (~90px finger pull -> 52px visual) so quick pulls trigger reliably.
 * - Non-blocking SW update check (never hangs reload/refetch on slow mobile networks).
 * - Portaled centered indicator so nothing inside the page shell shifts or clips it.
 */
export function PullToRefresh() {
  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const startXRef = useRef<number | null>(null);
  const pullingRef = useRef(false);
  const refreshingRef = useRef(false);
  const pullYRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const resetGesture = () => {
      startYRef.current = null;
      startXRef.current = null;
      pullingRef.current = false;
      pullYRef.current = 0;
      setPullY(0);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (refreshingRef.current || e.touches.length !== 1) return;
      if (getScrollTop() > 2) return;
      if (shouldIgnoreTouchStart(e.target)) return;

      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
      pullingRef.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (refreshingRef.current || startYRef.current === null || startXRef.current === null) return;
      if (e.touches.length !== 1 || getScrollTop() > 2) {
        resetGesture();
        return;
      }

      const dy = e.touches[0].clientY - startYRef.current;
      const dx = Math.abs(e.touches[0].clientX - startXRef.current);

      if (!pullingRef.current) {
        if (dy <= 8 || dx > dy) return;
        pullingRef.current = true;
      }

      if (dy <= 0) {
        pullYRef.current = 0;
        setPullY(0);
        return;
      }

      const damped = Math.min(MAX_PULL_DISTANCE, dy * DAMPING);
      pullYRef.current = damped;
      setPullY(damped);

      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const finishPull = async () => {
      const triggered = pullingRef.current && pullYRef.current >= PULL_THRESHOLD;
      startYRef.current = null;
      startXRef.current = null;
      pullingRef.current = false;

      if (!triggered || refreshingRef.current) {
        pullYRef.current = 0;
        setPullY(0);
        return;
      }

      refreshingRef.current = true;
      setRefreshing(true);
      pullYRef.current = PULL_THRESHOLD;
      setPullY(PULL_THRESHOLD);

      // Fire-and-forget service worker update check so it never blocks refresh on slow networks
      if ('serviceWorker' in navigator) {
        void navigator.serviceWorker
          .getRegistration('/')
          .then((reg) => reg?.update())
          .catch(() => undefined);
      }

      // Admin route: hard reload so newly deployed UI changes always appear immediately
      if (window.location.pathname.startsWith('/admin')) {
        window.setTimeout(() => {
          window.location.reload();
        }, 250);
        return;
      }

      const startedAt = Date.now();
      try {
        await queryClient.invalidateQueries();
        await queryClient.refetchQueries({ type: 'active' });
      } finally {
        const elapsed = Date.now() - startedAt;
        const wait = Math.max(0, MIN_SPIN_MS - elapsed);
        window.setTimeout(() => {
          refreshingRef.current = false;
          setRefreshing(false);
          pullYRef.current = 0;
          setPullY(0);
        }, wait);
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', finishPull, { passive: true });
    document.addEventListener('touchcancel', finishPull, { passive: true });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', finishPull);
      document.removeEventListener('touchcancel', finishPull);
    };
  }, [queryClient]);

  if (!mounted) return null;

  const visible = pullY > 0 || refreshing;
  const ready = pullY >= PULL_THRESHOLD;
  const rotation = refreshing ? 0 : Math.round((pullY / PULL_THRESHOLD) * 240);

  return createPortal(
    <div
      aria-live="polite"
      aria-label={refreshing ? 'Refreshing content' : ready ? 'Release to refresh' : undefined}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[95] flex justify-center',
        visible ? 'opacity-100' : 'opacity-0'
      )}
      style={{
        transform: `translateY(${visible ? Math.max(-44, pullY - 38) : -56}px)`,
        transition: pullingRef.current
          ? 'none'
          : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease',
      }}
    >
      <div
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-full border bg-surface shadow-dock transition-colors',
          ready || refreshing ? 'border-maroon text-maroon' : 'border-border-soft text-ink-muted'
        )}
      >
        <RefreshCw
          className={cn('h-5 w-5', refreshing && 'animate-spin')}
          strokeWidth={2.2}
          style={refreshing ? undefined : { transform: `rotate(${rotation}deg)` }}
          aria-hidden="true"
        />
      </div>
    </div>,
    document.body
  );
}
