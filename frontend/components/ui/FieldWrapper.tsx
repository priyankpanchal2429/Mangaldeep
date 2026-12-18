'use client';

import React from 'react';

export const baseInputClass =
  'w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-ink-subtle ' +
  'transition-[border-color,box-shadow] duration-150 focus:border-maroon focus:outline-none focus:ring-2 focus:ring-maroon/15 ' +
  'disabled:bg-ivory-deep disabled:cursor-not-allowed';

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
        <label htmlFor={htmlFor} className="block text-xs font-medium text-charcoal">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && <p className="text-xs text-danger font-medium">{error}</p>}
    </div>
  );
}
