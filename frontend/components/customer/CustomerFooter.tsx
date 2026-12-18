'use client';

import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, MessageCircle, Phone } from 'lucide-react';
import { WebsiteSettings } from '@/types';
import { BrandLogo } from '@/components/ui';
import { formatDisplayPhone } from '@/lib/formatters';

/**
 * App-style bottom section replacing the traditional multi-column website footer.
 * Mobile: compact store card with Call + WhatsApp pills and one tappable Contact row.
 * Desktop: clean single-row rounded store strip.
 */
export function CustomerFooter({
  companyName,
  phone,
  whatsappUrl,
  settings,
}: {
  companyName: string;
  phone: string;
  whatsappUrl: string;
  settings?: WebsiteSettings;
}) {
  const displayPhone = phone ? formatDisplayPhone(phone) : '';
  const hasSocials = Boolean(settings?.socialLinks?.instagram || settings?.socialLinks?.facebook);

  return (
    <footer className="mx-auto max-w-7xl px-4 pb-28 pt-6 text-charcoal sm:px-6 md:pb-8 md:pt-10">
      {/* Mobile App-Style Store Card */}
      <div className="space-y-3 md:hidden">
        <div className="space-y-3.5 rounded-3xl border border-border-soft bg-surface p-4 shadow-soft">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo name={companyName} logoUrl={settings?.logo?.url} size="sm" />

            {hasSocials && (
              <div className="flex items-center gap-1.5">
                {settings?.socialLinks?.instagram && (
                  <a
                    href={settings.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal transition-colors hover:border-maroon/40 hover:text-maroon"
                  >
                    <Instagram className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                  </a>
                )}
                {settings?.socialLinks?.facebook && (
                  <a
                    href={settings.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal transition-colors hover:border-maroon/40 hover:text-maroon"
                  >
                    <Facebook className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          <p className="text-[12.5px] leading-relaxed text-ink-muted">
            {settings?.description ||
              'Traditional Indian wear — sarees, chaniya choli, blouses, dupattas & lehengas. Tap below to chat or call directly.'}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {phone ? (
              <a
                href={`tel:${phone}`}
                className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-border-soft bg-ivory-deep text-[13px] font-bold text-charcoal transition-colors hover:bg-champagne"
              >
                <Phone className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Call Store</span>
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-border-soft bg-ivory-deep text-[13px] font-bold text-charcoal transition-colors hover:bg-champagne"
              >
                <Phone className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Contact</span>
              </Link>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-maroon text-[13px] font-bold text-white transition-colors hover:bg-maroon-dark"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Desktop Clean Single-Row Store Strip */}
      <div className="hidden items-center justify-between gap-6 rounded-3xl border border-border-soft bg-surface px-8 py-6 shadow-soft md:flex">
        <div className="max-w-sm">
          <BrandLogo name={companyName} logoUrl={settings?.logo?.url} size="md" />
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
            {settings?.description ||
              'Traditional Indian wear — sarees, chaniya choli, blouses, dupattas & lehengas.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {phone && (
            <a
              href={`tel:${phone}`}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-border-soft bg-ivory-deep px-5 text-[13px] font-bold text-charcoal transition-colors hover:bg-champagne tabular-nums"
            >
              <Phone className="h-4 w-4 text-maroon" strokeWidth={2} aria-hidden="true" />
              <span>{displayPhone}</span>
            </a>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-maroon px-5 text-[13px] font-bold text-white transition-colors hover:bg-maroon-dark"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          {settings?.socialLinks?.instagram && (
            <a
              href={settings.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal transition-colors hover:border-maroon/40 hover:text-maroon"
            >
              <Instagram className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
            </a>
          )}

          {settings?.socialLinks?.facebook && (
            <a
              href={settings.socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal transition-colors hover:border-maroon/40 hover:text-maroon"
            >
              <Facebook className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-1.5 text-center text-[11px] font-medium text-ink-muted tabular-nums">
        <p>
          {companyName} · © {new Date().getFullYear()} · v
          {process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span>Design and Developed by Priyank Panchal</span>
          <a
            href="tel:+919737889992"
            aria-label="Call Priyank Panchal"
            className="inline-flex h-6 items-center gap-1 rounded-full border border-border-soft bg-surface px-2.5 text-[10.5px] font-bold text-maroon transition-colors hover:border-maroon/40 hover:bg-champagne/40"
          >
            <Phone className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
            <span>Call</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
