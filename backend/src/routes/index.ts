import { Router } from 'express';
import { authRouter } from './auth.routes';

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

router.use('/auth', authRouter);

export { router as apiRouter };
