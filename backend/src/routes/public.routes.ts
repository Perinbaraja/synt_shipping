import { Router } from 'express';
import { z } from 'zod';
import { tenantController } from '../controllers/tenant.controller';
import { validateBody } from '../middleware/validate.middleware';
import { translateBatch } from '../services/translate.service';

const router = Router();

const translateSchema = z.object({
  targetLanguage: z.string().min(1),
  texts: z.array(z.string()).max(120),
});

router.get('/tenant-config', (req, res, next) =>
  tenantController.getTenantConfig(req, res, next)
);

router.post('/translate', validateBody(translateSchema), async (req, res, next) => {
  try {
    const { targetLanguage, texts } = req.body as z.infer<typeof translateSchema>;
    const translations = await translateBatch(targetLanguage, texts);
    res.status(200).json({
      success: true,
      message: 'Translations retrieved',
      data: translations,
    });
  } catch (error) {
    next(error);
  }
});

export { router as publicRouter };
