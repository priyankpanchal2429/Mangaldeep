import { z } from 'zod';
import { imageAssetSchema, objectIdSchema } from './common.validator';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  description: z.string().trim().max(500).optional().default(''),
  image: imageAssetSchema.nullable().optional().default(null),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  active: z.boolean().optional().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

export const deleteCategoryQuerySchema = z.object({
  reassignToCategoryId: objectIdSchema.optional(),
});
