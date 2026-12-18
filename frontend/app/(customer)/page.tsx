'use client';

import React, { useMemo } from 'react';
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

export default function CustomerHomePage() {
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
            products={featuredData?.items ?? []}
            loading={loadingFeatured}
            showPrices={showPrices}
            viewAllHref="/products?featured=true"
            surfaceClass="bg-ivory-deep/60 border-y border-border-soft"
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
            surfaceClass="bg-champagne/45 border-t border-border-soft"
          />
        );
      default:
        return null;
    }
  };

  return (
    <div>
      {orderedSections.map(renderSection)}
      <WhatsappConciergeCard companyName={companyName} whatsappUrl={whatsappUrl} />
    </div>
  );
}
