'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui';

export function CatalogPausedScreen({
  companyName,
  logoUrl,
  phone,
  whatsappUrl,
}: {
  companyName: string;
  logoUrl?: string;
  phone?: string;
  whatsappUrl: string;
}) {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-sm rounded-3xl border border-border-soft bg-white p-8 space-y-4">
        {logoUrl && (
          <img
            src={logoUrl}
            alt={companyName}
            className="h-14 w-14 mx-auto rounded-full object-cover border border-border-soft"
          />
        )}
        <h1 className="font-display text-3xl font-semibold text-maroon tracking-tight">
          {companyName}
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Our catalog is being refreshed with new seasonal pieces. Message us directly on WhatsApp for inquiries and availability.
        </p>
        <div className="pt-2 space-y-2.5">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block">
            <Button size="lg" className="w-full">
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
              Chat on WhatsApp
            </Button>
          </a>
          {phone && (
            <a href={`tel:${phone}`} className="block text-sm font-medium text-charcoal hover:text-maroon tabular-nums">
              {phone}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
