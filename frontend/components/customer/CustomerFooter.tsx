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
    <footer className="border-t border-border-soft bg-maroon-dark text-ivory pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <h3 className="font-display text-3xl font-semibold tracking-wide text-ivory">{companyName}</h3>
          <p className="text-sm text-ivory/75 leading-relaxed max-w-sm">
            {settings?.description ||
              'Curated Indian traditional wear — sarees, chaniya choli, blouses, dupattas, lehengas, and ethnic accessories.'}
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">Explore</h4>
          <ul className="space-y-2 text-sm text-ivory/80">
            <li><Link href="/products" className="hover:text-gold-light">Full Collection</Link></li>
            <li><Link href="/categories" className="hover:text-gold-light">Categories</Link></li>
            <li><Link href="/products?featured=true" className="hover:text-gold-light">Featured Pieces</Link></li>
            <li><Link href="/products?newArrival=true" className="hover:text-gold-light">New Arrivals</Link></li>
            <li><Link href="/contact" className="hover:text-gold-light">Contact & Store Info</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">Get in Touch</h4>
          <div className="space-y-2 text-sm text-ivory/80">
            {phone && (
              <p><a href={`tel:${phone}`} className="hover:text-gold-light">{phone}</a></p>
            )}
            {settings?.email && (
              <p><a href={`mailto:${settings.email}`} className="hover:text-gold-light">{settings.email}</a></p>
            )}
            {settings?.address && <p className="text-ivory/70 leading-relaxed">{settings.address}</p>}
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1D7A48] px-4 py-2 text-xs font-medium text-white hover:bg-[#166239]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Inquiry
              </a>
              {settings?.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-ivory/25 px-3.5 py-2 text-xs hover:border-gold-light hover:text-gold-light"
                >
                  Instagram
                </a>
              )}
              {settings?.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-ivory/25 px-3.5 py-2 text-xs hover:border-gold-light hover:text-gold-light"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-ivory/55">
        © {new Date().getFullYear()} {companyName}. Digital catalog for inquiry only.
      </div>
    </footer>
  );
}
