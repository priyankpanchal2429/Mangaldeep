import { Router } from 'express';
import { getSettingsController, updateSettingsController } from '../controllers/settings.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateSettingsSchema } from '../validators/settings.validator';

const router = Router();
router.get('/', getSettingsController);
router.put('/', requireAuth, validate(updateSettingsSchema), updateSettingsController);

export default router;
