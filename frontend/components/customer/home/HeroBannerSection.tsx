'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Banner, HomepageSection } from '@/types';
import { Skeleton } from '@/components/ui';

interface HeroBannerSectionProps {
  section: HomepageSection;
  banners: Banner[];
  loading: boolean;
  companyName: string;
  fallbackDescription?: string;
  whatsappUrl: string;
}

/**
 * Exact reference-style hero banner:
 * Soft sage (#E2EBE6) rounded-2xl card, crisp left-aligned dark text,
 * white "New In" badge, dark forest green "Shop Now" button, photo on right.
 */
export function HeroBannerSection({
  section,
  banners,
  loading,
  companyName,
  fallbackDescription,
}: HeroBannerSectionProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const activeHero = banners[heroIndex % Math.max(1, banners.length)];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      {loading ? (
        <Skeleton className="h-[220px] sm:h-[320px] w-full rounded-2xl" />
      ) : activeHero ? (
        <div className="relative overflow-hidden rounded-2xl bg-[#E2EBE6] min-h-[210px] sm:min-h-[300px] lg:min-h-[340px] flex items-stretch">
          {/* Left Copy Column */}
          <div className="relative z-10 flex flex-col justify-center p-5 sm:p-10 lg:p-12 w-[62%] sm:w-[55%]">
            <span className="inline-flex w-fit items-center rounded-full bg-white px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-charcoal mb-2.5">
              New In
            </span>
            <h1 className="font-sans text-[22px] sm:text-4xl lg:text-5xl font-bold text-charcoal leading-[1.12] tracking-[-0.03em]">
              {activeHero.title}
            </h1>
            {activeHero.description && (
              <p className="mt-2 text-[11px] sm:text-sm text-charcoal/75 line-clamp-2 leading-relaxed max-w-md">
                {activeHero.description}
              </p>
            )}
            <div className="mt-4">
              <Link
                href={activeHero.link || '/products'}
                className="inline-flex h-9 sm:h-11 items-center justify-center rounded-xl bg-maroon px-5 text-xs sm:text-sm font-semibold text-white hover:bg-maroon-dark transition-colors duration-150"
              >
                Shop Now
              </Link>
            </div>
          </div>

          {/* Right Framed Photo */}
          <div className="relative w-[38%] sm:w-[45%] overflow-hidden">
            <img
              src={activeHero.image.url}
              alt={activeHero.title}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#E2EBE6] to-transparent" />
          </div>

          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i === 0 ? banners.length - 1 : i - 1))}
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/90 text-charcoal items-center justify-center hover:bg-white transition-colors cursor-pointer z-20"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i + 1) % banners.length)}
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/90 text-charcoal items-center justify-center hover:bg-white transition-colors cursor-pointer z-20"
                aria-label="Next banner"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setHeroIndex(i)}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
                      i === heroIndex % banners.length ? 'w-5 bg-maroon' : 'w-1.5 bg-white/80'
                    }`}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#E2EBE6] px-6 py-10 sm:py-14 flex flex-col items-start gap-3">
          <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-charcoal">
            New In • {companyName}
          </span>
          <h1 className="font-sans text-3xl sm:text-5xl font-bold text-charcoal tracking-[-0.03em] max-w-2xl leading-[1.08]">
            {section.title}
          </h1>
          <p className="text-sm text-charcoal/75 max-w-lg leading-relaxed">
            {section.subtitle || fallbackDescription}
          </p>
          <div className="pt-1 flex flex-wrap gap-2.5">
            <Link
              href="/products"
              className="inline-flex h-10 sm:h-11 items-center justify-center rounded-xl bg-maroon px-6 text-xs sm:text-sm font-semibold text-white hover:bg-maroon-dark transition-colors"
            >
              Shop Now
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
