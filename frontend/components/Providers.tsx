'use client';

import React, { useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ToastProvider } from './ui/Toast';
import { apiClient } from '@/lib/apiClient';
import { QUERY_KEYS } from '@/lib/constants';
import { WifiOff } from 'lucide-react';

/**
 * Automatically invalidates cached catalog queries whenever the backend CatalogMeta version bumps,
 * so customers never need to reinstall the PWA to see admin changes.
 */
function CatalogSyncWatcher() {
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

    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
    };
  }, [queryClient]);

  return null;
}

function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="fixed top-0 inset-x-0 z-[80] flex items-center justify-center gap-2 bg-charcoal text-ivory px-4 py-2 text-xs font-medium"
    >
      <WifiOff className="h-3.5 w-3.5 text-gold-light" />
      <span>You are offline. Showing saved catalog content where available.</span>
    </div>
  );
}

function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') return;

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
      console.warn('Service worker registration skipped:', err);
    });
  }, []);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            retry: 1,
            refetchOnWindowFocus: true,
            refetchOnReconnect: true,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <OfflineBanner />
        <CatalogSyncWatcher />
        <ServiceWorkerRegistrar />
        {children}
      </ToastProvider>
    </QueryClientProvider>
  );
}
