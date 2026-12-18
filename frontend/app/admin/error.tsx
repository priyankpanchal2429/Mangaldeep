'use client';

import { RouteErrorFallback } from '@/components/ui/RouteErrorFallback';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback
      error={error}
      reset={reset}
      title="Admin view error"
      description="Something interrupted this dashboard panel. Your saved data is safe — please try again."
      homeHref="/admin"
      homeLabel="Dashboard"
    />
  );
}
