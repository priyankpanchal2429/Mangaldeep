'use client';

import React from 'react';
import { cn } from '@/lib/cn';
import { FieldWrapper, baseInputClass } from './FieldWrapper';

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
