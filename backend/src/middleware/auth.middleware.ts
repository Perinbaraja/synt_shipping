import { UserRole } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { tenantService } from '../services/tenant.service';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { verifyAccessToken } from '../utils/jwt';
import { toPublicUser } from '../utils/userMapper';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError(
        'Missing or invalid authorization header',
        'TOKEN_MISSING'
      );
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedError('Missing access token', 'TOKEN_MISSING');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedError(
        'Invalid or expired access token',
        'TOKEN_INVALID'
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive || user.tenantId !== payload.tenantId) {
      throw new UnauthorizedError(
        'User account is unavailable or inactive',
        'ACCOUNT_INACTIVE'
      );
    }

    const headerDomain = req.headers['x-tenant-domain'];
    if (typeof headerDomain === 'string' && headerDomain.trim()) {
      const tenant = await tenantService.getTenantConfigByDomain(headerDomain);
      if (user.tenantId !== tenant.id) {
        throw new UnauthorizedError(
          'Session does not belong to this tenant domain',
          'TENANT_MISMATCH'
        );
      }
    }

    req.user = toPublicUser(user);
    next();
  } catch (error) {
    next(error);
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ForbiddenError(
          'You do not have permission to access this resource',
          'INSUFFICIENT_PERMISSIONS'
        )
      );
      return;
    }

    next();
  };
}
