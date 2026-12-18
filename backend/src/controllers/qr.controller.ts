import { Request, Response } from 'express';
import { QrService } from '../services/qr.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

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
