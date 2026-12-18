'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle, Sparkles } from 'lucide-react';
import { useSettings } from '@/features/settings/hooks';
import { useCategories } from '@/features/categories/hooks';
import { useBanners } from '@/features/banners/hooks';
import { useProducts } from '@/features/products/hooks';
import { ProductCard } from '@/components/customer/ProductCard';
import { ProductCardSkeleton, Skeleton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { buildGeneralWhatsappUrl } from '@/lib/formatters';
import { DEFAULT_BRAND_NAME, DEFAULT_WHATSAPP } from '@/lib/constants';
import { HomepageSection } from '@/types';

export default function CustomerHomePage() {
  const { data: settings } = useSettings();
  const { data: categories = [], isLoading: loadingCats } = useCategories(false);
  const { data: heroBanners = [], isLoading: loadingHero } = useBanners('hero', false);
  const { data: promoBanners = [] } = useBanners('promo', false);

  const { data: featuredData, isLoading: loadingFeatured } = useProducts({ featured: true, limit: 8 });
  const { data: newData, isLoading: loadingNew } = useProducts({ newArrival: true, limit: 8 });
  const { data: popularData, isLoading: loadingPopular } = useProducts({ popular: true, limit: 8 });

  const [heroIndex, setHeroIndex] = useState(0);

  const showPrices = settings?.showPrices ?? true;
  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const whatsappUrl = buildGeneralWhatsappUrl(settings?.whatsappNumber || DEFAULT_WHATSAPP, companyName);

  const orderedSections: HomepageSection[] = useMemo(() => {
    const raw = settings?.homepageSections ?? [
      { key: 'hero', label: 'Hero', title: 'Timeless Indian Heritage', subtitle: 'Curated traditional wear for celebrations.', enabled: true, displayOrder: 1 },
      { key: 'categories', label: 'Categories', title: 'Shop by Category', subtitle: 'Explore handcrafted silhouettes across every occasion.', enabled: true, displayOrder: 2 },
      { key: 'featured', label: 'Featured', title: 'Featured Collections', subtitle: 'Signature pieces curated by Mangaldeep.', enabled: true, displayOrder: 3 },
      { key: 'promo_banners', label: 'Promos', title: 'Seasonal Highlights', subtitle: '', enabled: true, displayOrder: 4 },
      { key: 'new_arrivals', label: 'New Arrivals', title: 'New Arrivals', subtitle: 'Fresh additions to our showroom catalog.', enabled: true, displayOrder: 5 },
      { key: 'popular', label: 'Popular', title: 'Most Loved Pieces', subtitle: 'Customer favorites across weddings and festivities.', enabled: true, displayOrder: 6 },
    ];
    return [...raw].filter((s) => s.enabled).sort((a, b) => a.displayOrder - b.displayOrder);
  }, [settings]);

  const activeHero = heroBanners[heroIndex % Math.max(1, heroBanners.length)];

  const renderSection = (section: HomepageSection) => {
    switch (section.key) {
      case 'hero':
        return (
          <section key={section.key} className="relative overflow-hidden bg-maroon-dark">
            {loadingHero ? (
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
                          Explore Collection
                          <ArrowRight className="h-4 w-4" />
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

                {heroBanners.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setHeroIndex((i) => (i === 0 ? heroBanners.length - 1 : i - 1))}
                      className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/35 cursor-pointer"
                      aria-label="Previous banner"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroIndex((i) => (i + 1) % heroBanners.length)}
                      className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/35 cursor-pointer"
                      aria-label="Next banner"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div className="absolute bottom-5 right-6 flex gap-1.5">
                      {heroBanners.map((b, i) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setHeroIndex(i)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            i === heroIndex % heroBanners.length ? 'w-6 bg-gold-light' : 'w-2 bg-white/40'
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
                  {section.subtitle || settings?.description}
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

      case 'categories':
        return (
          <section key={section.key} className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
            <div className="flex items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-sm text-ink-muted mt-1">{section.subtitle}</p>
                )}
              </div>
              <Link
                href="/categories"
                className="text-xs font-semibold text-maroon hover:text-maroon-dark inline-flex items-center gap-1 shrink-0"
              >
                All Categories <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loadingCats ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <Skeleton key={n} className="h-44 rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className="group relative overflow-hidden rounded-2xl border border-border-soft bg-champagne aspect-[4/3] flex flex-col justify-end p-4 transition-all hover:border-gold hover:shadow-elevated"
                  >
                    {cat.image?.url ? (
                      <img
                        src={cat.image.url}
                        alt={cat.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-maroon to-maroon-dark" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
                    <div className="relative z-10 text-ivory">
                      <h3 className="font-display text-2xl font-semibold leading-tight">{cat.name}</h3>
                      <p className="text-[11px] text-gold-light mt-0.5">
                        {cat.productCount} {cat.productCount === 1 ? 'piece' : 'pieces'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        );

      case 'featured': {
        const list = featuredData?.items ?? [];
        if (!loadingFeatured && list.length === 0) return null;
        return (
          <section key={section.key} className="bg-ivory-deep/60 border-y border-border-soft">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
              <div className="flex items-end justify-between gap-4 mb-7">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">
                    {section.title}
                  </h2>
                  {section.subtitle && (
                    <p className="text-sm text-ink-muted mt-1">{section.subtitle}</p>
                  )}
                </div>
                <Link
                  href="/products?featured=true"
                  className="text-xs font-semibold text-maroon inline-flex items-center gap-1 shrink-0"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {loadingFeatured
                  ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
                  : list.map((p) => <ProductCard key={p.id} product={p} showPrices={showPrices} />)}
              </div>
            </div>
          </section>
        );
      }

      case 'promo_banners': {
        if (promoBanners.length === 0) return null;
        return (
          <section key={section.key} className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {promoBanners.map((banner) => (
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

      case 'new_arrivals': {
        const list = newData?.items ?? [];
        if (!loadingNew && list.length === 0) return null;
        return (
          <section key={section.key} className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
            <div className="flex items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-sm text-ink-muted mt-1">{section.subtitle}</p>
                )}
              </div>
              <Link
                href="/products?newArrival=true"
                className="text-xs font-semibold text-maroon inline-flex items-center gap-1 shrink-0"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {loadingNew
                ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
                : list.map((p) => <ProductCard key={p.id} product={p} showPrices={showPrices} />)}
            </div>
          </section>
        );
      }

      case 'popular': {
        const list = popularData?.items ?? [];
        if (!loadingPopular && list.length === 0) return null;
        return (
          <section key={section.key} className="bg-champagne/45 border-t border-border-soft">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
              <div className="flex items-end justify-between gap-4 mb-7">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">
                    {section.title}
                  </h2>
                  {section.subtitle && (
                    <p className="text-sm text-ink-muted mt-1">{section.subtitle}</p>
                  )}
                </div>
                <Link
                  href="/products?popular=true"
                  className="text-xs font-semibold text-maroon inline-flex items-center gap-1 shrink-0"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {loadingPopular
                  ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
                  : list.map((p) => <ProductCard key={p.id} product={p} showPrices={showPrices} />)}
              </div>
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div>
      {orderedSections.map(renderSection)}

      {/* WhatsApp Concierge Callout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-2xl border border-gold/40 bg-white p-7 sm:p-10 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Personal Styling & Inquiries
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">
              Looking for a specific drape, size, or bridal customization?
            </h2>
            <p className="text-sm text-ink-muted">
              Message {companyName} directly on WhatsApp with any product code for live photos, availability, and pricing details.
            </p>
          </div>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
            <Button variant="whatsapp" size="lg" className="rounded-full">
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}
