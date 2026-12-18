import { Request, Response } from 'express';
import { SettingsService } from '../services/settings.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const getSettingsController = asyncHandler(async (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const settings = await SettingsService.getPublicSettings();
  sendSuccess(res, settings);
});

export const updateSettingsController = asyncHandler(async (req: Request, res: Response) => {
  const settings = await SettingsService.updateSettings(req.body as Record<string, unknown>);
  sendSuccess(res, settings);
});
