import { Router } from 'express';
import {
  listBannersController,
  createBannerController,
  updateBannerController,
  deleteBannerController,
} from '../controllers/banner.controller';
import { attachAdminIfPresent, requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  bannerQuerySchema,
  createBannerSchema,
  updateBannerSchema,
} from '../validators/banner.validator';

const router = Router();

router.get('/', attachAdminIfPresent, validate(bannerQuerySchema, 'query'), listBannersController);
router.post('/', requireAuth, validate(createBannerSchema), createBannerController);
router.put('/:id', requireAuth, validate(updateBannerSchema), updateBannerController);
router.delete('/:id', requireAuth, deleteBannerController);

export default router;
