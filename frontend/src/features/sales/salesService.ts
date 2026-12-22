import { apiClient } from '../../services/apiClient';
import { ApiSuccessResponse } from '../../types/auth.types';
import {
  CallActivityRecord,
  ContractRecord,
  EnquiryRecord,
  LeadCompany,
  QuotationRecord,
} from './salesTypes';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface LeadFilterParams {
  companyName?: string;
  salesContact?: string;
  domesticOverseas?: string;
  country?: string;
  prospect?: string;
  leadSource?: string;
  statuses?: string[];
  cargoTypes?: string[];
  serviceTypes?: string[];
  createdFrom?: string;
  createdTo?: string;
  orderByField?: string;
  orderByDir?: 'ASC' | 'DSC';
}

export interface EnquiryFilterParams {
  enquiryNo?: string;
  fromDate?: string;
  toDate?: string;
  company?: string;
  contactName?: string;
  shipmentType?: string;
  enquiryProspect?: string;
  quotationSent?: string;
  statuses?: string[];
  financialYear?: string;
  orderByField?: string;
  orderByDir?: 'ASC' | 'DSC';
}

export interface QuotationFilterParams {
  quotationNo?: string;
  fromDate?: string;
  toDate?: string;
  quotationRef?: string;
  contactName?: string;
  shipmentType?: string;
  shipmentTerm?: string;
  statuses?: string[];
  customerType?: string;
  quotationType?: string;
  financialYear?: string;
  orderByField?: string;
  orderByDir?: 'ASC' | 'DSC';
}

export interface CallActivityFilterParams {
  modules?: string[];
  fromDate?: string;
  toDate?: string;
}

export interface ContractFilterParams {
  transactionType?: string;
  contractRef?: string;
  applicableTo?: string;
  extCompany?: string;
  statuses?: string[];
}

function serializeParams(
  params: Record<string, string | string[] | undefined>
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      if (value.length > 0) result[key] = value.join(',');
    } else if (typeof value === 'string' && value.trim()) {
      result[key] = value.trim();
    }
  }
  return result;
}

export const salesService = {
  async getLeads(filters: LeadFilterParams = {}): Promise<LeadCompany[]> {
    const response = await apiClient.get<ApiSuccessResponse<LeadCompany[]>>(
      '/sales/leads',
      {
        params: serializeParams({
          ...filters,
          statuses: filters.statuses,
          cargoTypes: filters.cargoTypes,
          serviceTypes: filters.serviceTypes,
        }),
      }
    );
    return response.data.data;
  },

  async saveLead(payload: LeadCompany): Promise<LeadCompany> {
    if (UUID_REGEX.test(payload.id)) {
      const response = await apiClient.put<ApiSuccessResponse<LeadCompany>>(
        `/sales/leads/${payload.id}`,
        payload
      );
      return response.data.data;
    }
    const { id: _tempId, ...createPayload } = payload;
    const response = await apiClient.post<ApiSuccessResponse<LeadCompany>>(
      '/sales/leads',
      createPayload
    );
    return response.data.data;
  },

  async bulkCreateLeads(
    leads: Omit<LeadCompany, 'id'>[]
  ): Promise<{ count: number }> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ count: number }>
    >('/sales/leads/bulk', { leads });
    return response.data.data;
  },

  async getEnquiries(
    filters: EnquiryFilterParams = {}
  ): Promise<EnquiryRecord[]> {
    const response = await apiClient.get<ApiSuccessResponse<EnquiryRecord[]>>(
      '/sales/enquiries',
      {
        params: serializeParams({
          ...filters,
          statuses: filters.statuses,
        }),
      }
    );
    return response.data.data;
  },

  async saveEnquiry(payload: EnquiryRecord): Promise<EnquiryRecord> {
    if (UUID_REGEX.test(payload.id)) {
      const response = await apiClient.put<ApiSuccessResponse<EnquiryRecord>>(
        `/sales/enquiries/${payload.id}`,
        payload
      );
      return response.data.data;
    }
    const { id: _tempId, ...createPayload } = payload;
    const response = await apiClient.post<ApiSuccessResponse<EnquiryRecord>>(
      '/sales/enquiries',
      createPayload
    );
    return response.data.data;
  },

  async getQuotations(
    filters: QuotationFilterParams = {}
  ): Promise<QuotationRecord[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<QuotationRecord[]>
    >('/sales/quotations', {
      params: serializeParams({
        ...filters,
        statuses: filters.statuses,
      }),
    });
    return response.data.data;
  },

  async saveQuotation(payload: QuotationRecord): Promise<QuotationRecord> {
    if (UUID_REGEX.test(payload.id)) {
      const response = await apiClient.put<ApiSuccessResponse<QuotationRecord>>(
        `/sales/quotations/${payload.id}`,
        payload
      );
      return response.data.data;
    }
    const { id: _tempId, ...createPayload } = payload;
    const response = await apiClient.post<ApiSuccessResponse<QuotationRecord>>(
      '/sales/quotations',
      createPayload
    );
    return response.data.data;
  },

  async updateQuotationStatus(
    id: string,
    status: string
  ): Promise<{ id: string; quotationNo: string; status: string }> {
    const response = await apiClient.patch<
      ApiSuccessResponse<{ id: string; quotationNo: string; status: string }>
    >(`/sales/quotations/${id}/status`, { status });
    return response.data.data;
  },

  async getCallActivities(
    filters: CallActivityFilterParams = {}
  ): Promise<CallActivityRecord[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<CallActivityRecord[]>
    >('/sales/call-activities', {
      params: serializeParams({
        ...filters,
        modules: filters.modules,
      }),
    });
    return response.data.data;
  },

  async getContracts(
    filters: ContractFilterParams = {}
  ): Promise<ContractRecord[]> {
    const response = await apiClient.get<ApiSuccessResponse<ContractRecord[]>>(
      '/sales/contracts',
      {
        params: serializeParams({
          ...filters,
          statuses: filters.statuses,
        }),
      }
    );
    return response.data.data;
  },

  async saveContract(payload: ContractRecord): Promise<ContractRecord> {
    if (UUID_REGEX.test(payload.id)) {
      const response = await apiClient.put<ApiSuccessResponse<ContractRecord>>(
        `/sales/contracts/${payload.id}`,
        payload
      );
      return response.data.data;
    }
    const { id: _tempId, ...createPayload } = payload;
    const response = await apiClient.post<ApiSuccessResponse<ContractRecord>>(
      '/sales/contracts',
      createPayload
    );
    return response.data.data;
  },

  async quickSearch(params: {
    q: string;
    searchBy?: string;
    financialYear?: string;
  }): Promise<QuickSearchResult[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<QuickSearchResult[]>
    >('/sales/quick-search', {
      params: serializeParams({
        q: params.q,
        searchBy: params.searchBy,
        financialYear: params.financialYear,
      }),
    });
    return response.data.data;
  },
};

export interface QuickSearchResult {
  id: string;
  entityType: 'LEAD' | 'ENQUIRY' | 'QUOTATION' | 'CONTRACT';
  moduleKey:
    | 'LEADCOMPANY_DETAIL'
    | 'ENQUIRY_DETAIL'
    | 'QUOTATION_DETAIL'
    | 'CONTRACT_DETAIL';
  referenceNo: string;
  title: string;
  subtitle: string;
  status: string;
  date: string;
}
