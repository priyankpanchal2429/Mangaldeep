import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { serializeProduct } from '../services/product.serializer';

const sampleDoc = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Banarasi Silk Saree',
  slug: 'banarasi-silk-saree',
  sku: 'MD-SAR-001',
  description: 'Handwoven silk saree.',
  categoryId: {
    _id: '507f1f77bcf86cd799439012',
    name: 'Sarees',
    slug: 'sarees',
    active: true,
  },
  images: [
    { url: 'https://res.cloudinary.com/demo/2.jpg', publicId: 'mangaldeep/products/2', order: 2 },
    { url: 'https://res.cloudinary.com/demo/1.jpg', publicId: 'mangaldeep/products/1', order: 0 },
    { url: 'https://res.cloudinary.com/demo/3.jpg', publicId: 'mangaldeep/products/3', order: 1 },
  ],
  price: 18500,
  colors: ['Maroon'],
  sizes: ['Free Size'],
  fabric: 'Pure Silk',
  availability: 'in_stock',
  featured: true,
  newArrival: false,
  popular: true,
  displayOrder: 1,
  active: true,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
};

describe('serializeProduct', () => {
  it('strips price when redactPrice is true (public view with showPrices=false)', () => {
    const result = serializeProduct(sampleDoc, true);
    assert.equal(result.price, null);
  });

  it('preserves price when redactPrice is false (admin view or showPrices=true)', () => {
    const result = serializeProduct(sampleDoc, false);
    assert.equal(result.price, 18500);
  });

  it('sorts images ascending by order without mutating source array', () => {
    const result = serializeProduct(sampleDoc, false);
    assert.deepEqual(
      result.images.map((i) => i.order),
      [0, 1, 2]
    );
    assert.equal(sampleDoc.images[0].order, 2);
  });

  it('maps populated categoryId into both category object and categoryId string', () => {
    const result = serializeProduct(sampleDoc, false);
    assert.equal(result.id, '507f1f77bcf86cd799439011');
    assert.equal(result.categoryId, '507f1f77bcf86cd799439012');
    assert.deepEqual(result.category, {
      id: '507f1f77bcf86cd799439012',
      name: 'Sarees',
      slug: 'sarees',
      active: true,
    });
  });
});
