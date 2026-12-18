'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/cn';

const PULL_THRESHOLD = 68;
const MAX_PULL_DISTANCE = 96;
const MIN_SPIN_MS = 450;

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
 * Native-feeling pull-to-refresh gesture shared by Customer and Admin PWAs.
 * No buttons — users simply pull down from the top of the page to refetch active queries.
 */
export function PullToRefresh() {
  const queryClient = useQueryClient();
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const startXRef = useRef<number | null>(null);
  const pullingRef = useRef(false);
  const refreshingRef = useRef(false);
  const pullYRef = useRef(0);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (refreshingRef.current || e.touches.length !== 1) return;
      if (document.documentElement.getAttribute('data-pinch-zoomed') === 'true') return;
      if (window.scrollY > 0) return;
      if (shouldIgnoreTouchStart(e.target)) return;

      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
      pullingRef.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (refreshingRef.current || startYRef.current === null || startXRef.current === null) return;
      if (e.touches.length !== 1) {
        startYRef.current = null;
        startXRef.current = null;
        pullingRef.current = false;
        pullYRef.current = 0;
        setPullY(0);
        return;
      }
      if (window.scrollY > 0) {
        startYRef.current = null;
        startXRef.current = null;
        pullingRef.current = false;
        pullYRef.current = 0;
        setPullY(0);
        return;
      }

      const dy = e.touches[0].clientY - startYRef.current;
      const dx = Math.abs(e.touches[0].clientX - startXRef.current);

      // Ignore upward scrolls or primarily horizontal carousel swipes
      if (!pullingRef.current) {
        if (dy <= 10 || dx > dy) return;
        pullingRef.current = true;
      }

      if (dy <= 0) {
        pullYRef.current = 0;
        setPullY(0);
        return;
      }

      // Rubber-band resistance curve
      const damped = Math.min(MAX_PULL_DISTANCE, dy * 0.5);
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

      const startedAt = Date.now();
      try {
        // Also check for a newer deployed service worker while refreshing live API data
        if ('serviceWorker' in navigator) {
          await navigator.serviceWorker
            .getRegistration('/')
            .then((reg) => reg?.update())
            .catch(() => undefined);
        }

        // On /admin, pulling down also reloads the page so newly deployed UI changes always appear
        if (window.location.pathname.startsWith('/admin')) {
          window.location.reload();
          return;
        }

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

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', finishPull, { passive: true });
    window.addEventListener('touchcancel', finishPull, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', finishPull);
      window.removeEventListener('touchcancel', finishPull);
    };
  }, [queryClient]);

  const visible = pullY > 0 || refreshing;
  const ready = pullY >= PULL_THRESHOLD;
  const rotation = refreshing ? 0 : Math.round((pullY / PULL_THRESHOLD) * 240);

  return (
    <div
      aria-live="polite"
      aria-label={refreshing ? 'Refreshing content' : ready ? 'Release to refresh' : undefined}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[80] flex justify-center',
        visible ? 'opacity-100' : 'opacity-0'
      )}
      style={{
        transform: `translateY(${visible ? Math.max(-44, pullY - 44) : -56}px)`,
        transition: pullingRef.current
          ? 'none'
          : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease',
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
    </div>
  );
}
