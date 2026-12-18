'use client';

import React from 'react';
import { cn } from '@/lib/formatters';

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

const baseInputClass =
  'w-full rounded-lg border border-border-soft bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-ink-subtle transition-colors ' +
  'focus:border-maroon focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:bg-ivory-deep disabled:cursor-not-allowed';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, required, id, ...props }, ref) => (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={id}>
      <input
        ref={ref}
        id={id}
        required={required}
        className={cn(baseInputClass, 'h-10', error && 'border-danger focus:border-danger', className)}
        {...props}
      />
    </FieldWrapper>
  )
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, required, id, ...props }, ref) => (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={id}>
      <textarea
        ref={ref}
        id={id}
        required={required}
        className={cn(baseInputClass, 'min-h-[96px] resize-y', error && 'border-danger focus:border-danger', className)}
        {...props}
      />
    </FieldWrapper>
  )
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, required, id, children, ...props }, ref) => (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={id}>
      <select
        ref={ref}
        id={id}
        required={required}
        className={cn(baseInputClass, 'h-10 pr-8', error && 'border-danger focus:border-danger', className)}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  )
);
Select.displayName = 'Select';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex items-center justify-between gap-4 w-full text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
      )}
    >
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-sm font-medium text-charcoal">{label}</span>}
          {description && <span className="block text-xs text-ink-muted mt-0.5">{description}</span>}
        </span>
      )}
      <span
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors',
          checked ? 'bg-maroon border-maroon' : 'bg-border-soft border-border-strong'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </span>
    </button>
  );
}
