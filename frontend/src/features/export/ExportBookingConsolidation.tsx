import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Layers, RotateCcw, Search } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import { CONSOL_MODES, CONSOL_TYPES } from './exportMasterData';
import { ExportBookingFilters } from './exportService';
import { ExportBookingRecord } from './exportTypes';
import {
  useCreateExportConsolidationMutation,
  useExportBookingsQuery,
} from './useExportQueries';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600';

export function ExportBookingConsolidation(): React.ReactElement {
  const showToast = useToastStore((s) => s.showToast);
  const openTab = useTabStore((s) => s.openTab);

  const [consolType, setConsolType] = useState('EXP_SEA_CONSOL');
  const [hblHawbFilter, setHblHawbFilter] = useState('');
  const [consolRefInput, setConsolRefInput] = useState('');
  const [draft, setDraft] = useState<ExportBookingFilters>({
    consolEligible: 'true',
    consolAgent: '',
    bookingNo: '',
    fromDate: '',
    toDate: '',
    originPort: '',
    destinationPort: '',
    consolMode: '',
  });
  const [applied, setApplied] = useState<ExportBookingFilters>({ consolEligible: 'true' });
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const { data = [], isLoading, isError } = useExportBookingsQuery(applied);
  const createConsolMutation = useCreateExportConsolidationMutation();

  const selectedBookings = useMemo(
    () => data.filter((b) => Boolean(selectedIds[b.id])),
    [data, selectedIds]
  );

  const handleSearch = () => {
    setSelectedIds({});
    setApplied({ ...draft, consolEligible: 'true' });
  };

  const handleClear = () => {
    const reset: ExportBookingFilters = { consolEligible: 'true' };
    setSelectedIds({});
    setHblHawbFilter('');
    setConsolRefInput('');
    setDraft(reset);
    setApplied(reset);
  };

  const handleCreateConsol = async () => {
    if (selectedBookings.length === 0) {
      showToast('Select at least one booking to create consolidation', 'error');
      return;
    }

    const first = selectedBookings[0];
    if (!first) return;
    const incompatible = selectedBookings.find(
      (b) =>
        b.originPort.trim().toUpperCase() !== first.originPort.trim().toUpperCase() ||
        b.destinationPort.trim().toUpperCase() !== first.destinationPort.trim().toUpperCase()
    );
    if (incompatible) {
      showToast(
        'Selected bookings must have matching Origin Port and Destination Port to consolidate',
        'error'
      );
      return;
    }

    try {
      const created = await createConsolMutation.mutateAsync({
        bookingIds: selectedBookings.map((b) => b.id),
        consolType,
        consolAgent: draft.consolAgent || first.overseasAgent || first.forwarder,
        consolMode: draft.consolMode || first.consolMode || 'CY/CY',
        consolRef: consolRefInput,
      });
      setSelectedIds({});
      showToast(`Master Consol ${created.bookingNo} created for ${selectedBookings.length} booking(s)`);
      openTab({
        id: 'exp-consol-search',
        title: 'CONSOL BOOKING SEARCH',
        moduleKey: 'EXP_CONSOL_BOOKING_SEARCH',
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create consolidation', 'error');
    }
  };

  const columns = useMemo<ColumnDef<ExportBookingRecord, unknown>[]>(
    () => [
      { accessorKey: 'bookingNo', header: 'BOOKING NO' },
      { accessorKey: 'bookingRef', header: 'BOOKING REF' },
      {
        id: 'hblHawbNo',
        header: 'HBL/HAWB NO',
        cell: ({ row }) => row.original.linerBkgNo || '—',
      },
      { accessorKey: 'shipper', header: 'SHIPPER' },
      { accessorKey: 'consignee', header: 'CONSIGNEE' },
      { accessorKey: 'originPort', header: 'ORIGIN' },
      { accessorKey: 'destinationPort', header: 'DESTINATION' },
      {
        id: 'consolAgent',
        header: 'CONSOL AGENT',
        cell: ({ row }) => row.original.overseasAgent || row.original.forwarder || '—',
      },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'consolMode', header: 'CONSOL MODE' },
      {
        id: 'consolRef',
        header: 'CONSOL REF',
        cell: ({ row }) => row.original.refBooking || '—',
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="bg-[var(--skin-banner)] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
          BOOKING CONSOLIDATION
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className={labelCls}>Consol Agent</label>
            <input
              value={draft.consolAgent ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, consolAgent: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Consol Type</label>
            <select
              value={consolType}
              onChange={(e) => setConsolType(e.target.value)}
              className={inputCls}
            >
              {CONSOL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Booking No</label>
            <input
              value={draft.bookingNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingNo: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>From Date</label>
            <input
              type="date"
              value={draft.fromDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, fromDate: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>To Date</label>
            <input
              type="date"
              value={draft.toDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, toDate: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Origin Port</label>
            <input
              value={draft.originPort ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, originPort: e.target.value }))}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Destination Port</label>
            <input
              value={draft.destinationPort ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, destinationPort: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Consol Mode</label>
            <select
              value={draft.consolMode ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, consolMode: e.target.value }))}
              className={inputCls}
            >
              <option value="">All</option>
              {CONSOL_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Consol Ref</label>
            <input
              value={consolRefInput}
              onChange={(e) => setConsolRefInput(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>HBL/HAWB No</label>
            <input
              value={hblHawbFilter}
              onChange={(e) => setHblHawbFilter(e.target.value)}
              placeholder="ENTER Hbl/hawb No"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
          <button
            type="button"
            onClick={handleSearch}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
          >
            <Search className="h-3.5 w-3.5" />
            <span>SEARCH</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>CLEAR</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            LIST OF BOOKINGS
          </span>
          <span className="text-xs font-semibold text-slate-500">
            {selectedBookings.length} selected
          </span>
        </div>

        <DataGrid
          columns={columns}
          data={data}
          exportFileName="export-booking-consolidation"
          isLoading={isLoading}
          isError={isError}
          enableRowSelection
          selectedRowIds={selectedIds}
          onSelectionChange={setSelectedIds}
          getRowId={(row) => row.id}
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCreateConsol}
          disabled={selectedBookings.length === 0 || createConsolMutation.isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{createConsolMutation.isPending ? 'CREATING...' : 'CREATE CONSOL'}</span>
        </button>
      </div>
    </div>
  );
}
