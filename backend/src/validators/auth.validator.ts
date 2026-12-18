import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(3, 'Username is required').max(60),
  password: z.string().min(1, 'Password is required').max(200),
});
