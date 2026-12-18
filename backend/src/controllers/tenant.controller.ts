import { NextFunction, Request, Response } from 'express';
import { tenantService } from '../services/tenant.service';
import { ApiSuccessResponse } from '../types/auth.types';
import { PublicTenantConfig } from '../types/tenant.types';

export class TenantController {
  async getTenantConfig(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const queryDomain =
        typeof req.query.domain === 'string' ? req.query.domain : '';
      const rawDomain = queryDomain.trim() || req.hostname;

      const config = await tenantService.getTenantConfigByDomain(rawDomain);

      const response: ApiSuccessResponse<PublicTenantConfig> = {
        success: true,
        message: 'Tenant configuration retrieved',
        data: config,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const tenantController = new TenantController();
