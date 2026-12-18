'use client';

import { useEffect } from 'react';

/**
 * Registers the customer service worker with updateViaCache: 'none',
 * checks for updates on load and when returning to the app, and reloads once
 * when a new service worker takes control so deployed updates always appear.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') return;

    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);

    const handleControllerChange = () => {
      // Only reload when replacing an existing controller (never on first-ever visit)
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    let activeReg: ServiceWorkerRegistration | null = null;
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        activeReg = reg;
        void reg.update();
      })
      .catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && activeReg) {
        void activeReg.update();
      }
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible' && activeReg) {
        void activeReg.update();
      }
    }, 30_000);

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return null;
}
