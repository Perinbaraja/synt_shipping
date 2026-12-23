import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Plus, RotateCcw, Search } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { useTabStore } from '../../stores/useTabStore';
import { EXPORT_BOOKING_STATUSES, EXPORT_SHIPMENT_TYPES, FINANCIAL_YEARS } from './exportMasterData';
import { ExportBookingFilters } from './exportService';
import { ExportBookingRecord } from './exportTypes';
import { StatusBadge } from './exportUiHelpers';
import { useExportBookingsQuery } from './useExportQueries';

export function ExportBookingSearch(): React.ReactElement {
  const openTab = useTabStore((s) => s.openTab);
  const [draft, setDraft] = useState<ExportBookingFilters>({
    bookingNo: '',
    bookingRef: '',
    shipmentType: '',
    status: '',
    originPort: '',
    destinationPort: '',
    shipper: '',
    financialYear: '2026-27',
  });
  const [applied, setApplied] = useState<ExportBookingFilters>({ financialYear: '2026-27' });

  const { data = [], isLoading, isError } = useExportBookingsQuery(applied);

  const columns = useMemo<ColumnDef<ExportBookingRecord, unknown>[]>(
    () => [
      { accessorKey: 'bookingNo', header: 'BOOKING NO' },
      { accessorKey: 'bookingDate', header: 'BOOKING DATE' },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'bookingRef', header: 'BOOKING REF' },
      { accessorKey: 'shipper', header: 'SHIPPER' },
      { accessorKey: 'originPort', header: 'ORIGIN' },
      { accessorKey: 'destinationPort', header: 'DESTINATION' },
      {
        accessorKey: 'status',
        header: 'STATUS',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'view',
        header: 'VIEW',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() =>
              openTab({
                id: `export-booking-${row.original.id}`,
                title: `BOOKING ${row.original.bookingNo}`,
                moduleKey: 'EXPORT_BOOKING_DETAIL',
                params: { id: row.original.id },
              })
            }
            className="inline-flex items-center gap-1 rounded-md bg-[var(--skin-banner)] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
          >
            <Eye className="h-3 w-3" />
            <span>VIEW</span>
          </button>
        ),
      },
    ],
    [openTab]
  );

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="bg-[var(--skin-banner)] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
          SEARCH BOOKING EXP
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Booking No</label>
            <input
              value={draft.bookingNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingNo: e.target.value }))}
              placeholder="ENTER Booking No"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Booking Ref</label>
            <input
              value={draft.bookingRef ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingRef: e.target.value }))}
              placeholder="ENTER Booking Ref"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Shipment Type</label>
            <select
              value={draft.shipmentType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, shipmentType: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            >
              <option value="">All</option>
              {EXPORT_SHIPMENT_TYPES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Status</label>
            <select
              value={draft.status ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            >
              <option value="">All</option>
              {EXPORT_BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Origin Port</label>
            <input
              value={draft.originPort ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, originPort: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Destination Port</label>
            <input
              value={draft.destinationPort ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, destinationPort: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Shipper</label>
            <input
              value={draft.shipper ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, shipper: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">Financial Year</label>
            <select
              value={draft.financialYear ?? '2026-27'}
              onChange={(e) => setDraft((p) => ({ ...p, financialYear: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
            >
              {FINANCIAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
          <button
            type="button"
            onClick={() =>
              openTab({
                id: 'export-booking-new',
                title: 'BOOKING DETAILS',
                moduleKey: 'CREATE_EXP_SEA_FCL',
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD</span>
          </button>
          <button
            type="button"
            onClick={() => setApplied(draft)}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
          >
            <Search className="h-3.5 w-3.5" />
            <span>SEARCH</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const resetFilters: ExportBookingFilters = { financialYear: '2026-27' };
              setDraft(resetFilters);
              setApplied(resetFilters);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>CLEAR</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <DataGrid
          columns={columns}
          data={data}
          exportFileName="export-bookings"
          isLoading={isLoading}
          isError={isError}
          showRecordCapNotice
        />
      </div>
    </div>
  );
}
