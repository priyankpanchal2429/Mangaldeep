'use client';

import React from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { cn } from '@/lib/cn';

/**
 * Thin crimson shimmer bar across the very top edge whenever active queries
 * are loading or refreshing (customer & admin).
 */
export function TopProgressBar() {
  const isFetching = useIsFetching() > 0;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2.5px] overflow-hidden transition-opacity duration-200',
        isFetching ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div className="md-progress-bar h-full w-full bg-gradient-to-r from-transparent via-maroon to-transparent" />
    </div>
  );
}
