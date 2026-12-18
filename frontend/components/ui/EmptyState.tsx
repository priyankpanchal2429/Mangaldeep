'use client';

import React from 'react';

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
