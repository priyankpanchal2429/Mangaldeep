import rateLimit from 'express-rate-limit';

/**
 * Standard API rate limiter for public catalog reads.
 */
export const publicApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please wait a moment and try again.',
    },
  },
});

/**
 * Strict brute-force protection for admin authentication.
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    error: {
      code: 'LOGIN_RATE_LIMIT',
      message: 'Too many failed login attempts. Please try again after 15 minutes.',
    },
  },
});

/**
 * Rate limiter for authenticated media uploads to protect Cloudinary quota.
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'UPLOAD_RATE_LIMIT',
      message: 'Upload limit reached temporarily. Please try again shortly.',
    },
  },
});
