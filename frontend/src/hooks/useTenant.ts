import { useQuery } from '@tanstack/react-query';
import { tenantService } from '../services/tenantService';
import { TenantConfig } from '../types/tenant.types';
import { appEnv } from '../utils/env';

export function resolveTenantDomain(): string {
  const hostname = window.location.hostname.trim().toLowerCase();
  if (hostname === 'localhost' && appEnv.devDomain) {
    return appEnv.devDomain.trim().toLowerCase();
  }
  return hostname;
}

export interface UseTenantResult {
  tenant: TenantConfig | null;
  domain: string;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
}

export function useTenant(): UseTenantResult {
  const domain = resolveTenantDomain();

  const query = useQuery<TenantConfig>({
    queryKey: ['tenant-config', domain],
    queryFn: () => tenantService.getTenantConfig(domain),
    staleTime: Infinity,
    retry: false,
  });

  return {
    tenant: query.data ?? null,
    domain,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
