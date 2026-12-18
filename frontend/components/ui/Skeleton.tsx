'use client';

import React from 'react';
import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('rounded-xl bg-ivory-deep/90', className)} aria-hidden="true" />;
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-2.5">
      <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
      <div className="space-y-1.5 px-0.5">
        <Skeleton className="h-3.5 w-4/5 rounded-md" />
        <Skeleton className="h-3.5 w-20 rounded-md" />
      </div>
    </div>
  );
}
