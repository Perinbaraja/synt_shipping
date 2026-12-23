import { NextFunction, Request, Response } from 'express';
import {
  CallActivityQueryParams,
  ContractQueryParams,
  EnquiryQueryParams,
  LeadQueryParams,
  QuotationQueryParams,
  salesService,
} from '../services/sales.service';
import { UnauthorizedError } from '../utils/errors';

function requireTenantId(req: Request): string {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }
  return req.user.tenantId;
}

export class SalesController {
  async listLeads(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.listLeads(
        tenantId,
        req.query as unknown as LeadQueryParams
      );
      res.status(200).json({
        success: true,
        message: 'Lead companies retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async createLead(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.createLead(
        tenantId,
        req.body as Record<string, unknown>
      );
      res.status(201).json({
        success: true,
        message: 'Lead company created',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async bulkCreateLeads(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const { leads } = req.body as { leads: Record<string, unknown>[] };
      const data = await salesService.bulkCreateLeads(tenantId, leads);
      res.status(201).json({
        success: true,
        message: `${data.count} lead company record(s) imported`,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateLead(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.updateLead(
        tenantId,
        String(req.params.id ?? ''),
        req.body as Record<string, unknown>
      );
      res.status(200).json({
        success: true,
        message: 'Lead company updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async listEnquiries(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.listEnquiries(
        tenantId,
        req.query as unknown as EnquiryQueryParams
      );
      res.status(200).json({
        success: true,
        message: 'Enquiries retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async createEnquiry(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.createEnquiry(
        tenantId,
        req.body as Record<string, unknown>
      );
      res.status(201).json({
        success: true,
        message: 'Enquiry created',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateEnquiry(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.updateEnquiry(
        tenantId,
        String(req.params.id ?? ''),
        req.body as Record<string, unknown>
      );
      res.status(200).json({
        success: true,
        message: 'Enquiry updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async listQuotations(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.listQuotations(
        tenantId,
        req.query as unknown as QuotationQueryParams
      );
      res.status(200).json({
        success: true,
        message: 'Quotations retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async createQuotation(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.createQuotation(
        tenantId,
        req.body as Record<string, unknown>
      );
      res.status(201).json({
        success: true,
        message: 'Quotation created',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateQuotation(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.updateQuotation(
        tenantId,
        String(req.params.id ?? ''),
        req.body as Record<string, unknown>
      );
      res.status(200).json({
        success: true,
        message: 'Quotation updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async listCallActivities(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.listCallActivities(
        tenantId,
        req.query as unknown as CallActivityQueryParams
      );
      res.status(200).json({
        success: true,
        message: 'Call activities retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async listContracts(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.listContracts(
        tenantId,
        req.query as unknown as ContractQueryParams
      );
      res.status(200).json({
        success: true,
        message: 'Contracts retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async createContract(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.createContract(
        tenantId,
        req.body as Record<string, unknown>
      );
      res.status(201).json({
        success: true,
        message: 'Contract created',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateContract(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.updateContract(
        tenantId,
        String(req.params.id ?? ''),
        req.body as Record<string, unknown>
      );
      res.status(200).json({
        success: true,
        message: 'Contract updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllDashboardSalesQueues(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const financialYear =
        typeof req.query.financialYear === 'string'
          ? req.query.financialYear
          : '2026-27';

      const data = await salesService.getAllDashboardSalesQueues(
        tenantId,
        financialYear
      );
      res.status(200).json({
        success: true,
        message: 'All sales dashboard queues retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDashboardSalesQueue(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const queueKey = String(req.params.queueKey ?? '');
      const financialYear =
        typeof req.query.financialYear === 'string'
          ? req.query.financialYear
          : '2026-27';

      const data = await salesService.getDashboardSalesQueue(
        tenantId,
        queueKey,
        financialYear
      );
      res.status(200).json({
        success: true,
        message: 'Dashboard queue retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateQuotationStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const status =
        typeof req.body?.status === 'string' ? req.body.status.trim() : '';
      const data = await salesService.updateQuotationStatus(
        tenantId,
        String(req.params.id ?? ''),
        status || 'APPROVED'
      );
      res.status(200).json({
        success: true,
        message: `Quotation status updated to ${data.status}`,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async quickSearch(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const tenantId = requireTenantId(req);
      const data = await salesService.quickSearch(tenantId, {
        q: typeof req.query.q === 'string' ? req.query.q : '',
        searchBy:
          typeof req.query.searchBy === 'string' ? req.query.searchBy : '',
        financialYear:
          typeof req.query.financialYear === 'string'
            ? req.query.financialYear
            : undefined,
      });
      res.status(200).json({
        success: true,
        message: 'Quick search results retrieved',
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const salesController = new SalesController();
