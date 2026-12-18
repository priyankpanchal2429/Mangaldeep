'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from './Button';

interface RouteErrorFallbackProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
}

/**
 * Shared branded recovery UI for App Router error boundaries.
 * Logs technical details for developers while presenting a safe message to users.
 */
export function RouteErrorFallback({
  error,
  reset,
  title = 'Something went wrong',
  description = 'We ran into an unexpected issue loading this page. Please try again.',
  homeHref = '/',
  homeLabel = 'Back to Home',
}: RouteErrorFallbackProps) {
  useEffect(() => {
    console.error('Route error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-8 text-center shadow-elevated space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8EAEB] text-danger">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-display text-3xl font-semibold text-charcoal">{title}</h2>
        <p className="text-sm text-ink-muted leading-relaxed">{description}</p>
        {error.digest && (
          <p className="font-mono text-[11px] text-ink-subtle">Reference: {error.digest}</p>
        )}
        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Button onClick={reset}>
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href={homeHref}>
            <Button variant="outline" className="w-full sm:w-auto">
              <Home className="h-4 w-4" />
              {homeLabel}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
