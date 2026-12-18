'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useSettings } from '@/features/settings/hooks';
import { DEFAULT_HOMEPAGE_SECTIONS } from '@/features/settings/constants';
import { useCategories } from '@/features/categories/hooks';
import { useBanners } from '@/features/banners/hooks';
import { useProducts } from '@/features/products/hooks';
import { HeroBannerSection } from '@/components/customer/home/HeroBannerSection';
import { CategoriesSection } from '@/components/customer/home/CategoriesSection';
import { ProductRailSection } from '@/components/customer/home/ProductRailSection';
import { PromoBannersSection } from '@/components/customer/home/PromoBannersSection';
import { WhatsappConciergeCard } from '@/components/customer/home/WhatsappConciergeCard';
import { buildGeneralWhatsappUrl } from '@/lib/whatsapp';
import { DEFAULT_BRAND_NAME, DEFAULT_WHATSAPP } from '@/lib/constants';
import { HomepageSection } from '@/types';
import { cn } from '@/lib/cn';

type HomeQuickTab = 'featured' | 'new_arrivals';

export default function CustomerHomePage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [quickTab, setQuickTab] = useState<HomeQuickTab>('featured');

  const { data: settings } = useSettings();
  const { data: categories = [], isLoading: loadingCats } = useCategories(false);
  const { data: heroBanners = [], isLoading: loadingHero } = useBanners('hero', false);
  const { data: promoBanners = [] } = useBanners('promo', false);

  const { data: featuredData, isLoading: loadingFeatured } = useProducts({ featured: true, limit: 8 });
  const { data: newData, isLoading: loadingNew } = useProducts({ newArrival: true, limit: 8 });
  const { data: popularData, isLoading: loadingPopular } = useProducts({ popular: true, limit: 8 });

  const showPrices = settings?.showPrices ?? true;
  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const whatsappUrl = buildGeneralWhatsappUrl(settings?.whatsappNumber || DEFAULT_WHATSAPP, companyName);

  const orderedSections: HomepageSection[] = useMemo(() => {
    const raw = settings?.homepageSections ?? DEFAULT_HOMEPAGE_SECTIONS;
    return [...raw].filter((s) => s.enabled).sort((a, b) => a.displayOrder - b.displayOrder);
  }, [settings]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchText.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  const renderSection = (section: HomepageSection) => {
    switch (section.key) {
      case 'hero':
        return (
          <HeroBannerSection
            key={section.key}
            section={section}
            banners={heroBanners}
            loading={loadingHero}
            companyName={companyName}
            fallbackDescription={settings?.description}
            whatsappUrl={whatsappUrl}
          />
        );
      case 'categories':
        return (
          <CategoriesSection
            key={section.key}
            section={section}
            categories={categories}
            loading={loadingCats}
          />
        );
      case 'featured':
        return (
          <ProductRailSection
            key={section.key}
            section={section}
            products={quickTab === 'featured' ? (featuredData?.items ?? []) : (newData?.items ?? [])}
            loading={quickTab === 'featured' ? loadingFeatured : loadingNew}
            showPrices={showPrices}
            viewAllHref={quickTab === 'featured' ? '/products?featured=true' : '/products?newArrival=true'}
          />
        );
      case 'promo_banners':
        return <PromoBannersSection key={section.key} banners={promoBanners} />;
      case 'new_arrivals':
        return (
          <ProductRailSection
            key={section.key}
            section={section}
            products={newData?.items ?? []}
            loading={loadingNew}
            showPrices={showPrices}
            viewAllHref="/products?newArrival=true"
          />
        );
      case 'popular':
        return (
          <ProductRailSection
            key={section.key}
            section={section}
            products={popularData?.items ?? []}
            loading={loadingPopular}
            showPrices={showPrices}
            viewAllHref="/products?popular=true"
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 pt-3 sm:pt-5">
      {/* Reference-style Pill Search Bar + Dual Toggle Tabs */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
        <form onSubmit={handleSearch} className="flex items-center gap-2 max-w-2xl md:mx-auto">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-ink-subtle absolute left-4 top-3.5" strokeWidth={1.6} />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search sarees, lehengas, product code"
              className="w-full h-11 rounded-full bg-surface border border-border-soft pl-11 pr-4 text-sm text-charcoal placeholder:text-ink-subtle focus:border-maroon focus:outline-none focus:ring-2 focus:ring-maroon/15"
            />
          </div>
          <Link
            href="/products"
            aria-label="Open filters"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface border border-border-soft text-charcoal hover:bg-ivory-deep transition-colors duration-150"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
          </Link>
        </form>

        {/* Dual Pill Toggle */}
        <div className="grid grid-cols-2 gap-2.5 max-w-md md:mx-auto">
          <button
            type="button"
            onClick={() => setQuickTab('featured')}
            className={cn(
              'h-11 rounded-full text-sm font-bold transition-colors duration-150 cursor-pointer border',
              quickTab === 'featured'
                ? 'bg-maroon border-maroon text-white shadow-xs'
                : 'bg-ivory-deep border-border-soft text-charcoal hover:bg-champagne'
            )}
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => setQuickTab('new_arrivals')}
            className={cn(
              'h-11 rounded-full text-sm font-bold transition-colors duration-150 cursor-pointer border',
              quickTab === 'new_arrivals'
                ? 'bg-maroon border-maroon text-white shadow-xs'
                : 'bg-ivory-deep border-border-soft text-charcoal hover:bg-champagne'
            )}
          >
            New Arrivals
          </button>
        </div>
      </div>

      {orderedSections.map(renderSection)}
      <WhatsappConciergeCard companyName={companyName} whatsappUrl={whatsappUrl} />
    </div>
  );
}
