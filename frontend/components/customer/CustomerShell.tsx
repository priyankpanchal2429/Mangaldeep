'use client';

import React from 'react';
import { useSettings } from '@/features/settings/hooks';
import { buildGeneralWhatsappUrl } from '@/lib/whatsapp';
import { DEFAULT_BRAND_NAME, DEFAULT_PHONE, DEFAULT_WHATSAPP } from '@/lib/constants';
import { CatalogPausedScreen } from './CatalogPausedScreen';
import { CustomerHeader } from './CustomerHeader';
import { CustomerFooter } from './CustomerFooter';
import { CustomerBottomNav } from './CustomerBottomNav';

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const { data: settings, isLoading } = useSettings();

  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const phone = settings?.phone || DEFAULT_PHONE;
  const whatsappUrl = buildGeneralWhatsappUrl(
    settings?.whatsappNumber || DEFAULT_WHATSAPP,
    companyName
  );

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
      <CustomerHeader
        companyName={companyName}
        logoUrl={settings?.logo?.url}
        whatsappUrl={whatsappUrl}
      />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <CustomerFooter
        companyName={companyName}
        phone={phone}
        whatsappUrl={whatsappUrl}
        settings={settings}
      />
      <CustomerBottomNav whatsappUrl={whatsappUrl} />
    </div>
  );
}
