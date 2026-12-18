import { Request, Response } from 'express';
import { SettingsService } from '../services/settings.service';
import { CatalogVersionService } from '../services/catalogVersion.service';
import { DashboardService } from '../services/dashboard.service';
import { QrService } from '../services/qr.service';
import { UploadService } from '../services/upload.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import { getDatabaseStatus } from '../config/db';

export const getSettingsController = asyncHandler(async (_req: Request, res: Response) => {
  // Always serve fresh settings so price-visibility & catalogEnabled changes take effect immediately
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const settings = await SettingsService.getPublicSettings();
  sendSuccess(res, settings);
});

export const updateSettingsController = asyncHandler(async (req: Request, res: Response) => {
  const settings = await SettingsService.updateSettings(req.body as Record<string, unknown>);
  sendSuccess(res, settings);
});

export const getCatalogVersionController = asyncHandler(async (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  const version = await CatalogVersionService.getCurrentVersion();
  sendSuccess(res, version);
});

export const getDashboardStatsController = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await DashboardService.getStats();
  sendSuccess(res, stats);
});

export const uploadImageController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError('Please attach an image file under the "file" field', 400, 'FILE_REQUIRED');
  }
  const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'products';
  const result = await UploadService.uploadImageBuffer(req.file.buffer, folder);
  sendSuccess(res, result, 201);
});

export const deleteUploadController = asyncHandler(async (req: Request, res: Response) => {
  const { publicId } = req.body as { publicId: string };
  await UploadService.deleteImage(publicId);
  sendSuccess(res, { deletedPublicId: publicId });
});

export const getQrController = asyncHandler(async (req: Request, res: Response) => {
  const format = (req.query.format as 'png' | 'svg' | 'data') ?? 'data';
  const size = Number(req.query.size ?? 1024);

  if (format === 'png') {
    const buffer = await QrService.generatePngBuffer(size);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'attachment; filename="mangaldeep-catalog-qr.png"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(buffer);
    return;
  }

  if (format === 'svg') {
    const svg = await QrService.generateSvg();
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mangaldeep-catalog-qr.svg"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(svg);
    return;
  }

  const data = await QrService.generateDataUrl(size);
  sendSuccess(res, data);
});

export const healthController = asyncHandler(async (_req: Request, res: Response) => {
  const dbStatus = getDatabaseStatus();
  const isHealthy = dbStatus === 'connected';
  sendSuccess(
    res,
    {
      status: isHealthy ? 'ok' : 'degraded',
      db: dbStatus,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    isHealthy ? 200 : 503
  );
});
