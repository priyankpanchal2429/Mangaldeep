import { z } from 'zod';
import { AVAILABILITY_STATUSES } from '../constants';
import { objectIdSchema, productImageSchema } from './common.validator';

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(160),
  sku: z.string().trim().min(2, 'Product code is required').max(60),
  description: z.string().trim().max(4000).optional().default(''),
  categoryId: objectIdSchema,
  images: z.array(productImageSchema).max(12, 'Maximum 12 images allowed').optional().default([]),
  price: z.number().finite().min(0, 'Price cannot be negative').max(10000000).nullable().optional().default(null),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  sizes: z.array(z.string().trim().min(1).max(30)).max(20).optional().default([]),
  fabric: z.string().trim().max(200).optional().default(''),
  availability: z.enum(AVAILABILITY_STATUSES).optional().default('in_stock'),
  featured: z.boolean().optional().default(false),
  newArrival: z.boolean().optional().default(false),
  popular: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).max(99999).optional().default(0),
  active: z.boolean().optional().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  color: z.string().trim().max(60).optional(),
  size: z.string().trim().max(40).optional(),
  availability: z.enum(AVAILABILITY_STATUSES).optional(),
  featured: z.enum(['true', 'false']).optional(),
  newArrival: z.enum(['true', 'false']).optional(),
  popular: z.enum(['true', 'false']).optional(),
  includeFacets: z.enum(['true', 'false']).optional(),
  active: z.enum(['true', 'false', 'all']).optional(),
  sort: z
    .enum(['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'name_desc', 'order'])
    .optional()
    .default('newest'),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(1).max(60).optional().default(12),
});
