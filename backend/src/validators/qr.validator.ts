import { z } from 'zod';

export const qrQuerySchema = z.object({
  format: z.enum(['png', 'svg', 'data']).optional().default('data'),
  size: z.coerce.number().int().min(256).max(2048).optional().default(1024),
});
