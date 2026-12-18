import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from '../config/swagger';
import { authRouter } from './auth.routes';
import { publicRouter } from './public.routes';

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

export { router as apiRouter };
