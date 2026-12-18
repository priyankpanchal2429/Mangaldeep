import { Router } from 'express';
import { loginController, logoutController, meController } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginSchema } from '../validators/schemas';
import { loginRateLimiter } from '../config/rateLimit';

const router = Router();

router.post('/login', loginRateLimiter, validate(loginSchema), loginController);
router.post('/logout', logoutController);
router.get('/me', requireAuth, meController);

export default router;
