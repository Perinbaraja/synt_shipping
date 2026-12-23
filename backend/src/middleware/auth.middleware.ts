import { UserRole } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { tenantService } from '../services/tenant.service';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { verifyAccessToken } from '../utils/jwt';
import { toPublicUser } from '../utils/userMapper';
import { PublicUser } from '../types/auth.types';

const AUTH_USER_CACHE_TTL_MS = 60_000;
const authUserCache = new Map<string, { user: PublicUser; expiresAt: number }>();

export function invalidateAuthUserCache(userId: string): void {
  authUserCache.delete(userId);
}

async function getCachedActiveUser(userId: string): Promise<PublicUser | null> {
  const now = Date.now();
  const cached = authUserCache.get(userId);
  if (cached && cached.expiresAt > now) {
    return cached.user;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user || !user.isActive) {
    authUserCache.delete(userId);
    return null;
  }

  const publicUser = toPublicUser(user);
  authUserCache.set(userId, {
    user: publicUser,
    expiresAt: now + AUTH_USER_CACHE_TTL_MS,
  });
  return publicUser;
}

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

    const headerDomain = req.headers['x-tenant-domain'];
    const domainStr =
      typeof headerDomain === 'string' && headerDomain.trim()
        ? headerDomain.trim()
        : null;

    const [user, tenant] = await Promise.all([
      getCachedActiveUser(payload.sub),
      domainStr ? tenantService.getTenantConfigByDomain(domainStr) : Promise.resolve(null),
    ]);

    if (!user || user.tenantId !== payload.tenantId) {
      throw new UnauthorizedError(
        'User account is unavailable or inactive',
        'ACCOUNT_INACTIVE'
      );
    }

    if (tenant && user.tenantId !== tenant.id) {
      throw new UnauthorizedError(
        'Session does not belong to this tenant domain',
        'TENANT_MISMATCH'
      );
    }

    req.user = user;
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
