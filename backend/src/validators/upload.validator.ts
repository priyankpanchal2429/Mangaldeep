import { z } from 'zod';

export const deleteUploadSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(1, 'publicId is required')
    .max(300)
    .refine((id) => id.startsWith('mangaldeep/'), 'Invalid asset identifier'),
});
