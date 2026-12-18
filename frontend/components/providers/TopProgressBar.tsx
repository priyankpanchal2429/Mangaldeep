'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useIsFetching } from '@tanstack/react-query';
import { cn } from '@/lib/cn';

/**
 * Thin crimson shimmer bar across the very top edge on every route switch
 * and whenever active queries are loading or refreshing (customer & admin).
 */
export function TopProgressBar() {
  const pathname = usePathname();
  const isFetching = useIsFetching() > 0;
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setNavigating(true);
    const timer = window.setTimeout(() => {
      setNavigating(false);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const active = isFetching || navigating;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2.5px] overflow-hidden transition-opacity duration-200',
        active ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div className="md-progress-bar h-full w-full bg-gradient-to-r from-transparent via-maroon to-transparent" />
    </div>
  );
}
