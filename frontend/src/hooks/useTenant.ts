import { useQuery } from '@tanstack/react-query';
import { tenantService } from '../services/tenantService';
import { TenantConfig } from '../types/tenant.types';
import { resolveTenantDomain } from '../utils/tenantDomain';

export { resolveTenantDomain };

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
