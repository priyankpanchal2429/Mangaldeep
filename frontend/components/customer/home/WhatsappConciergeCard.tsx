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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 pb-10 sm:py-10">
      <div className="rounded-3xl border border-border-soft bg-surface p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-charcoal tracking-tight">
            Need help with sizing or customization?
          </h2>
          <p className="text-sm text-ink-muted">
            Send any product code to {companyName} on WhatsApp for availability, live drape photos, and showroom assistance.
          </p>
        </div>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
          <Button size="lg">
            <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
            Chat on WhatsApp
          </Button>
        </a>
      </div>
    </section>
  );
}
