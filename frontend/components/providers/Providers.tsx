'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/ui/Toast';
import { CatalogSyncWatcher } from './CatalogSyncWatcher';
import { OfflineBanner } from './OfflineBanner';
import { ServiceWorkerRegistrar } from './ServiceWorkerRegistrar';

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
