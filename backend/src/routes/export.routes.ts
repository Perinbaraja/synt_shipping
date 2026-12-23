import { Router } from 'express';
import { exportController } from '../controllers/export.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  createConsolidationPayloadSchema,
  exportAwbPayloadSchema,
  exportBillPayloadSchema,
  exportBlPayloadSchema,
  exportBookingPayloadSchema,
} from '../validators/export.validator';

const router = Router();

router.use(authenticate);

// Bookings
router.get('/bookings', (req, res, next) => exportController.listBookings(req, res, next));
router.get('/bookings/:id', (req, res, next) => exportController.getBooking(req, res, next));
router.post('/bookings', validateBody(exportBookingPayloadSchema), (req, res, next) =>
  exportController.createBooking(req, res, next)
);
router.put('/bookings/:id', validateBody(exportBookingPayloadSchema), (req, res, next) =>
  exportController.updateBooking(req, res, next)
);
router.post('/bookings/:id/clone', (req, res, next) =>
  exportController.cloneBooking(req, res, next)
);

// Bill of Lading
router.get('/bls', (req, res, next) => exportController.listBls(req, res, next));
router.post('/bls', validateBody(exportBlPayloadSchema), (req, res, next) =>
  exportController.createBl(req, res, next)
);
router.patch('/bls/:id/unlock', (req, res, next) =>
  exportController.toggleBlUnlock(req, res, next)
);

// Airway Bill
router.get('/awbs', (req, res, next) => exportController.listAwbs(req, res, next));
router.post('/awbs', validateBody(exportAwbPayloadSchema), (req, res, next) =>
  exportController.createAwb(req, res, next)
);

// Consolidation
router.get('/consolidations', (req, res, next) =>
  exportController.listConsolidations(req, res, next)
);
router.post(
  '/consolidations',
  validateBody(createConsolidationPayloadSchema),
  (req, res, next) => exportController.createConsolidation(req, res, next)
);

// Billing
router.get('/bills', (req, res, next) => exportController.listBills(req, res, next));
router.post('/bills', validateBody(exportBillPayloadSchema), (req, res, next) =>
  exportController.createBill(req, res, next)
);
router.patch('/bills/:id/unlock', (req, res, next) =>
  exportController.toggleBillUnlock(req, res, next)
);

export default router;
