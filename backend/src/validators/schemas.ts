import { z } from 'zod';
import {
  AVAILABILITY_STATUSES,
  HOMEPAGE_SECTION_KEYS,
} from '../constants/defaults';

const safeHttpOrRelativeUrl = z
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

export const loginSchema = z.object({
  username: z.string().trim().min(3, 'Username is required').max(60),
  password: z.string().min(1, 'Password is required').max(200),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(160),
  sku: z.string().trim().min(2, 'SKU is required').max(60),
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
  availability: z.enum(AVAILABILITY_STATUSES).optional(),
  featured: z.enum(['true', 'false']).optional(),
  newArrival: z.enum(['true', 'false']).optional(),
  popular: z.enum(['true', 'false']).optional(),
  active: z.enum(['true', 'false', 'all']).optional(),
  sort: z
    .enum(['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'name_desc', 'order'])
    .optional()
    .default('newest'),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(1).max(60).optional().default(12),
});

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

export const homepageSectionSchema = z.object({
  key: z.enum(HOMEPAGE_SECTION_KEYS),
  label: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(240).optional().default(''),
  enabled: z.boolean(),
  displayOrder: z.number().int().min(0).max(100),
});

export const updateSettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(100).optional(),
  logo: imageAssetSchema.nullable().optional(),
  description: z.string().trim().max(800).optional(),
  phone: z.string().trim().max(30).optional(),
  whatsappNumber: z
    .string()
    .trim()
    .max(20)
    .refine(
      (val) => val === '' || val.replace(/\D/g, '').length >= 10,
      'WhatsApp number must contain at least 10 digits'
    )
    .optional(),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((val) => val === '' || z.string().email().safeParse(val).success, 'Invalid email address')
    .optional(),
  address: z.string().trim().max(500).optional(),
  socialLinks: z
    .object({
      instagram: safeHttpOrRelativeUrl.optional().default(''),
      facebook: safeHttpOrRelativeUrl.optional().default(''),
      website: safeHttpOrRelativeUrl.optional().default(''),
    })
    .optional(),
  showPrices: z.boolean().optional(),
  catalogEnabled: z.boolean().optional(),
  homepageSections: z.array(homepageSectionSchema).max(10).optional(),
});

export const deleteUploadSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(1, 'publicId is required')
    .max(300)
    .refine((id) => id.startsWith('mangaldeep/'), 'Invalid asset identifier'),
});

export const qrQuerySchema = z.object({
  format: z.enum(['png', 'svg', 'data']).optional().default('data'),
  size: z.coerce.number().int().min(256).max(2048).optional().default(1024),
});
