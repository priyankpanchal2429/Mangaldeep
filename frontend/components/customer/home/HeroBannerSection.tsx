'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Banner, HomepageSection } from '@/types';
import { Skeleton } from '@/components/ui';
import { optimizeImageUrl } from '@/lib/formatters';

interface HeroBannerSectionProps {
  section: HomepageSection;
  banners: Banner[];
  loading: boolean;
  companyName: string;
  fallbackDescription?: string;
  whatsappUrl: string;
}

interface StripCard {
  id: string;
  pill: string;
  title: string;
  subtitle?: string;
  ctaLabel: string;
  href: string;
  imageUrl?: string;
}

/**
 * Compact horizontally swipeable top card strip:
 * - Mobile: 1 card + peek (w-[78%])
 * - Tablet: 2 cards visible (sm:w-[47%])
 * - Desktop: 3 cards side-by-side (lg:w-[32%])
 * Pulls directly from MongoDB banners; falls back to 3 real collection links when empty.
 */
export function HeroBannerSection({
  section,
  banners,
  loading,
  companyName,
  fallbackDescription,
}: HeroBannerSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const cards: StripCard[] =
    banners.length > 0
      ? banners.map((b) => ({
          id: b.id,
          pill: 'New In',
          title: b.title,
          subtitle: b.description || undefined,
          ctaLabel: 'Shop Now',
          href: b.link || '/products',
          imageUrl: b.image.url,
        }))
      : [
          {
            id: 'fallback-featured',
            pill: 'Featured',
            title: section.title || 'Signature Collection',
            subtitle: section.subtitle || fallbackDescription || `Curated styles at ${companyName}`,
            ctaLabel: 'Explore',
            href: '/products?featured=true',
          },
          {
            id: 'fallback-new',
            pill: 'New Arrivals',
            title: 'Fresh Drops',
            subtitle: 'Latest festive & ethnic wear',
            ctaLabel: 'Explore',
            href: '/products?newArrival=true',
          },
          {
            id: 'fallback-popular',
            pill: 'Popular',
            title: 'Most Loved',
            subtitle: 'Customer favorite picks',
            ctaLabel: 'Explore',
            href: '/products?popular=true',
          },
        ];

  const scrollByCards = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, el.clientWidth * 0.72);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || cards.length <= 1) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    const idx = Math.max(0, Math.min(cards.length - 1, Math.round(ratio * (cards.length - 1))));
    if (idx !== activeIndex) setActiveIndex(idx);
  };

  const jumpToCard = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (!child) return;
    setActiveIndex(idx);
    el.scrollTo({ left: child.offsetLeft, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      {loading ? (
        <div className="flex gap-3 overflow-hidden">
          {[1, 2, 3].map((n) => (
            <Skeleton
              key={n}
              className="h-[155px] w-[78%] shrink-0 rounded-2xl sm:h-[175px] sm:w-[47%] lg:w-[32%]"
            />
          ))}
        </div>
      ) : (
        <div className="relative">
          <div
            ref={trackRef}
            onScroll={handleScroll}
            aria-label="Featured collections and offers"
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 no-scrollbar"
          >
            {cards.map((card, cardIdx) => (
              <div
                key={card.id}
                className="relative flex h-[155px] w-[78%] shrink-0 snap-start items-stretch overflow-hidden rounded-2xl border border-border-soft bg-champagne shadow-soft sm:h-[175px] sm:w-[47%] lg:w-[32%]"
              >
                <div
                  className={
                    card.imageUrl
                      ? 'relative z-10 flex w-[62%] flex-col justify-between p-4'
                      : 'relative z-10 flex w-full flex-col justify-between p-4'
                  }
                >
                  <div>
                    <span className="inline-flex w-fit items-center rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#C81E1E] shadow-2xs">
                      {card.pill}
                    </span>
                    <h2 className="mt-1.5 font-sans text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-charcoal line-clamp-2 sm:text-lg">
                      {card.title}
                    </h2>
                    {card.subtitle && (
                      <p className="mt-1 text-[11px] leading-snug text-ink-muted line-clamp-1">
                        {card.subtitle}
                      </p>
                    )}
                  </div>

                  <Link
                    href={card.href}
                    className="inline-flex h-8 w-fit items-center justify-center rounded-full bg-maroon px-4 text-[11px] font-bold text-white transition-colors duration-150 hover:bg-maroon-dark"
                  >
                    {card.ctaLabel}
                  </Link>
                </div>

                {card.imageUrl && (
                  <div className="relative w-[38%] overflow-hidden">
                    <img
                      src={optimizeImageUrl(card.imageUrl, 600)}
                      alt={card.title}
                      loading={cardIdx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={cardIdx === 0 ? 'high' : 'auto'}
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-champagne to-transparent" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {cards.length > 2 && (
            <>
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                className="hidden lg:flex absolute -left-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal shadow-sm transition-colors hover:bg-ivory-deep cursor-pointer"
                aria-label="Scroll banners left"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                className="hidden lg:flex absolute -right-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal shadow-sm transition-colors hover:bg-ivory-deep cursor-pointer"
                aria-label="Scroll banners right"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2} />
              </button>
            </>
          )}

          {cards.length > 1 && (
            <div className="mt-2.5 flex justify-center gap-1.5">
              {cards.map((card, i) => (
                <button
                  key={`${card.id}-dot`}
                  type="button"
                  onClick={() => jumpToCard(i)}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
                    i === activeIndex ? 'w-5 bg-maroon' : 'w-1.5 bg-border-strong'
                  }`}
                  aria-label={`Go to card ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
