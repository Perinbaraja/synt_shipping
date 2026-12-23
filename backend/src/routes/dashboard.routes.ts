import { Router } from 'express';
import { salesController } from '../controllers/sales.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/queues/sales', (req, res, next) =>
  salesController.getAllDashboardSalesQueues(req, res, next)
);

router.get('/queues/sales/:queueKey', (req, res, next) =>
  salesController.getDashboardSalesQueue(req, res, next)
);

router.get('/queues/*rest', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Dashboard queue retrieved',
    data: [],
  });
});

export { router as dashboardRouter };
