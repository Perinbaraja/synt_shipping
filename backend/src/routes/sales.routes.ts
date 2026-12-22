import { Router } from 'express';
import { salesController } from '../controllers/sales.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  bulkLeadCompanyPayloadSchema,
  contractPayloadSchema,
  enquiryPayloadSchema,
  leadCompanyPayloadSchema,
  quotationPayloadSchema,
} from '../validators/sales.validator';

const router = Router();

router.use(authenticate);

router.get('/leads', (req, res, next) =>
  salesController.listLeads(req, res, next)
);
router.post('/leads', validateBody(leadCompanyPayloadSchema), (req, res, next) =>
  salesController.createLead(req, res, next)
);
router.post(
  '/leads/bulk',
  validateBody(bulkLeadCompanyPayloadSchema),
  (req, res, next) => salesController.bulkCreateLeads(req, res, next)
);
router.put('/leads/:id', validateBody(leadCompanyPayloadSchema), (req, res, next) =>
  salesController.updateLead(req, res, next)
);

router.get('/enquiries', (req, res, next) =>
  salesController.listEnquiries(req, res, next)
);
router.post('/enquiries', validateBody(enquiryPayloadSchema), (req, res, next) =>
  salesController.createEnquiry(req, res, next)
);
router.put('/enquiries/:id', validateBody(enquiryPayloadSchema), (req, res, next) =>
  salesController.updateEnquiry(req, res, next)
);

router.get('/quotations', (req, res, next) =>
  salesController.listQuotations(req, res, next)
);
router.post('/quotations', validateBody(quotationPayloadSchema), (req, res, next) =>
  salesController.createQuotation(req, res, next)
);
router.put('/quotations/:id', validateBody(quotationPayloadSchema), (req, res, next) =>
  salesController.updateQuotation(req, res, next)
);
router.patch('/quotations/:id/status', (req, res, next) =>
  salesController.updateQuotationStatus(req, res, next)
);

router.get('/call-activities', (req, res, next) =>
  salesController.listCallActivities(req, res, next)
);

router.get('/contracts', (req, res, next) =>
  salesController.listContracts(req, res, next)
);
router.post('/contracts', validateBody(contractPayloadSchema), (req, res, next) =>
  salesController.createContract(req, res, next)
);
router.put('/contracts/:id', validateBody(contractPayloadSchema), (req, res, next) =>
  salesController.updateContract(req, res, next)
);

router.get('/quick-search', (req, res, next) =>
  salesController.quickSearch(req, res, next)
);

export { router as salesRouter };
