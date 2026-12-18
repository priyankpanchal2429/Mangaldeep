'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle, Sparkles } from 'lucide-react';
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
    <section className="relative overflow-hidden bg-maroon-dark">
      {loading ? (
        <Skeleton className="h-[420px] sm:h-[520px] w-full rounded-none bg-maroon/40" />
      ) : activeHero ? (
        <div className="relative h-[440px] sm:h-[540px] w-full">
          <img
            src={activeHero.image.url}
            alt={activeHero.title}
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon-dark/90 via-maroon-dark/40 to-transparent" />
          <div className="absolute inset-0 mx-auto max-w-7xl px-4 sm:px-6 flex flex-col justify-end pb-12 sm:pb-16">
            <div className="max-w-xl space-y-3 text-ivory">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-maroon-dark/60 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-gold-light">
                <Sparkles className="h-3 w-3" /> {companyName}
              </span>
              <h1 className="font-display text-4xl sm:text-6xl font-semibold leading-[1.05]">
                {activeHero.title}
              </h1>
              {activeHero.description && (
                <p className="text-sm sm:text-base text-ivory/85 leading-relaxed">
                  {activeHero.description}
                </p>
              )}
              <div className="pt-2 flex flex-wrap gap-3">
                <Link href={activeHero.link || '/products'}>
                  <Button variant="gold" size="lg" className="rounded-full">
                    Explore Collection <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full border-ivory/50 text-ivory hover:bg-white/10"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Inquiry
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i === 0 ? banners.length - 1 : i - 1))}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/35 cursor-pointer"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i + 1) % banners.length)}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/35 cursor-pointer"
                aria-label="Next banner"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-5 right-6 flex gap-1.5">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setHeroIndex(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === heroIndex % banners.length ? 'w-6 bg-gold-light' : 'w-2 bg-white/40'
                    }`}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 sm:py-28 text-center text-ivory space-y-4">
          <p className="text-xs uppercase tracking-[0.28em] text-gold-light">
            {companyName} • Digital Catalog
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold max-w-3xl mx-auto leading-tight">
            {section.title}
          </h1>
          <p className="text-sm sm:text-base text-ivory/80 max-w-xl mx-auto">
            {section.subtitle || fallbackDescription}
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <Link href="/products">
              <Button variant="gold" size="lg" className="rounded-full">
                Browse Catalog <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="whatsapp" size="lg" className="rounded-full">
                <MessageCircle className="h-4 w-4" /> Inquire on WhatsApp
              </Button>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
