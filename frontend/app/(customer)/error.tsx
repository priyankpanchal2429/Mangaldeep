'use client';

import { RouteErrorFallback } from '@/components/ui/RouteErrorFallback';

export default function CustomerError({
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
      title="Unable to load catalog page"
      description="Please check your connection and try again, or return to the Mangaldeep homepage."
      homeHref="/"
      homeLabel="Catalog Home"
    />
  );
}
