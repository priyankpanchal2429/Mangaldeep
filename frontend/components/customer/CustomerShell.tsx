'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useSettings } from '@/features/settings/hooks';
import { buildGeneralWhatsappUrl } from '@/lib/whatsapp';
import { DEFAULT_BRAND_NAME, DEFAULT_PHONE, DEFAULT_WHATSAPP } from '@/lib/constants';
import { CatalogPausedScreen } from './CatalogPausedScreen';
import { CustomerHeader } from './CustomerHeader';
import { CustomerFooter } from './CustomerFooter';
import { CustomerBottomNav } from './CustomerBottomNav';
import { PullToRefresh } from '@/components/providers/PullToRefresh';

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: settings, isLoading } = useSettings();

  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const phone = settings?.phone || DEFAULT_PHONE;
  const whatsappUrl = buildGeneralWhatsappUrl(
    settings?.whatsappNumber || DEFAULT_WHATSAPP,
    companyName
  );

  // On mobile product details, match reference: full-bleed photo + floating sheet + sticky WhatsApp bar
  const isProductDetail = /^\/products\/[^/]+$/.test(pathname);

  if (!isLoading && settings && settings.catalogEnabled === false) {
    return (
      <CatalogPausedScreen
        companyName={companyName}
        logoUrl={settings.logo?.url}
        phone={phone}
        whatsappUrl={whatsappUrl}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <PullToRefresh />
      <div className={isProductDetail ? 'hidden md:block' : 'block'}>
        <CustomerHeader
          companyName={companyName}
          logoUrl={settings?.logo?.url}
          whatsappUrl={whatsappUrl}
        />
      </div>
      <main className={isProductDetail ? 'flex-1' : 'flex-1 pb-24 md:pb-0'}>
        <div key={pathname} className="md-page-enter">
          {children}
        </div>
      </main>
      <div className={isProductDetail ? 'hidden md:block' : 'block'}>
        <CustomerFooter
          companyName={companyName}
          phone={phone}
          whatsappUrl={whatsappUrl}
          settings={settings}
        />
      </div>
      {!isProductDetail && <CustomerBottomNav whatsappUrl={whatsappUrl} />}
    </div>
  );
}
