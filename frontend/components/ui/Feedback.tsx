'use client';

import React from 'react';
import { cn } from '@/lib/formatters';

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

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-champagne/80', className)} aria-hidden="true" />;
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-border-soft bg-white overflow-hidden">
      <Skeleton className="aspect-[3/4] w-full rounded-none" />
      <div className="p-3.5 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-4/5" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-border-strong bg-ivory-deep/50 px-6 py-14">
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-champagne text-maroon">
          {icon}
        </div>
      )}
      <h3 className="font-display text-2xl font-semibold text-charcoal">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-muted leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('rounded-2xl border border-border-soft bg-white shadow-soft', className)}>
      {children}
    </div>
  );
}
