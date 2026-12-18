import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeRegex,
  isValidObjectId,
  normalizeSku,
  sanitizeWhatsappNumber,
  slugify,
} from '../utils/strings';
import { detectImageMime } from '../utils/magicBytes';
import { sanitizeRequest } from '../middleware/sanitize';
import { Request, Response } from 'express';

describe('string utilities', () => {
  it('normalizes SKUs to trimmed uppercase hyphenated format', () => {
    assert.equal(normalizeSku('  md sar 001  '), 'MD-SAR-001');
  });

  it('generates clean URL slugs', () => {
    assert.equal(slugify("Bride's Kanjeevaram Saree!"), 'brides-kanjeevaram-saree');
  });

  it('escapes regex metacharacters safely', () => {
    assert.equal(escapeRegex('a+b(c)?[d]'), 'a\\+b\\(c\\)\\?\\[d\\]');
  });

  it('strips non-digits from WhatsApp numbers', () => {
    assert.equal(sanitizeWhatsappNumber('+91 81558-99991'), '918155899991');
  });

  it('validates 24-char MongoDB ObjectIds strictly', () => {
    assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
    assert.equal(isValidObjectId('not-an-id'), false);
    assert.equal(isValidObjectId('123456789012'), false);
  });
});

describe('magicBytes image detection', () => {
  it('detects JPEG, PNG, and WebP signatures', () => {
    assert.equal(
      detectImageMime(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])),
      'image/jpeg'
    );
    assert.equal(
      detectImageMime(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])),
      'image/png'
    );
    assert.equal(
      detectImageMime(Buffer.from('RIFF\x00\x00\x00\x00WEBP', 'binary')),
      'image/webp'
    );
  });

  it('rejects spoofed/non-image buffers', () => {
    assert.equal(detectImageMime(Buffer.from('<script>alert(1)</script>')), null);
    assert.equal(detectImageMime(Buffer.from([1, 2, 3])), null);
  });
});

describe('NoSQL injection sanitizer', () => {
  it('strips $ operator and dotted keys recursively from body and query', () => {
    const req = {
      body: {
        username: 'admin',
        $gt: '',
        nested: { 'role.admin': true, ok: 'yes' },
        items: [{ $ne: null, name: 'Saree' }],
      },
      query: { q: 'silk', $where: 'malicious()' },
    } as unknown as Request;

    sanitizeRequest(req, {} as Response, () => undefined);

    assert.deepEqual(req.body, {
      username: 'admin',
      nested: { ok: 'yes' },
      items: [{ name: 'Saree' }],
    });
    assert.deepEqual(req.query, { q: 'silk' });
  });
});
