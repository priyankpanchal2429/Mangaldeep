'use client';

import React from 'react';
import Link from 'next/link';
import { Banner } from '@/types';
import { optimizeImageUrl } from '@/lib/formatters';

export function PromoBannersSection({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-4 sm:py-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((banner) => (
          <Link
            key={banner.id}
            href={banner.link || '/products'}
            className="group relative overflow-hidden rounded-3xl border border-border-soft bg-ivory-deep aspect-[16/9] flex flex-col justify-end p-5 sm:p-7"
          >
            <img
              src={optimizeImageUrl(banner.image.url, 800)}
              alt={banner.title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-transparent" />
            <div className="relative z-10 text-white space-y-1 max-w-md">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                {banner.title}
              </h3>
              {banner.description && (
                <p className="text-xs sm:text-sm text-white/85 line-clamp-2">{banner.description}</p>
              )}
              <span className="inline-block pt-1 text-xs font-medium text-gold-light">
                Explore collection
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
