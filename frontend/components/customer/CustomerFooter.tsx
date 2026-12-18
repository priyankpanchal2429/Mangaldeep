'use client';

import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { WebsiteSettings } from '@/types';
import { BrandLogo } from '@/components/ui';

function formatDisplayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw;
}

const EXPLORE_LINKS = [
  { href: '/products', label: 'Full collection' },
  { href: '/categories', label: 'Categories' },
  { href: '/products?featured=true', label: 'Featured' },
  { href: '/products?newArrival=true', label: 'New arrivals' },
  { href: '/saved', label: 'Saved pieces' },
  { href: '/contact', label: 'Contact' },
];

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

  return (
    <footer className="border-t border-border-soft bg-surface pb-24 text-charcoal md:pb-0">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-7 sm:px-6 md:grid-cols-[1.3fr_1fr_1.1fr] md:gap-8 md:py-10">
        {/* Brand */}
        <div>
          <BrandLogo name={companyName} logoUrl={settings?.logo?.url} size="md" />
          <p className="mt-2.5 max-w-sm text-[13px] leading-relaxed text-ink-muted">
            {settings?.description ||
              'Curated Indian traditional wear — sarees, chaniya choli, blouses, dupattas, lehengas & accessories.'}
          </p>
        </div>

        {/* Compact 2-Column Explore Grid */}
        <div>
          <h4 className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-muted">
            Explore
          </h4>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {EXPLORE_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[13px] font-semibold text-charcoal transition-colors hover:text-maroon"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact & Actions */}
        <div>
          <h4 className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-muted">
            Contact
          </h4>

          <div className="space-y-2">
            {phone && (
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-charcoal transition-colors hover:text-maroon tabular-nums"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-champagne text-maroon">
                  <Phone className="h-3.5 w-3.5" strokeWidth={2.1} aria-hidden="true" />
                </span>
                <span>{displayPhone}</span>
              </a>
            )}

            {settings?.email && (
              <p>
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 text-[13px] text-ink-muted transition-colors hover:text-maroon"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
              </p>
            )}

            {settings?.address && (
              <p className="inline-flex items-start gap-2 text-[13px] leading-snug text-ink-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{settings.address}</span>
              </p>
            )}
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-maroon px-5 text-[13px] font-bold text-white transition-colors hover:bg-maroon-dark md:flex-none"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>WhatsApp Inquiry</span>
            </a>

            {settings?.socialLinks?.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal transition-colors hover:border-maroon/40 hover:text-maroon"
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
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-border-soft bg-ivory-deep text-charcoal transition-colors hover:border-maroon/40 hover:text-maroon"
              >
                <Facebook className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border-soft py-3 text-center text-[11px] font-medium text-ink-muted">
        © {new Date().getFullYear()} {companyName} · by Ankit Patel
      </div>
    </footer>
  );
}
