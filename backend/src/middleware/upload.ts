import multer from 'multer';
import { AppError } from '../utils/AppError';

const ALLOWED_CLIENT_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export const imageUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB strict ceiling
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_CLIENT_MIMES.has(file.mimetype)) {
      cb(new AppError('Only JPEG, PNG, WebP, and AVIF images are allowed', 400, 'INVALID_IMAGE_TYPE'));
      return;
    }
    cb(null, true);
  },
});
