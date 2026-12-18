'use client';

import { useEffect } from 'react';

function isZoomAllowed(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('[data-allow-zoom="true"]'));
}

/**
 * Globally blocks page-level pinch-to-zoom, Ctrl/Cmd + wheel zoom, and
 * Ctrl/Cmd + (+/-) keyboard zoom across both Customer and Admin apps
 * (including iOS Safari, which ignores viewport user-scalable=no).
 *
 * Elements marked with data-allow-zoom="true" (such as the fullscreen product
 * photo lightbox) keep their own zoom gesture working cleanly.
 */
export function ZoomLock() {
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1 && !isZoomAllowed(e.target)) {
        if (e.cancelable) e.preventDefault();
      }
    };

    const handleGesture = (e: Event) => {
      if (!isZoomAllowed(e.target) && e.cancelable) {
        e.preventDefault();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if ((e.ctrlKey || e.metaKey) && !isZoomAllowed(e.target)) {
        if (e.cancelable) e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('gesturestart', handleGesture, { passive: false });
    document.addEventListener('gesturechange', handleGesture, { passive: false });
    document.addEventListener('gestureend', handleGesture, { passive: false });
    document.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('keydown', handleKeyDown, { passive: false });

    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('gesturestart', handleGesture);
      document.removeEventListener('gesturechange', handleGesture);
      document.removeEventListener('gestureend', handleGesture);
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}
