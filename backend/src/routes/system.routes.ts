import { Router } from 'express';
import {
  getSettingsController,
  updateSettingsController,
  getCatalogVersionController,
  getDashboardStatsController,
  uploadImageController,
  deleteUploadController,
  getQrController,
  healthController,
} from '../controllers/system.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { imageUploadMiddleware } from '../middleware/upload';
import { uploadRateLimiter } from '../config/rateLimit';
import {
  updateSettingsSchema,
  deleteUploadSchema,
  qrQuerySchema,
} from '../validators/schemas';

const router = Router();

router.get('/health', healthController);
router.get('/catalog/version', getCatalogVersionController);
router.get('/settings', getSettingsController);
router.put('/settings', requireAuth, validate(updateSettingsSchema), updateSettingsController);
router.get('/dashboard/stats', requireAuth, getDashboardStatsController);
router.post(
  '/uploads',
  requireAuth,
  uploadRateLimiter,
  imageUploadMiddleware.single('file'),
  uploadImageController
);
router.delete('/uploads', requireAuth, validate(deleteUploadSchema), deleteUploadController);
router.get('/qr', requireAuth, validate(qrQuerySchema, 'query'), getQrController);

export default router;
