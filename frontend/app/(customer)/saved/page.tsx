'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { useSavedProducts } from '@/features/saved/useSavedProducts';
import { useSettings } from '@/features/settings/hooks';
import { ProductCard } from '@/components/customer/ProductCard';
import { Button, EmptyState } from '@/components/ui';
import { buildGeneralWhatsappUrl } from '@/lib/whatsapp';
import { DEFAULT_BRAND_NAME, DEFAULT_WHATSAPP } from '@/lib/constants';

export default function SavedPage() {
  const { items, clearSaved } = useSavedProducts();
  const { data: settings } = useSettings();
  const showPrices = settings?.showPrices ?? true;
  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const whatsappUrl = buildGeneralWhatsappUrl(settings?.whatsappNumber || DEFAULT_WHATSAPP, companyName);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-5 pb-28 md:py-12 space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal tracking-tight">
            Saved pieces
          </h1>
          <p className="text-sm text-ink-muted mt-1 tabular-nums">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved on this device
          </p>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearSaved} className="text-ink-muted hover:text-danger">
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            Clear all
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-5 w-5" strokeWidth={1.5} />}
          title="No saved pieces yet"
          description="Tap the heart icon on any saree, lehenga, or ethnic outfit to keep a shortlist ready for WhatsApp inquiry."
          action={
            <Link href="/products">
              <Button size="lg">Explore collection</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} showPrices={showPrices} />
            ))}
          </div>

          <div className="rounded-2xl border border-border-soft bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-charcoal">Ready to ask about your shortlist?</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Message {companyName} directly on WhatsApp for sizing, availability, and live showroom photos.
              </p>
            </div>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
              <Button size="lg">
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Message on WhatsApp
              </Button>
            </a>
          </div>
        </>
      )}
    </div>
  );
}
