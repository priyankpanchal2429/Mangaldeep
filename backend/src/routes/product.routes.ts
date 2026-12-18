import { Router } from 'express';
import {
  listProductsController,
  getProductController,
  createProductController,
  updateProductController,
  deleteProductController,
} from '../controllers/product.controller';
import { attachAdminIfPresent, requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from '../validators/product.validator';

const router = Router();

router.get('/', attachAdminIfPresent, validate(productQuerySchema, 'query'), listProductsController);
router.get('/:id', attachAdminIfPresent, getProductController);
router.post('/', requireAuth, validate(createProductSchema), createProductController);
router.put('/:id', requireAuth, validate(updateProductSchema), updateProductController);
router.delete('/:id', requireAuth, deleteProductController);

export default router;
