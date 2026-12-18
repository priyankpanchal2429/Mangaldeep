'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import { QUERY_KEYS } from '@/lib/constants';

/**
 * Invalidates cached catalog queries whenever the backend CatalogMeta version bumps,
 * so customers never need to reinstall the PWA to see admin changes.
 */
export function CatalogSyncWatcher() {
  const queryClient = useQueryClient();
  const lastVersionRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    const checkVersion = async () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return;
      try {
        const res = await apiClient.get<{ version: number; updatedAt: string }>('/catalog/version');
        if (!active) return;
        const nextVersion = res.data.version;
        if (lastVersionRef.current !== null && nextVersion !== lastVersionRef.current) {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.settings }),
            queryClient.invalidateQueries({ queryKey: ['products'] }),
            queryClient.invalidateQueries({ queryKey: ['product'] }),
            queryClient.invalidateQueries({ queryKey: ['categories'] }),
            queryClient.invalidateQueries({ queryKey: ['banners'] }),
          ]);
        }
        lastVersionRef.current = nextVersion;
      } catch {
        // Silent retry on next interval / focus event
      }
    };

    void checkVersion();
    const interval = window.setInterval(checkVersion, 20000);
    const onFocus = () => void checkVersion();
    const onOnline = () => void checkVersion();
    const onPageShow = (event: PageTransitionEvent) => {
      // Handle browser back/forward cache (bfcache) restoration immediately
      if (event.persisted) {
        void queryClient.refetchQueries({ type: 'active' });
        void checkVersion();
      }
    };
    const onPopState = () => {
      void queryClient.refetchQueries({ type: 'active' });
    };

    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('popstate', onPopState);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('popstate', onPopState);
    };
  }, [queryClient]);

  return null;
}
