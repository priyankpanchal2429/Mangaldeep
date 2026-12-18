'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { Banner, HomepageSection } from '@/types';
import { Button, Skeleton } from '@/components/ui';

interface HeroBannerSectionProps {
  section: HomepageSection;
  banners: Banner[];
  loading: boolean;
  companyName: string;
  fallbackDescription?: string;
  whatsappUrl: string;
}

/**
 * Calm rounded editorial hero card matching the reference proportions.
 * No sparkles, no hue glows, crisp text legibility on left/bottom calm area.
 */
export function HeroBannerSection({
  section,
  banners,
  loading,
  companyName,
  fallbackDescription,
  whatsappUrl,
}: HeroBannerSectionProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const activeHero = banners[heroIndex % Math.max(1, banners.length)];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      {loading ? (
        <Skeleton className="h-[240px] sm:h-[360px] w-full rounded-3xl" />
      ) : activeHero ? (
        <div className="relative overflow-hidden rounded-3xl bg-ivory-deep border border-border-soft h-[240px] sm:h-[380px] lg:h-[420px]">
          <img
            src={activeHero.image.url}
            alt={activeHero.title}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/75 via-charcoal/35 to-transparent" />

          <div className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10 lg:p-14 max-w-lg">
            <span className="inline-flex w-fit items-center rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-charcoal mb-3">
              New in
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-[1.06] tracking-tight">
              {activeHero.title}
            </h1>
            {activeHero.description && (
              <p className="mt-2 text-xs sm:text-sm text-white/85 line-clamp-2 leading-relaxed">
                {activeHero.description}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href={activeHero.link || '/products'}>
                <Button size="lg" className="h-10 px-5 text-xs sm:text-sm">
                  Shop now
                </Button>
              </Link>
            </div>
          </div>

          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i === 0 ? banners.length - 1 : i - 1))}
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/85 text-charcoal items-center justify-center hover:bg-white transition-colors cursor-pointer"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i + 1) % banners.length)}
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/85 text-charcoal items-center justify-center hover:bg-white transition-colors cursor-pointer"
                aria-label="Next banner"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setHeroIndex(i)}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer ${
                      i === heroIndex % banners.length ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                    }`}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="rounded-3xl bg-ivory-deep border border-border-soft px-6 py-12 sm:py-16 text-center space-y-3">
          <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-[11px] font-medium text-maroon border border-border-soft">
            {companyName}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal tracking-tight max-w-2xl mx-auto leading-[1.08]">
            {section.title}
          </h1>
          <p className="text-sm text-ink-muted max-w-lg mx-auto">
            {section.subtitle || fallbackDescription}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <Link href="/products">
              <Button size="lg">Browse collection</Button>
            </Link>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="lg">
                <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
                WhatsApp
              </Button>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
