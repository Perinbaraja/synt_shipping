import { ApiSuccessResponse } from '../types/auth.types';
import { TenantConfig } from '../types/tenant.types';
import { apiClient } from './apiClient';

export const tenantService = {
  async getTenantConfig(domain: string): Promise<TenantConfig> {
    const response = await apiClient.get<ApiSuccessResponse<TenantConfig>>(
      '/public/tenant-config',
      {
        params: { domain },
      }
    );
    return response.data.data;
  },
};
