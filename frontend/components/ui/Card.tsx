'use client';

import React from 'react';
import { cn } from '@/lib/cn';

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('rounded-2xl border border-border-soft bg-surface shadow-soft', className)}>
      {children}
    </div>
  );
}
