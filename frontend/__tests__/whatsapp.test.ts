import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatInrPrice, formatShortDate } from '../lib/formatters';
import { buildProductWhatsappUrl, buildGeneralWhatsappUrl, normalizeWhatsappDigits } from '../lib/whatsapp';

describe('frontend formatters', () => {
  it('formats INR prices cleanly without decimals', () => {
    assert.equal(formatInrPrice(18500), '₹18,500');
    assert.equal(formatInrPrice(null), '');
  });

  it('formats ISO dates safely', () => {
    assert.match(formatShortDate('2026-12-18T12:00:00.000Z'), /2026/);
  });
});

describe('WhatsApp URL builder (real module)', () => {
  it('normalizes phone digits and falls back safely on short numbers', () => {
    assert.equal(normalizeWhatsappDigits('+91 81558 99991'), '918155899991');
    assert.equal(normalizeWhatsappDigits('123'), '918155899991');
  });

  it('builds properly encoded product inquiry URL with exact required template', () => {
    const url = buildProductWhatsappUrl({
      whatsappNumber: '+91 81558 99991',
      productName: 'Kanjeevaram Maroon Silk Saree',
      sku: 'MD-SAR-001',
      productUrl: 'https://mangaldeep-2zij.vercel.app/products/kanjeevaram-maroon-silk-saree',
    });

    assert.ok(url.startsWith('https://wa.me/918155899991?text='));
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    assert.ok(decoded.includes('Hello, I am interested in this product.'));
    assert.ok(decoded.includes('Product: Kanjeevaram Maroon Silk Saree'));
    assert.ok(decoded.includes('Product Code: MD-SAR-001'));
    assert.ok(
      decoded.includes(
        'Product Link: https://mangaldeep-2zij.vercel.app/products/kanjeevaram-maroon-silk-saree'
      )
    );
    assert.ok(decoded.includes('Please share more details.'));
  });

  it('includes optional selected size and color when provided', () => {
    const url = buildProductWhatsappUrl({
      whatsappNumber: '+918155899991',
      productName: 'Bridal Lehenga',
      sku: 'MD-LEH-001',
      productUrl: 'https://mangaldeep-2zij.vercel.app/products/bridal-lehenga',
      selectedSize: 'M',
      selectedColor: 'Deep Maroon',
    });

    const decoded = decodeURIComponent(url.split('?text=')[1]);
    assert.ok(decoded.includes('Preferred Size: M'));
    assert.ok(decoded.includes('Preferred Color: Deep Maroon'));
  });

  it('builds general inquiry URL with brand name', () => {
    const url = buildGeneralWhatsappUrl('+918155899991', 'Mangaldeep');
    assert.ok(url.startsWith('https://wa.me/918155899991?text='));
    assert.ok(decodeURIComponent(url).includes('Mangaldeep'));
  });
});
