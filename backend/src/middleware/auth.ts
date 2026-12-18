import { Request, Response, NextFunction } from 'express';
import { AUTH_COOKIE_NAME } from '../constants/defaults';
import { AuthService, AuthTokenPayload } from '../services/auth.service';
import { AppError } from '../utils/AppError';

declare global {
  namespace Express {
    interface Request {
      admin?: AuthTokenPayload;
    }
  }
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  return null;
}

/**
 * Populates req.admin when a valid session cookie is present; silently continues for public callers.
 */
export async function attachAdminIfPresent(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next();
      return;
    }
    const payload = AuthService.verifyToken(token);
    const exists = await AuthService.getAdminById(payload.sub);
    if (exists) {
      req.admin = payload;
    }
    next();
  } catch {
    next();
  }
}

/**
 * Strictly requires a valid authenticated admin session cookie and active admin record in DB.
 */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }
    const payload = AuthService.verifyToken(token);
    const admin = await AuthService.getAdminById(payload.sub);
    if (!admin) {
      next(new AppError('Admin account no longer exists', 401, 'UNAUTHORIZED'));
      return;
    }
    req.admin = payload;
    next();
  } catch (err) {
    next(err);
  }
}
