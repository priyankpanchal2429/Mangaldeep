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
 * Includes optional selected size/color when chosen on the product details sheet.
 */
export function buildProductWhatsappUrl(params: {
  whatsappNumber?: string | null;
  productName: string;
  sku: string;
  productUrl: string;
  selectedSize?: string | null;
  selectedColor?: string | null;
}): string {
  const digits = normalizeWhatsappDigits(params.whatsappNumber);
  const lines = [
    'Hello, I am interested in this product.',
    '',
    `Product: ${params.productName}`,
    `Product Code: ${params.sku}`,
  ];

  if (params.selectedSize) lines.push(`Preferred Size: ${params.selectedSize}`);
  if (params.selectedColor) lines.push(`Preferred Color: ${params.selectedColor}`);

  lines.push(`Product Link: ${params.productUrl}`, '', 'Please share more details.');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Build general business inquiry WhatsApp URL.
 */
export function buildGeneralWhatsappUrl(
  whatsappNumber?: string | null,
  companyName = 'Mangaldeep'
): string {
  const digits = normalizeWhatsappDigits(whatsappNumber);
  const message = `Hello ${companyName}, I would like to inquire about your traditional clothing collection.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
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
