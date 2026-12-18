'use client';

import React from 'react';
import { Phone, MessageCircle, Mail, MapPin, Globe } from 'lucide-react';
import { useSettings } from '@/features/settings/hooks';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Feedback';
import { buildGeneralWhatsappUrl } from '@/lib/formatters';
import { DEFAULT_BRAND_NAME, DEFAULT_PHONE, DEFAULT_WHATSAPP } from '@/lib/constants';

export default function ContactPage() {
  const { data: settings } = useSettings();

  const companyName = settings?.companyName || DEFAULT_BRAND_NAME;
  const phone = settings?.phone || DEFAULT_PHONE;
  const whatsappUrl = buildGeneralWhatsappUrl(settings?.whatsappNumber || DEFAULT_WHATSAPP, companyName);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
          We&apos;d Love to Assist You
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal">
          Contact {companyName}
        </h1>
        <p className="text-sm text-ink-muted max-w-lg mx-auto">
          {settings?.description ||
            'Reach out directly for pricing inquiries, custom sizing, bridal consultations, and showroom availability.'}
        </p>
      </div>

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-full bg-champagne text-maroon flex items-center justify-center shrink-0">
              <Phone className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Phone</p>
              <a href={`tel:${phone}`} className="text-base font-medium text-charcoal hover:text-maroon">
                {phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-full bg-[#E9F3ED] text-[#1D7A48] flex items-center justify-center shrink-0">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">WhatsApp</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-medium text-[#1D7A48] hover:underline"
              >
                Message {companyName}
              </a>
            </div>
          </div>

          {settings?.email && (
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-full bg-champagne text-maroon flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Email</p>
                <a href={`mailto:${settings.email}`} className="text-sm font-medium text-charcoal hover:text-maroon">
                  {settings.email}
                </a>
              </div>
            </div>
          )}

          {settings?.address && (
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-full bg-champagne text-maroon flex items-center justify-center shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Address</p>
                <p className="text-sm text-charcoal leading-relaxed">{settings.address}</p>
              </div>
            </div>
          )}

          {settings?.socialLinks?.website && (
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-full bg-champagne text-maroon flex items-center justify-center shrink-0">
                <Globe className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Website</p>
                <a
                  href={settings.socialLinks.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-maroon hover:underline break-all"
                >
                  {settings.socialLinks.website}
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-border-soft flex flex-col sm:flex-row gap-3">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
            <Button variant="whatsapp" size="lg" className="w-full rounded-xl">
              <MessageCircle className="h-4 w-4" />
              Start WhatsApp Inquiry
            </Button>
          </a>
          <a href={`tel:${phone}`} className="flex-1">
            <Button variant="outline" size="lg" className="w-full rounded-xl">
              <Phone className="h-4 w-4" />
              Call {phone}
            </Button>
          </a>
        </div>

        {(settings?.socialLinks?.instagram || settings?.socialLinks?.facebook) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {settings.socialLinks.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border-strong px-4 py-1.5 text-xs font-medium text-maroon hover:bg-champagne"
              >
                Follow on Instagram
              </a>
            )}
            {settings.socialLinks.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border-strong px-4 py-1.5 text-xs font-medium text-maroon hover:bg-champagne"
              >
                Connect on Facebook
              </a>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
