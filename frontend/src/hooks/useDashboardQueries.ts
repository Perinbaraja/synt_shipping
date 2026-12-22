import { useQuery } from '@tanstack/react-query';
import { FinancialYear } from '../config/themeConfig';
import {
  DashboardRow,
  dashboardService,
} from '../services/dashboardService';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  queues: () => [...dashboardKeys.all, 'queues'] as const,
  queue: (endpointKey: string, financialYear: FinancialYear) =>
    [...dashboardKeys.queues(), endpointKey, financialYear] as const,
};

interface UseDashboardQueueOptions {
  endpointKey: string;
  financialYear: FinancialYear;
  enabled: boolean;
}

export function useDashboardQueueQuery({
  endpointKey,
  financialYear,
  enabled,
}: UseDashboardQueueOptions) {
  return useQuery<DashboardRow[]>({
    queryKey: dashboardKeys.queue(endpointKey, financialYear),
    queryFn: () => dashboardService.fetchQueueRows(endpointKey, financialYear),
    enabled,
    staleTime: 5 * 60_000,
  });
}
