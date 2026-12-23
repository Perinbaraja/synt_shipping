import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardKeys } from '../../hooks/useDashboardQueries';
import {
  CallActivityFilterParams,
  ContractFilterParams,
  EnquiryFilterParams,
  LeadFilterParams,
  QuotationFilterParams,
  salesService,
} from './salesService';
import {
  ContractRecord,
  EnquiryRecord,
  LeadCompany,
  QuotationRecord,
} from './salesTypes';

export const salesKeys = {
  all: ['sales'] as const,
  leads: (filters: LeadFilterParams = {}) =>
    [...salesKeys.all, 'leads', filters] as const,
  enquiries: (filters: EnquiryFilterParams = {}) =>
    [...salesKeys.all, 'enquiries', filters] as const,
  quotations: (filters: QuotationFilterParams = {}) =>
    [...salesKeys.all, 'quotations', filters] as const,
  callActivities: (filters: CallActivityFilterParams = {}) =>
    [...salesKeys.all, 'call-activities', filters] as const,
  contracts: (filters: ContractFilterParams = {}) =>
    [...salesKeys.all, 'contracts', filters] as const,
};

export function useLeads(filters: LeadFilterParams = {}) {
  return useQuery({
    queryKey: salesKeys.leads(filters),
    queryFn: () => salesService.getLeads(filters),
  });
}

export function useSaveLead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: LeadCompany) => salesService.saveLead(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: salesKeys.all });
      void client.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useBulkCreateLeads() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (leads: Omit<LeadCompany, 'id'>[]) =>
      salesService.bulkCreateLeads(leads),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: salesKeys.all });
      void client.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useEnquiries(filters: EnquiryFilterParams = {}) {
  return useQuery({
    queryKey: salesKeys.enquiries(filters),
    queryFn: () => salesService.getEnquiries(filters),
  });
}

export function useSaveEnquiry() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: EnquiryRecord) => salesService.saveEnquiry(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: salesKeys.all });
      void client.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useQuotations(filters: QuotationFilterParams = {}) {
  return useQuery({
    queryKey: salesKeys.quotations(filters),
    queryFn: () => salesService.getQuotations(filters),
  });
}

export function useSaveQuotation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: QuotationRecord) => salesService.saveQuotation(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: salesKeys.all });
      void client.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useCallActivities(filters: CallActivityFilterParams = {}) {
  return useQuery({
    queryKey: salesKeys.callActivities(filters),
    queryFn: () => salesService.getCallActivities(filters),
  });
}

export function useContracts(filters: ContractFilterParams = {}) {
  return useQuery({
    queryKey: salesKeys.contracts(filters),
    queryFn: () => salesService.getContracts(filters),
  });
}

export function useSaveContract() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: ContractRecord) => salesService.saveContract(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: salesKeys.all });
      void client.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}
