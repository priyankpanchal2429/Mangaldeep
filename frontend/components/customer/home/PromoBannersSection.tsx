'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Banner } from '@/types';

export function PromoBannersSection({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {banners.map((banner) => (
          <Link
            key={banner.id}
            href={banner.link || '/products'}
            className="group relative overflow-hidden rounded-2xl border border-border-soft aspect-[16/9] flex flex-col justify-end p-6 sm:p-8"
          >
            <img
              src={banner.image.url}
              alt={banner.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-maroon-dark/90 via-maroon-dark/35 to-transparent" />
            <div className="relative z-10 text-ivory space-y-1.5 max-w-md">
              <h3 className="font-display text-3xl font-semibold leading-tight">{banner.title}</h3>
              {banner.description && (
                <p className="text-xs sm:text-sm text-ivory/85 line-clamp-2">{banner.description}</p>
              )}
              <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-gold-light">
                Explore <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
