import { DEFAULT_WHATSAPP } from './constants';

/**
 * Strip everything except digits so wa.me URLs are strictly valid.
 */
export function normalizeWhatsappDigits(phone?: string | null): string {
  const digits = (phone || DEFAULT_WHATSAPP).replace(/\D/g, '');
  return digits.length >= 10 ? digits : DEFAULT_WHATSAPP;
}

/**
 * Build exact product inquiry WhatsApp URL required by the specification.
 */
export function buildProductWhatsappUrl(params: {
  whatsappNumber?: string | null;
  productName: string;
  sku: string;
  productUrl: string;
}): string {
  const digits = normalizeWhatsappDigits(params.whatsappNumber);
  const message = [
    'Hello, I am interested in this product.',
    '',
    `Product: ${params.productName}`,
    `Product Code: ${params.sku}`,
    `Product Link: ${params.productUrl}`,
    '',
    'Please share more details.',
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Build general business inquiry WhatsApp URL.
 */
export function buildGeneralWhatsappUrl(whatsappNumber?: string | null, companyName = 'Mangaldeep'): string {
  const digits = normalizeWhatsappDigits(whatsappNumber);
  const message = `Hello ${companyName}, I would like to inquire about your traditional clothing collection.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Format INR currency safely.
 */
export function formatInrPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(price)) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Build canonical product page URL for WhatsApp inquiry message sharing.
 */
export function getCanonicalProductUrl(slug: string): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/products/${slug}`;
  }
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
  return `${base}/products/${slug}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}
