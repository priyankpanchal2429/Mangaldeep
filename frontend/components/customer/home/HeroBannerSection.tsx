'use client';

import React, { useRef, useState } from 'react';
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
 * Swipeable rounded-3xl offer/hero banner carousel driven by real MongoDB banners:
 * Soft rose surface, white pill badge, bold left-aligned copy, crimson CTA, photo on right.
 */
export function HeroBannerSection({
  section,
  banners,
  loading,
  companyName,
  fallbackDescription,
}: HeroBannerSectionProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const jumpTo = (index: number) => {
    if (!banners.length) return;
    const clamped = (index + banners.length) % banners.length;
    setHeroIndex(clamped);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: clamped * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth || !banners.length) return;
    const idx = Math.max(0, Math.min(banners.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
    if (idx !== heroIndex) setHeroIndex(idx);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      {loading ? (
        <Skeleton className="h-[220px] w-full rounded-3xl sm:h-[320px]" />
      ) : banners.length > 0 ? (
        <div className="relative overflow-hidden rounded-3xl border border-border-soft bg-champagne shadow-soft">
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            aria-label="Featured offers"
            className="flex w-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
          >
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="flex min-h-[210px] w-full shrink-0 snap-start items-stretch sm:min-h-[300px] lg:min-h-[340px]"
              >
                <div className="relative z-10 flex w-[62%] flex-col justify-center p-5 sm:w-[55%] sm:p-10 lg:p-12">
                  <span className="mb-2.5 inline-flex w-fit items-center rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-maroon shadow-2xs sm:text-xs">
                    New In
                  </span>
                  <h1 className="font-sans text-[22px] font-extrabold leading-[1.12] tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-5xl">
                    {banner.title}
                  </h1>
                  {banner.description && (
                    <p className="mt-2 max-w-md line-clamp-2 text-[11px] leading-relaxed text-charcoal/75 sm:text-sm">
                      {banner.description}
                    </p>
                  )}
                  <div className="mt-4">
                    <Link
                      href={banner.link || '/products'}
                      className="inline-flex h-10 items-center justify-center rounded-full bg-maroon px-5 text-xs font-bold text-white transition-colors duration-150 hover:bg-maroon-dark sm:h-11 sm:px-6 sm:text-sm"
                    >
                      Shop Now
                    </Link>
                  </div>
                </div>

                <div className="relative w-[38%] overflow-hidden sm:w-[45%]">
                  <img
                    src={banner.image.url}
                    alt={banner.title}
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-champagne to-transparent sm:w-20" />
                </div>
              </div>
            ))}
          </div>

          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => jumpTo(heroIndex - 1)}
                className="hidden sm:flex absolute left-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-charcoal shadow-sm transition-colors hover:bg-white cursor-pointer"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={() => jumpTo(heroIndex + 1)}
                className="hidden sm:flex absolute right-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-charcoal shadow-sm transition-colors hover:bg-white cursor-pointer"
                aria-label="Next banner"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => jumpTo(i)}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
                      i === heroIndex ? 'w-5 bg-maroon' : 'w-1.5 bg-white/85'
                    }`}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-3xl border border-border-soft bg-champagne px-6 py-10 shadow-soft sm:py-14">
          <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-bold text-maroon shadow-2xs">
            New In • {companyName}
          </span>
          <h1 className="max-w-2xl font-sans text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-charcoal sm:text-5xl">
            {section.title}
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-charcoal/75">
            {section.subtitle || fallbackDescription}
          </p>
          <div className="pt-1 flex flex-wrap gap-2.5">
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-full bg-maroon px-6 text-xs font-bold text-white transition-colors hover:bg-maroon-dark sm:text-sm"
            >
              Shop Now
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
