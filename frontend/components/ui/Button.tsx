'use client';

import React from 'react';
import { cn } from '@/lib/cn';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold' | 'whatsapp';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-maroon text-white hover:bg-maroon-dark border border-maroon',
  secondary: 'bg-ivory-deep text-charcoal hover:bg-champagne border border-border-soft',
  outline: 'bg-surface text-charcoal border border-border-strong hover:bg-ivory-deep',
  ghost: 'bg-transparent text-charcoal hover:bg-ivory-deep border border-transparent',
  danger: 'bg-danger text-white hover:bg-maroon-dark border border-danger',
  gold: 'bg-gold text-white hover:bg-gold-dark border border-gold',
  whatsapp: 'bg-maroon text-white hover:bg-maroon-dark border border-maroon',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-full',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-sm font-medium gap-2 rounded-full',
  icon: 'h-10 w-10 p-0 rounded-full justify-center',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', loading = false, disabled, children, type = 'button', ...props },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium cursor-pointer whitespace-nowrap',
        'transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon/40 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
);
Button.displayName = 'Button';
