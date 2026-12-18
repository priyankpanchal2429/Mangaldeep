import { Router } from 'express';
import { getCatalogVersionController } from '../controllers/catalogVersion.controller';

const router = Router();
router.get('/version', getCatalogVersionController);

export default router;
