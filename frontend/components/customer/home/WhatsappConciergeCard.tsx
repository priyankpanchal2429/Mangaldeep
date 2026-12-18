'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui';

export function WhatsappConciergeCard({
  companyName,
  whatsappUrl,
}: {
  companyName: string;
  whatsappUrl: string;
}) {
  return (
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
  );
}
