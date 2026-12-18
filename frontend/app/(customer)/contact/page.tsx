'use client';

import React from 'react';
import {
  ChevronRight,
  Facebook,
  Globe,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useSettings } from '@/features/settings/hooks';
import { BrandLogo } from '@/components/ui';
import { formatDisplayPhone } from '@/lib/formatters';
import { buildGeneralWhatsappUrl } from '@/lib/whatsapp';
import { DEFAULT_BRAND_NAME, DEFAULT_PHONE, DEFAULT_WHATSAPP } from '@/lib/constants';

export default function ContactPage() {
  const { data: settings } = useSettings();

  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const phone = settings?.phone || DEFAULT_PHONE;
  const displayPhone = phone ? formatDisplayPhone(phone) : '';
  const whatsappUrl = buildGeneralWhatsappUrl(settings?.whatsappNumber || DEFAULT_WHATSAPP, companyName);
  const hasSocials = Boolean(settings?.socialLinks?.instagram || settings?.socialLinks?.facebook);

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pb-10 pt-5 sm:px-6 sm:py-10">
      {/* Crimson App Hero Card */}
      <section className="rounded-[28px] bg-gradient-to-br from-maroon to-maroon-dark p-6 text-white shadow-elevated sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo
            name={companyName}
            logoUrl={settings?.logo?.url}
            variant="inverse"
            size="lg"
          />
          <p className="mt-3.5 max-w-md text-[13px] leading-relaxed text-white/85 sm:text-sm">
            {settings?.description ||
              'Reach out directly for pricing inquiries, custom sizing, bridal consultations, and showroom availability.'}
          </p>

          <div className="mt-5 grid w-full grid-cols-2 gap-2.5 sm:max-w-sm">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-4 text-[13px] font-extrabold text-[#8B1E24] transition-opacity hover:opacity-95"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`tel:${phone}`}
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-4 text-[13px] font-bold text-white transition-colors hover:bg-white/25"
            >
              <Phone className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
              <span>Call Store</span>
            </a>
          </div>
        </div>
      </section>

      {/* Grouped Direct Contact Rows */}
      <section className="overflow-hidden rounded-3xl border border-border-soft bg-surface shadow-soft divide-y divide-border-soft">
        <a
          href={`tel:${phone}`}
          className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-ivory-deep sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-champagne text-maroon">
              <Phone className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Phone</p>
              <p className="truncate text-[14px] font-bold text-charcoal tabular-nums">
                {displayPhone}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={2} aria-hidden="true" />
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-ivory-deep sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-champagne text-maroon">
              <MessageCircle className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">WhatsApp</p>
              <p className="truncate text-[14px] font-bold text-charcoal">
                Chat with {companyName}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={2} aria-hidden="true" />
        </a>

        {settings?.email && (
          <a
            href={`mailto:${settings.email}`}
            className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-ivory-deep sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-champagne text-maroon">
                <Mail className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Email</p>
                <p className="truncate text-[14px] font-bold text-charcoal">{settings.email}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={2} aria-hidden="true" />
          </a>
        )}

        {settings?.address && (
          <div className="flex items-start gap-3.5 px-4 py-3.5 sm:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-champagne text-maroon">
              <MapPin className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Address</p>
              <p className="mt-0.5 text-[13.5px] font-medium leading-relaxed text-charcoal">
                {settings.address}
              </p>
            </div>
          </div>
        )}

        {settings?.socialLinks?.website && (
          <a
            href={settings.socialLinks.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-ivory-deep sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-champagne text-maroon">
                <Globe className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Website</p>
                <p className="truncate text-[14px] font-bold text-charcoal">
                  {settings.socialLinks.website}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={2} aria-hidden="true" />
          </a>
        )}
      </section>

      {/* Social Links */}
      {hasSocials && (
        <section className="grid grid-cols-2 gap-3">
          {settings?.socialLinks?.instagram && (
            <a
              href={settings.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface text-[13px] font-bold text-charcoal shadow-soft transition-colors hover:border-maroon/40 hover:text-maroon"
            >
              <Instagram className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Instagram</span>
            </a>
          )}
          {settings?.socialLinks?.facebook && (
            <a
              href={settings.socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface text-[13px] font-bold text-charcoal shadow-soft transition-colors hover:border-maroon/40 hover:text-maroon"
            >
              <Facebook className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Facebook</span>
            </a>
          )}
        </section>
      )}
    </div>
  );
}
