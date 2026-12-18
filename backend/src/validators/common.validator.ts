import { z } from 'zod';

export const safeHttpOrRelativeUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/') ||
      val.startsWith('https://') ||
      val.startsWith('http://'),
    'URL must be relative (/) or start with http:// or https://'
  );

export const imageAssetSchema = z.object({
  url: z.string().url('Image URL must be valid'),
  publicId: z.string().trim().min(1, 'publicId is required').max(300),
  alt: z.string().trim().max(200).optional().default(''),
});

export const productImageSchema = imageAssetSchema.extend({
  order: z.number().int().min(0).default(0),
});

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');
