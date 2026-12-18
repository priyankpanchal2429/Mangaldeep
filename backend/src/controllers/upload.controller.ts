import { Request, Response } from 'express';
import { UploadService } from '../services/upload.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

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
