import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProductSchema } from '../validators/product.validator';
import { deleteUploadSchema } from '../validators/upload.validator';
import { updateSettingsSchema } from '../validators/settings.validator';
import { qrQuerySchema } from '../validators/qr.validator';
import { createBannerSchema } from '../validators/banner.validator';

describe('server validators', () => {
  it('rejects negative product prices and invalid category ObjectIds', () => {
    const res = createProductSchema.safeParse({
      name: 'Silk Saree',
      sku: 'MD-001',
      categoryId: 'bad-id',
      price: -100,
    });
    assert.equal(res.success, false);
  });

  it('rejects deleting Cloudinary assets outside mangaldeep/ prefix', () => {
    assert.equal(deleteUploadSchema.safeParse({ publicId: 'other-app/photo' }).success, false);
    assert.equal(deleteUploadSchema.safeParse({ publicId: 'mangaldeep/products/abc' }).success, true);
  });

  it('rejects javascript: URLs in banner links and social links', () => {
    const banner = createBannerSchema.safeParse({
      title: 'Festive Banner',
      image: { url: 'https://res.cloudinary.com/demo/banner.jpg', publicId: 'mangaldeep/banners/1' },
      link: 'javascript:alert(1)',
    });
    assert.equal(banner.success, false);

    const settings = updateSettingsSchema.safeParse({
      socialLinks: { instagram: 'javascript:void(0)' },
    });
    assert.equal(settings.success, false);
  });

  it('enforces valid WhatsApp digits and QR size bounds', () => {
    assert.equal(updateSettingsSchema.safeParse({ whatsappNumber: '12345' }).success, false);
    assert.equal(updateSettingsSchema.safeParse({ whatsappNumber: '+918155899991' }).success, true);
    assert.equal(qrQuerySchema.safeParse({ format: 'png', size: 100 }).success, false);
    assert.equal(qrQuerySchema.safeParse({ format: 'svg', size: 1024 }).success, true);
  });
});
