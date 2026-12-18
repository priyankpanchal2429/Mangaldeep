import { z } from 'zod';
import { imageAssetSchema, safeHttpOrRelativeUrl } from './common.validator';

export const createBannerSchema = z.object({
  title: z.string().trim().min(2, 'Banner title is required').max(140),
  description: z.string().trim().max(400).optional().default(''),
  image: imageAssetSchema,
  link: safeHttpOrRelativeUrl.optional().default('/products'),
  placement: z.enum(['hero', 'promo']).optional().default('hero'),
  active: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const updateBannerSchema = createBannerSchema.partial();

export const bannerQuerySchema = z.object({
  placement: z.enum(['hero', 'promo']).optional(),
  active: z.enum(['true', 'false', 'all']).optional(),
});
