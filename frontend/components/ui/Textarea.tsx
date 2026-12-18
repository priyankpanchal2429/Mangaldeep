'use client';

import React from 'react';
import { cn } from '@/lib/cn';
import { FieldWrapper, baseInputClass } from './FieldWrapper';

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
