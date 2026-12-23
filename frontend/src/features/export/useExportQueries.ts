import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ExportAwbFilters,
  ExportBillFilters,
  ExportBlFilters,
  ExportBookingFilters,
  ExportConsolFilters,
  exportService,
} from './exportService';

export const exportQueryKeys = {
  bookings: (filters: ExportBookingFilters) => ['export', 'bookings', filters] as const,
  booking: (id: string) => ['export', 'booking', id] as const,
  bls: (filters: ExportBlFilters) => ['export', 'bls', filters] as const,
  awbs: (filters: ExportAwbFilters) => ['export', 'awbs', filters] as const,
  consolidations: (filters: ExportConsolFilters) => ['export', 'consolidations', filters] as const,
  bills: (filters: ExportBillFilters) => ['export', 'bills', filters] as const,
};

export function useExportBookingsQuery(filters: ExportBookingFilters) {
  return useQuery({
    queryKey: exportQueryKeys.bookings(filters),
    queryFn: () => exportService.listBookings(filters),
  });
}

export function useExportBookingDetailQuery(id?: string) {
  return useQuery({
    queryKey: exportQueryKeys.booking(id || ''),
    queryFn: () => exportService.getBooking(id!),
    enabled: Boolean(id),
  });
}

export function useCreateExportBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => exportService.createBooking(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'bookings'] });
    },
  });
}

export function useUpdateExportBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      exportService.updateBooking(id, payload),
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({ queryKey: ['export', 'bookings'] });
      void qc.invalidateQueries({ queryKey: exportQueryKeys.booking(vars.id) });
    },
  });
}

export function useCloneExportBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => exportService.cloneBooking(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'bookings'] });
    },
  });
}

export function useExportBlsQuery(filters: ExportBlFilters) {
  return useQuery({
    queryKey: exportQueryKeys.bls(filters),
    queryFn: () => exportService.listBls(filters),
  });
}

export function useCreateExportBlMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => exportService.createBl(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'bls'] });
    },
  });
}

export function useToggleExportBlUnlockMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => exportService.toggleBlUnlock(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'bls'] });
    },
  });
}

export function useExportAwbsQuery(filters: ExportAwbFilters) {
  return useQuery({
    queryKey: exportQueryKeys.awbs(filters),
    queryFn: () => exportService.listAwbs(filters),
  });
}

export function useCreateExportAwbMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => exportService.createAwb(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'awbs'] });
    },
  });
}

export function useExportConsolidationsQuery(filters: ExportConsolFilters) {
  return useQuery({
    queryKey: exportQueryKeys.consolidations(filters),
    queryFn: () => exportService.listConsolidations(filters),
  });
}

export function useCreateExportConsolidationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      bookingIds: string[];
      consolType?: string;
      consolAgent?: string;
      consolMode?: string;
      consolRef?: string;
      mblMawbNo?: string;
    }) => exportService.createConsolidation(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'consolidations'] });
      void qc.invalidateQueries({ queryKey: ['export', 'bookings'] });
    },
  });
}

export function useExportBillsQuery(filters: ExportBillFilters) {
  return useQuery({
    queryKey: exportQueryKeys.bills(filters),
    queryFn: () => exportService.listBills(filters),
  });
}

export function useCreateExportBillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => exportService.createBill(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'bills'] });
    },
  });
}

export function useToggleExportBillUnlockMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => exportService.toggleBillUnlock(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['export', 'bills'] });
    },
  });
}
