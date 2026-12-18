'use client';

import React from 'react';
import { cn } from '@/lib/cn';
import { FieldWrapper, baseInputClass } from './FieldWrapper';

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
