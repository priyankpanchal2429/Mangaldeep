import { Request, Response, NextFunction } from 'express';
import { getAllowedOrigins } from '../config/env';
import { AppError } from '../utils/AppError';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const allowedOrigins = new Set(getAllowedOrigins());

/**
 * Defense-in-depth CSRF protection for cookie-authenticated mutations.
 * Verifies the Origin header (or Referer origin) matches the allowlist when present.
 */
export function csrfOriginCheck(req: Request, _res: Response, next: NextFunction): void {
  if (!UNSAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.headers.origin;
  if (origin) {
    const normalized = origin.replace(/\/+$/, '');
    if (!allowedOrigins.has(normalized)) {
      next(new AppError('Cross-site request blocked', 403, 'CSRF_BLOCKED'));
      return;
    }
    next();
    return;
  }

  const referer = req.headers.referer;
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin.replace(/\/+$/, '');
      if (!allowedOrigins.has(refOrigin)) {
        next(new AppError('Cross-site request blocked', 403, 'CSRF_BLOCKED'));
        return;
      }
    } catch {
      next(new AppError('Invalid referer header', 403, 'CSRF_BLOCKED'));
      return;
    }
  }

  next();
}
