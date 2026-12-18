'use client';

import React from 'react';

export const baseInputClass =
  'w-full rounded-lg border border-border-soft bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-ink-subtle transition-colors ' +
  'focus:border-maroon focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:bg-ivory-deep disabled:cursor-not-allowed';

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
}

export function FieldWrapper({ label, error, hint, required, htmlFor, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-semibold tracking-wide text-charcoal uppercase">
          {label}
          {required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && <p className="text-xs text-danger font-medium">{error}</p>}
    </div>
  );
}
