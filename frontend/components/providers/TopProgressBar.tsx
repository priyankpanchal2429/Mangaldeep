'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useIsFetching } from '@tanstack/react-query';
import { cn } from '@/lib/cn';

/**
 * Thin crimson shimmer bar across the very top edge during route switches
 * or fetches that take longer than 180ms (prevents rapid flicker on fast responses).
 */
export function TopProgressBar() {
  const pathname = usePathname();
  const isFetching = useIsFetching() > 0;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!isFetching) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isFetching]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2.5px] overflow-hidden transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div className="md-progress-bar h-full w-full bg-gradient-to-r from-transparent via-maroon to-transparent" />
    </div>
  );
}
