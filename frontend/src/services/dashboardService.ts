import axios from 'axios';
import { FinancialYear } from '../config/themeConfig';
import { ApiSuccessResponse } from '../types/auth.types';
import { apiClient } from './apiClient';

export type DashboardRow = Record<string, string | number | boolean | null | undefined>;

const FALLBACK_QUEUE_DATA: Record<string, DashboardRow[]> = {
  'sales/expired-followups': [
    {
      id: 'exp-1',
      module: 'LEAD COMPANY',
      followupDetails: 'HRLASER',
      followType: 'INITIAL',
      contactPerson: 'RAMSIVA',
      contactPersonEmail: '',
      contactPersonMobile: '7358546481',
      callDate: '07-07-2026',
      inTime: '',
      outTime: '',
      nextFollowupDate: '17-07-2026',
      callActivity: 'INITIAL VISIT',
      nextAction: '',
    },
    {
      id: 'exp-2',
      module: 'LEAD COMPANY',
      followupDetails: 'SELVARAJ EXPORT',
      followType: 'INITIAL',
      contactPerson: 'SEVARAJ',
      contactPersonEmail: '',
      contactPersonMobile: '96773 82919',
      callDate: '30-06-2026',
      inTime: '',
      outTime: '',
      nextFollowupDate: '10-07-2026',
      callActivity: 'INITIAL VISIT',
      nextAction: '',
    },
  ],
  'sales/quotation-pending-finalize': [
    {
      id: 'qpf-1',
      quotationNo: 'QTN/26-27/0014',
      quotationDate: '15-12-2026',
      versionNo: 'V2',
      versionDate: '16-12-2026',
      amount: '1,45,000.00',
      customer: 'HRLASER',
      shipmentDetails: 'EXP SEA FCL 1x40HC | CHENNAI -> HAMBURG',
    },
  ],
};

export const dashboardService = {
  async fetchAllSalesQueues(
    financialYear: FinancialYear
  ): Promise<Record<string, DashboardRow[]>> {
    const response = await apiClient.get<
      ApiSuccessResponse<Record<string, DashboardRow[]>>
    >('/dashboard/queues/sales', {
      params: { financialYear },
    });
    return response.data.data;
  },

  async fetchQueueRows(
    endpointKey: string,
    financialYear: FinancialYear
  ): Promise<DashboardRow[]> {
    try {
      const response = await apiClient.get<ApiSuccessResponse<DashboardRow[]>>(
        `/dashboard/queues/${endpointKey}`,
        {
          params: { financialYear },
        }
      );
      return response.data.data;
    } catch (error: unknown) {
      // Until dedicated dashboard queue endpoints are mounted on the backend,
      // gracefully fall back to preview rows or an empty array on 404.
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return FALLBACK_QUEUE_DATA[endpointKey] ?? [];
      }
      throw error;
    }
  },
};
