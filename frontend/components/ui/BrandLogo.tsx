import React from 'react';
import { cn } from '@/lib/cn';

interface BrandLogoProps {
  name?: string;
  tagline?: string;
  logoUrl?: string;
  /** 'default' for light/dark themed surfaces; 'inverse' for dark crimson panels (admin sidebar/login). */
  variant?: 'default' | 'inverse';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showTagline?: boolean;
}

/**
 * Geometric diya (auspicious lamp) emblem inspired by the name "Mangaldeep".
 * Crisp vector silhouette that stays razor sharp from 28px to 512px.
 */
function DiyaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Flame teardrop */}
      <path
        d="M20 7C20 7 14.5 13.4 14.5 17.6C14.5 20.6376 16.9624 23.1 20 23.1C23.0376 23.1 25.5 20.6376 25.5 17.6C25.5 13.4 20 7 20 7Z"
        fill="currentColor"
      />
      {/* Subtle inner glow cutout */}
      <path
        d="M20 13.4C20 13.4 17.7 16.2 17.7 18C17.7 19.2703 18.7297 20.3 20 20.3C21.2703 20.3 22.3 19.2703 22.3 18C22.3 16.2 20 13.4 20 13.4Z"
        fill="currentColor"
        opacity="0.28"
      />
      {/* Elegant crescent diya bowl */}
      <path
        d="M8.5 24.5C9.6 29.8 14.3 33 20 33C25.7 33 30.4 29.8 31.5 24.5H8.5Z"
        fill="currentColor"
      />
      {/* Delicate base highlight bar */}
      <rect x="14.5" y="26.5" width="11" height="1.6" rx="0.8" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

const SIZE_MAP = {
  sm: {
    badge: 'h-9 w-9 rounded-xl p-1',
    icon: 'h-6 w-6',
    word: 'text-[19px]',
    tagline: 'text-[9.5px]',
  },
  md: {
    badge: 'h-9 w-9 rounded-xl p-1',
    icon: 'h-6 w-6',
    word: 'text-[21px] sm:text-[23px]',
    tagline: 'text-[10px]',
  },
  lg: {
    badge: 'h-12 w-12 rounded-2xl p-1.5',
    icon: 'h-8 w-8',
    word: 'text-3xl',
    tagline: 'text-[11px]',
  },
};

/**
 * Single source of truth for Mangaldeep brand lockup (emblem + wordmark + tagline).
 * Uses leading-[1.18] with bottom padding so descenders ("g", "p") never clip.
 */
export function BrandLogo({
  name = 'mangaldeep',
  tagline = 'by Ankit Patel',
  logoUrl,
  variant = 'default',
  size = 'md',
  className,
  showTagline = true,
}: BrandLogoProps) {
  const s = SIZE_MAP[size];
  const inverse = variant === 'inverse';

  return (
    <span className={cn('inline-flex items-center gap-2.5 shrink-0', className)}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={name}
          className={cn(s.badge, 'object-cover border', inverse ? 'border-white/25' : 'border-border-soft')}
        />
      ) : (
        <span
          className={cn(
            'inline-flex shrink-0 items-center justify-center shadow-2xs',
            s.badge,
            inverse
              ? 'bg-white/15 text-white border border-white/20'
              : 'bg-maroon text-white'
          )}
        >
          <DiyaMark className={s.icon} />
        </span>
      )}

      <span className="inline-flex flex-col leading-none">
        <span
          className={cn(
            'block font-sans font-extrabold lowercase tracking-[-0.035em] leading-[1.18] pb-[1px] whitespace-nowrap',
            s.word,
            inverse ? 'text-white' : 'text-maroon'
          )}
        >
          {name}
        </span>
        {showTagline && tagline && (
          <span
            className={cn(
              'block text-right font-medium leading-tight tracking-[0.01em] whitespace-nowrap',
              s.tagline,
              inverse ? 'text-white/80' : 'text-ink-muted'
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
