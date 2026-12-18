import { Router } from 'express';
import { getQrController } from '../controllers/qr.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { qrQuerySchema } from '../validators/qr.validator';

const router = Router();
router.get('/', requireAuth, validate(qrQuerySchema, 'query'), getQrController);

export default router;
