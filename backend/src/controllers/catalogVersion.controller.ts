import { Request, Response } from 'express';
import { CatalogVersionService } from '../services/catalogVersion.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const getCatalogVersionController = asyncHandler(async (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  const version = await CatalogVersionService.getCurrentVersion();
  sendSuccess(res, version);
});
