'use client';

import Link from 'next/link';
import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md rounded-2xl border border-border-soft bg-white p-8 shadow-elevated space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-champagne text-maroon">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="font-display text-4xl font-semibold text-maroon">You&apos;re Offline</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Fresh catalog updates require an internet connection. Previously viewed items may still be accessible once you reconnect.
        </p>
        <div className="pt-2 flex flex-col gap-2.5">
          <Button size="lg" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline" size="lg" className="w-full">
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
