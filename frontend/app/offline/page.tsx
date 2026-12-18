'use client';

import Link from 'next/link';
import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-sm rounded-3xl border border-border-soft bg-white p-8 space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ivory-deep text-maroon">
          <WifiOff className="h-6 w-6" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-3xl font-semibold text-charcoal tracking-tight">
          You&apos;re offline
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Fresh catalog updates need an internet connection. Saved pieces on your device remain viewable while you reconnect.
        </p>
        <div className="pt-2 flex flex-col gap-2.5">
          <Button size="lg" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.6} />
            Try again
          </Button>
          <Link href="/saved">
            <Button variant="outline" size="lg" className="w-full">
              View saved pieces
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
