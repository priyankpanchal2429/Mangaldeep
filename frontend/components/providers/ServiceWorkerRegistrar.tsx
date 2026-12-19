'use client';

import { useEffect } from 'react';

/**
 * Registers the customer service worker with updateViaCache: 'none' and checks
 * for updates on load and when returning to the app.
 *
 * Intentionally does NOT force window.location.reload() mid-session on
 * controllerchange, which caused unexpected full-page flickers. Updates apply
 * cleanly on next navigation or manual pull-to-refresh.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') return;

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

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return null;
}
