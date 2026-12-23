import { NextFunction, Request, Response } from 'express';
import {
  ExportAwbQueryParams,
  ExportBillQueryParams,
  ExportBlQueryParams,
  ExportBookingQueryParams,
  ExportConsolQueryParams,
  exportService,
} from '../services/export.service';
import { UnauthorizedError } from '../utils/errors';

function requireTenantId(req: Request): { tenantId: string; email: string } {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }
  return { tenantId: req.user.tenantId, email: req.user.email };
}

export class ExportController {
  // ─── BOOKINGS ───────────────────────────────────────────────────────────────
  async listBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.listBookings(
        tenantId,
        req.query as unknown as ExportBookingQueryParams
      );
      res.status(200).json({ success: true, message: 'Export bookings retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  async getBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.getBookingById(tenantId, String(req.params.id));
      res.status(200).json({ success: true, message: 'Export booking retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  async createBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId, email } = requireTenantId(req);
      const data = await exportService.createBooking(
        tenantId,
        req.body as Record<string, unknown>,
        email
      );
      res.status(201).json({ success: true, message: 'Export booking created', data });
    } catch (error) {
      next(error);
    }
  }

  async updateBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId, email } = requireTenantId(req);
      const data = await exportService.updateBooking(
        tenantId,
        String(req.params.id),
        req.body as Record<string, unknown>,
        email
      );
      res.status(200).json({ success: true, message: 'Export booking updated', data });
    } catch (error) {
      next(error);
    }
  }

  async cloneBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId, email } = requireTenantId(req);
      const data = await exportService.cloneBooking(tenantId, String(req.params.id), email);
      res.status(201).json({ success: true, message: 'Export booking cloned', data });
    } catch (error) {
      next(error);
    }
  }

  // ─── BILL OF LADING ─────────────────────────────────────────────────────────
  async listBls(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.listBls(
        tenantId,
        req.query as unknown as ExportBlQueryParams
      );
      res.status(200).json({ success: true, message: 'Export BLs retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  async createBl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.createBl(tenantId, req.body as Record<string, unknown>);
      res.status(201).json({ success: true, message: 'Export BL created', data });
    } catch (error) {
      next(error);
    }
  }

  async toggleBlUnlock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.toggleBlUnlock(tenantId, String(req.params.id));
      res.status(200).json({ success: true, message: 'Export BL lock status updated', data });
    } catch (error) {
      next(error);
    }
  }

  // ─── AIRWAY BILL ────────────────────────────────────────────────────────────
  async listAwbs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.listAwbs(
        tenantId,
        req.query as unknown as ExportAwbQueryParams
      );
      res.status(200).json({ success: true, message: 'Export AWBs retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  async createAwb(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.createAwb(tenantId, req.body as Record<string, unknown>);
      res.status(201).json({ success: true, message: 'Export AWB created', data });
    } catch (error) {
      next(error);
    }
  }

  // ─── CONSOLIDATION ──────────────────────────────────────────────────────────
  async listConsolidations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.listConsolidations(
        tenantId,
        req.query as unknown as ExportConsolQueryParams
      );
      res.status(200).json({ success: true, message: 'Export consolidations retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  async createConsolidation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.createConsolidation(
        tenantId,
        req.body as {
          bookingIds: string[];
          consolType?: string;
          consolAgent?: string;
          consolMode?: string;
          consolRef?: string;
          mblMawbNo?: string;
        }
      );
      res.status(201).json({ success: true, message: 'Master consolidation created', data });
    } catch (error) {
      next(error);
    }
  }

  // ─── BILLING ────────────────────────────────────────────────────────────────
  async listBills(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.listBills(
        tenantId,
        req.query as unknown as ExportBillQueryParams
      );
      res.status(200).json({ success: true, message: 'Export bills retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  async createBill(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.createBill(tenantId, req.body as Record<string, unknown>);
      res.status(201).json({ success: true, message: 'Export bill created', data });
    } catch (error) {
      next(error);
    }
  }

  async toggleBillUnlock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = requireTenantId(req);
      const data = await exportService.toggleBillUnlock(tenantId, String(req.params.id));
      res.status(200).json({ success: true, message: 'Export bill lock status updated', data });
    } catch (error) {
      next(error);
    }
  }
}

export const exportController = new ExportController();
