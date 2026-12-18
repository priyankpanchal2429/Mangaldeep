import { Request, Response } from 'express';
import { AUTH_COOKIE_NAME } from '../constants/defaults';
import { env } from '../config/env';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body as { username: string; password: string };
  const result = await AuthService.login(username, password);
  res.cookie(AUTH_COOKIE_NAME, result.token, getCookieOptions());
  sendSuccess(res, { admin: result.admin });
});

export const logoutController = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
  });
  sendSuccess(res, { loggedOut: true });
});

export const meController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  const admin = await AuthService.getAdminById(req.admin.sub);
  if (!admin) {
    throw new AppError('Admin not found', 401, 'UNAUTHORIZED');
  }
  sendSuccess(res, { admin });
});
