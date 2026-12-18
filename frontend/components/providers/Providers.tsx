'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/ui/Toast';
import { ThemeProvider } from './ThemeProvider';
import { CatalogSyncWatcher } from './CatalogSyncWatcher';
import { OfflineBanner } from './OfflineBanner';
import { ServiceWorkerRegistrar } from './ServiceWorkerRegistrar';
import { TopProgressBar } from './TopProgressBar';
import { ZoomLock } from './ZoomLock';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 0,
            gcTime: 5 * 60_000,
            retry: 1,
            refetchOnMount: 'always',
            refetchOnWindowFocus: 'always',
            refetchOnReconnect: 'always',
          },
        },
      })
  );

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <OfflineBanner />
          <TopProgressBar />
          <ZoomLock />
          <CatalogSyncWatcher />
          <ServiceWorkerRegistrar />
          {children}
        </ToastProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
