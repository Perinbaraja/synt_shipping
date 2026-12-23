import { prisma } from '../config/prisma';
import { PublicTenantConfig } from '../types/tenant.types';
import { BadRequestError, NotFoundError } from '../utils/errors';
import { normalizeDomain } from '../utils/domain';

const CORS_CACHE_TTL_MS = 60_000;
const TENANT_CONFIG_CACHE_TTL_MS = 5 * 60_000;

interface CachedDomainEntry {
  allowed: boolean;
  expiresAt: number;
}

interface CachedTenantEntry {
  config: PublicTenantConfig;
  expiresAt: number;
}

class TenantService {
  private readonly corsDomainCache = new Map<string, CachedDomainEntry>();
  private readonly tenantConfigCache = new Map<string, CachedTenantEntry>();

  async getTenantConfigByDomain(
    rawDomain: string
  ): Promise<PublicTenantConfig> {
    const domain = normalizeDomain(rawDomain);
    if (!domain) {
      throw new BadRequestError(
        'A valid domain is required to resolve tenant configuration.',
        'INVALID_DOMAIN'
      );
    }

    const now = Date.now();
    const cached = this.tenantConfigCache.get(domain);
    if (cached && cached.expiresAt > now) {
      return cached.config;
    }

    const tenant = await prisma.tenant.findUnique({
      where: { domain },
      select: {
        id: true,
        name: true,
        logoUrl: true,
        faviconUrl: true,
        primaryColor: true,
      },
    });

    if (!tenant) {
      throw new NotFoundError(
        `No tenant configuration found for domain "${domain}".`,
        'TENANT_NOT_FOUND'
      );
    }

    this.tenantConfigCache.set(domain, {
      config: tenant,
      expiresAt: now + TENANT_CONFIG_CACHE_TTL_MS,
    });

    return tenant;
  }

  async isAllowedTenantDomain(rawHostname: string): Promise<boolean> {
    const domain = normalizeDomain(rawHostname);
    if (!domain) {
      return false;
    }

    const now = Date.now();
    const cached = this.corsDomainCache.get(domain);
    if (cached && cached.expiresAt > now) {
      return cached.allowed;
    }

    try {
      const tenant = await prisma.tenant.findUnique({
        where: { domain },
        select: { id: true },
      });
      const allowed = Boolean(tenant);
      this.corsDomainCache.set(domain, {
        allowed,
        expiresAt: now + CORS_CACHE_TTL_MS,
      });
      return allowed;
    } catch {
      return false;
    }
  }

  clearCorsCache(): void {
    this.corsDomainCache.clear();
  }
}

export const tenantService = new TenantService();
