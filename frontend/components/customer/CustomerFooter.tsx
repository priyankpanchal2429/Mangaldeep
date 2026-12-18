'use client';

import React from 'react';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { WebsiteSettings } from '@/types';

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
  return (
    <footer className="border-t border-border-soft bg-surface text-charcoal pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2.5">
          <div className="inline-block">
            <h3 className="font-sans text-2xl font-extrabold tracking-[-0.04em] text-maroon lowercase leading-none">
              {companyName}
            </h3>
            <p className="text-[11px] font-medium text-ink-muted text-right mt-0.5">by Ankit Patel</p>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed max-w-sm">
            {settings?.description ||
              'Curated Indian traditional wear — sarees, chaniya choli, blouses, dupattas, lehengas, and ethnic accessories.'}
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-medium text-charcoal">Explore</h4>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li><Link href="/products" className="hover:text-maroon transition-colors">Full collection</Link></li>
            <li><Link href="/categories" className="hover:text-maroon transition-colors">Categories</Link></li>
            <li><Link href="/products?featured=true" className="hover:text-maroon transition-colors">Featured pieces</Link></li>
            <li><Link href="/products?newArrival=true" className="hover:text-maroon transition-colors">New arrivals</Link></li>
            <li><Link href="/saved" className="hover:text-maroon transition-colors">Saved pieces</Link></li>
            <li><Link href="/contact" className="hover:text-maroon transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-medium text-charcoal">Contact</h4>
          <div className="space-y-2 text-sm text-ink-muted">
            {phone && (
              <p>
                <a href={`tel:${phone}`} className="hover:text-maroon tabular-nums transition-colors">
                  {phone}
                </a>
              </p>
            )}
            {settings?.email && (
              <p>
                <a href={`mailto:${settings.email}`} className="hover:text-maroon transition-colors">
                  {settings.email}
                </a>
              </p>
            )}
            {settings?.address && <p className="leading-relaxed">{settings.address}</p>}
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-2 text-xs font-medium text-white hover:bg-maroon-dark transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                WhatsApp inquiry
              </a>
              {settings?.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-border-strong px-3.5 py-2 text-xs text-charcoal hover:bg-ivory-deep transition-colors"
                >
                  Instagram
                </a>
              )}
              {settings?.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-border-strong px-3.5 py-2 text-xs text-charcoal hover:bg-ivory-deep transition-colors"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-border-soft py-4 text-center text-xs text-ink-subtle">
        © {new Date().getFullYear()} {companyName} — Digital catalog for WhatsApp inquiry
      </div>
    </footer>
  );
}
