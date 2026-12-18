import { Router } from 'express';
import {
  listCategoriesController,
  getCategoryController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from '../controllers/category.controller';
import { attachAdminIfPresent, requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createCategorySchema,
  updateCategorySchema,
  deleteCategoryQuerySchema,
} from '../validators/category.validator';

const router = Router();

router.get('/', attachAdminIfPresent, listCategoriesController);
router.get('/:id', attachAdminIfPresent, getCategoryController);
router.post('/', requireAuth, validate(createCategorySchema), createCategoryController);
router.put('/:id', requireAuth, validate(updateCategorySchema), updateCategoryController);
router.delete(
  '/:id',
  requireAuth,
  validate(deleteCategoryQuerySchema, 'query'),
  deleteCategoryController
);

export default router;
