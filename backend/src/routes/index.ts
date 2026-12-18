import { Router } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import bannerRoutes from './banner.routes';
import settingsRoutes from './settings.routes';
import dashboardRoutes from './dashboard.routes';
import uploadRoutes from './upload.routes';
import qrRoutes from './qr.routes';
import healthRoutes from './health.routes';
import catalogVersionRoutes from './catalogVersion.routes';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/catalog', catalogVersionRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/categories', categoryRoutes);
apiRouter.use('/banners', bannerRoutes);
apiRouter.use('/settings', settingsRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/uploads', uploadRoutes);
apiRouter.use('/qr', qrRoutes);

export default apiRouter;
