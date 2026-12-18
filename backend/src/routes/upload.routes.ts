import { Router } from 'express';
import { deleteUploadController, uploadImageController } from '../controllers/upload.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { imageUploadMiddleware } from '../middleware/upload';
import { uploadRateLimiter } from '../config/rateLimit';
import { deleteUploadSchema } from '../validators/upload.validator';

const router = Router();
router.post(
  '/',
  requireAuth,
  uploadRateLimiter,
  imageUploadMiddleware.single('file'),
  uploadImageController
);
router.delete('/', requireAuth, validate(deleteUploadSchema), deleteUploadController);

export default router;
