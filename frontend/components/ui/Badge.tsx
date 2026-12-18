'use client';

import React from 'react';
import { cn } from '@/lib/cn';

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
        className
      )}
    >
      {children}
    </span>
  );
}
