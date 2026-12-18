import { z } from 'zod';
import { HOMEPAGE_SECTION_KEYS } from '../constants';
import { imageAssetSchema, safeHttpOrRelativeUrl } from './common.validator';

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
