import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/createModuleSessionAudit', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Module session audited',
    data: {
      moduleKey: req.body?.moduleKey ?? 'UNKNOWN',
      auditedAt: new Date().toISOString(),
    },
  });
});

export { router as adminRouter };
