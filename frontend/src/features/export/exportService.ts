import { apiClient } from '../../services/apiClient';
import {
  ExportAwbRecord,
  ExportBillRecord,
  ExportBlRecord,
  ExportBookingRecord,
  ExportConsolRecord,
} from './exportTypes';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ExportBookingFilters {
  bookingNo?: string;
  bookingRef?: string;
  shipmentType?: string;
  status?: string;
  originPort?: string;
  destinationPort?: string;
  shipper?: string;
  fromDate?: string;
  toDate?: string;
  consolEligible?: string;
  consolAgent?: string;
  consolMode?: string;
  consolRef?: string;
  financialYear?: string;
}

export interface ExportBlFilters {
  blNo?: string;
  fromDate?: string;
  toDate?: string;
  bookingNo?: string;
  bookingRef?: string;
  status?: string;
  blRef?: string;
  containerNo?: string;
  bookingFrom?: string;
  bookingTo?: string;
  blType?: string;
  companyType?: string;
  shipmentType?: string;
  financialYear?: string;
  orderBy?: string;
  orderDir?: string;
}

export interface ExportAwbFilters {
  awbNo?: string;
  fromDate?: string;
  toDate?: string;
  bookingNo?: string;
  bookingRef?: string;
  status?: string;
  awbRef?: string;
  awbType?: string;
  bookingFrom?: string;
  bookingTo?: string;
  companyType?: string;
  financialYear?: string;
  orderBy?: string;
  orderDir?: string;
}

export interface ExportConsolFilters {
  consolType?: string;
  fromDate?: string;
  toDate?: string;
  masterBookingNo?: string;
  houseBookingNo?: string;
  consolAgent?: string;
  originPort?: string;
  destinationPort?: string;
  status?: string;
  consolMode?: string;
  mblMawbNo?: string;
  orderBy?: string;
  orderDir?: string;
}

export interface ExportBillFilters {
  billNo?: string;
  bookingNo?: string;
  bookingRef?: string;
  status?: string;
  billFromDate?: string;
  billToDate?: string;
  bookingFromDate?: string;
  bookingToDate?: string;
  companyType?: string;
  companyName?: string;
  applicableTo?: string;
  financialYear?: string;
  containerNos?: string;
  billType?: string;
  shipmentType?: string;
  sbNo?: string;
  beNo?: string;
  hblNo?: string;
  mblNo?: string;
  invoiceNo?: string;
  hawbNo?: string;
  mawbNo?: string;
  orderBy?: string;
  orderDir?: string;
}

function cleanParams(params: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v && v.trim()) out[k] = v.trim();
  }
  return out;
}

export const exportService = {
  async listBookings(filters: ExportBookingFilters = {}): Promise<ExportBookingRecord[]> {
    const res = await apiClient.get<ApiEnvelope<ExportBookingRecord[]>>('/export/bookings', {
      params: cleanParams(filters as Record<string, string | undefined>),
    });
    return res.data.data;
  },

  async getBooking(id: string): Promise<ExportBookingRecord> {
    const res = await apiClient.get<ApiEnvelope<ExportBookingRecord>>(`/export/bookings/${id}`);
    return res.data.data;
  },

  async createBooking(payload: Record<string, unknown>): Promise<ExportBookingRecord> {
    const res = await apiClient.post<ApiEnvelope<ExportBookingRecord>>('/export/bookings', payload);
    return res.data.data;
  },

  async updateBooking(id: string, payload: Record<string, unknown>): Promise<ExportBookingRecord> {
    const res = await apiClient.put<ApiEnvelope<ExportBookingRecord>>(
      `/export/bookings/${id}`,
      payload
    );
    return res.data.data;
  },

  async cloneBooking(id: string): Promise<ExportBookingRecord> {
    const res = await apiClient.post<ApiEnvelope<ExportBookingRecord>>(
      `/export/bookings/${id}/clone`
    );
    return res.data.data;
  },

  async listBls(filters: ExportBlFilters = {}): Promise<ExportBlRecord[]> {
    const res = await apiClient.get<ApiEnvelope<ExportBlRecord[]>>('/export/bls', {
      params: cleanParams(filters as Record<string, string | undefined>),
    });
    return res.data.data;
  },

  async createBl(payload: Record<string, unknown>): Promise<ExportBlRecord> {
    const res = await apiClient.post<ApiEnvelope<ExportBlRecord>>('/export/bls', payload);
    return res.data.data;
  },

  async toggleBlUnlock(id: string): Promise<ExportBlRecord> {
    const res = await apiClient.patch<ApiEnvelope<ExportBlRecord>>(`/export/bls/${id}/unlock`);
    return res.data.data;
  },

  async listAwbs(filters: ExportAwbFilters = {}): Promise<ExportAwbRecord[]> {
    const res = await apiClient.get<ApiEnvelope<ExportAwbRecord[]>>('/export/awbs', {
      params: cleanParams(filters as Record<string, string | undefined>),
    });
    return res.data.data;
  },

  async createAwb(payload: Record<string, unknown>): Promise<ExportAwbRecord> {
    const res = await apiClient.post<ApiEnvelope<ExportAwbRecord>>('/export/awbs', payload);
    return res.data.data;
  },

  async listConsolidations(filters: ExportConsolFilters = {}): Promise<ExportConsolRecord[]> {
    const res = await apiClient.get<ApiEnvelope<ExportConsolRecord[]>>('/export/consolidations', {
      params: cleanParams(filters as Record<string, string | undefined>),
    });
    return res.data.data;
  },

  async createConsolidation(payload: {
    bookingIds: string[];
    consolType?: string;
    consolAgent?: string;
    consolMode?: string;
    consolRef?: string;
    mblMawbNo?: string;
  }): Promise<ExportConsolRecord> {
    const res = await apiClient.post<ApiEnvelope<ExportConsolRecord>>(
      '/export/consolidations',
      payload
    );
    return res.data.data;
  },

  async listBills(filters: ExportBillFilters = {}): Promise<ExportBillRecord[]> {
    const res = await apiClient.get<ApiEnvelope<ExportBillRecord[]>>('/export/bills', {
      params: cleanParams(filters as Record<string, string | undefined>),
    });
    return res.data.data;
  },

  async createBill(payload: Record<string, unknown>): Promise<ExportBillRecord> {
    const res = await apiClient.post<ApiEnvelope<ExportBillRecord>>('/export/bills', payload);
    return res.data.data;
  },

  async toggleBillUnlock(id: string): Promise<ExportBillRecord> {
    const res = await apiClient.patch<ApiEnvelope<ExportBillRecord>>(`/export/bills/${id}/unlock`);
    return res.data.data;
  },
};
