import { Router } from 'express';
import { tenantController } from '../controllers/tenant.controller';

const router = Router();

router.get('/tenant-config', (req, res, next) =>
  tenantController.getTenantConfig(req, res, next)
);

export { router as publicRouter };
