'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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
      <div className="max-w-md rounded-2xl border border-border-soft bg-white p-8 shadow-elevated space-y-5">
        {logoUrl && (
          <img src={logoUrl} alt={companyName} className="h-14 w-auto mx-auto object-contain" />
        )}
        <h1 className="font-display text-4xl font-semibold text-maroon">{companyName}</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Our digital catalog is currently being refreshed with new seasonal arrivals. Please reach out directly on WhatsApp for product inquiries and availability.
        </p>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block">
          <Button variant="whatsapp" size="lg" className="w-full">
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </Button>
        </a>
        {phone && (
          <a href={`tel:${phone}`} className="block text-sm font-medium text-maroon hover:underline">
            Call {phone}
          </a>
        )}
      </div>
    </div>
  );
}
