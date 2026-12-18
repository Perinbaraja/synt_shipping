import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from '../config/swagger';
import { adminRouter } from './admin.routes';
import { authRouter } from './auth.routes';
import { dashboardRouter } from './dashboard.routes';
import { publicRouter } from './public.routes';
import { salesRouter } from './sales.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SYNT SHIPPING API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/docs.json', (_req, res) => {
  res.status(200).json(swaggerSpec);
});

router.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'SYNT SHIPPING API Docs',
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
);

router.use('/public', publicRouter);
router.use('/auth', authRouter);
router.use('/sales', salesRouter);
router.use('/dashboard', dashboardRouter);
router.use('/admin', adminRouter);

export { router as apiRouter };
