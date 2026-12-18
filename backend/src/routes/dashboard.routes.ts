import { Router } from 'express';
import { getDashboardStatsController } from '../controllers/dashboard.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.get('/stats', requireAuth, getDashboardStatsController);

export default router;
