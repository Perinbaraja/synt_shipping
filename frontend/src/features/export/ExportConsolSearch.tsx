import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, RotateCcw, Search, X } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { CONSOL_MODES, CONSOL_TYPES, EXPORT_BOOKING_STATUSES } from './exportMasterData';
import { ExportConsolFilters } from './exportService';
import { ExportConsolRecord } from './exportTypes';
import {
  BottomActionButton,
  StatusBadge,
  exportRowsToExcel,
  printRowsAsPdf,
} from './exportUiHelpers';
import { useExportConsolidationsQuery } from './useExportQueries';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600';

export function ExportConsolSearch(): React.ReactElement {
  const [draft, setDraft] = useState<ExportConsolFilters>({
    consolType: '',
    fromDate: '',
    toDate: '',
    masterBookingNo: '',
    houseBookingNo: '',
    consolAgent: '',
    originPort: '',
    destinationPort: '',
    status: '',
    orderBy: 'createdAt',
    orderDir: 'DSC',
    consolMode: '',
    mblMawbNo: '',
  });
  const [applied, setApplied] = useState<ExportConsolFilters>({});
  const [viewing, setViewing] = useState<ExportConsolRecord | null>(null);

  const { data = [], isLoading, isError } = useExportConsolidationsQuery(applied);

  const columns = useMemo<ColumnDef<ExportConsolRecord, unknown>[]>(
    () => [
      { accessorKey: 'consolType', header: 'CONSOL TYPE' },
      { accessorKey: 'bookingNo', header: 'BOOKING NO' },
      { accessorKey: 'bookingDate', header: 'BOOKING DATE' },
      { accessorKey: 'bookingRef', header: 'BOOKING REF' },
      {
        id: 'houseBookingNos',
        header: 'HOUSE BOOKING NO',
        cell: ({ row }) =>
          row.original.houseBookingNos.length > 0
            ? row.original.houseBookingNos.join(', ')
            : '—',
      },
      { accessorKey: 'mblMawbNo', header: 'MBL/MAWB NO' },
      { accessorKey: 'consolAgent', header: 'CONSOL AGENT' },
      { accessorKey: 'origin', header: 'ORIGIN' },
      { accessorKey: 'destination', header: 'DESTINATION' },
      { accessorKey: 'hblHawbNo', header: 'HBL/HAWB NO' },
      { accessorKey: 'containerNo', header: 'CONTAINER NO' },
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
            onClick={() => setViewing(row.original)}
            className="inline-flex items-center gap-1 rounded-md bg-[var(--skin-banner)] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
          >
            <Eye className="h-3 w-3" />
            <span>VIEW</span>
          </button>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="bg-[var(--skin-banner)] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
          CONSOL BOOKING SEARCH
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className={labelCls}>Consol Type</label>
            <select
              value={draft.consolType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, consolType: e.target.value }))}
              className={inputCls}
            >
              <option value="">All</option>
              {CONSOL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Consol From Date</label>
            <input
              type="date"
              value={draft.fromDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, fromDate: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Consol To Date</label>
            <input
              type="date"
              value={draft.toDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, toDate: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Master Booking No</label>
            <input
              value={draft.masterBookingNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, masterBookingNo: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>House Booking No</label>
            <input
              value={draft.houseBookingNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, houseBookingNo: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Consol Agent</label>
            <input
              value={draft.consolAgent ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, consolAgent: e.target.value }))}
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
            <label className={labelCls}>Status</label>
            <select
              value={draft.status ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
              className={inputCls}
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
            <label className={labelCls}>Order By</label>
            <div className="flex gap-1">
              <select
                value={draft.orderBy ?? 'createdAt'}
                onChange={(e) => setDraft((p) => ({ ...p, orderBy: e.target.value }))}
                className={inputCls}
              >
                <option value="createdAt">Latest</option>
                <option value="bookingNo">Booking No</option>
                <option value="bookingDate">Booking Date</option>
              </select>
              <select
                value={draft.orderDir ?? 'DSC'}
                onChange={(e) => setDraft((p) => ({ ...p, orderDir: e.target.value }))}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
              >
                <option value="DSC">DSC</option>
                <option value="ASC">ASC</option>
              </select>
            </div>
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
            <label className={labelCls}>MBL/MAWB No</label>
            <input
              value={draft.mblMawbNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, mblMawbNo: e.target.value }))}
              placeholder="ENTER Mbl/mawb No"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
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
              const reset: ExportConsolFilters = { orderBy: 'createdAt', orderDir: 'DSC' };
              setDraft(reset);
              setApplied(reset);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>CLEAR</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-700">
          LIST OF BOOKINGS
        </div>
        <DataGrid
          columns={columns}
          data={data}
          exportFileName="export-consol-bookings"
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <BottomActionButton
          icon="excel"
          label="GENERATE EXCEL"
          onClick={() =>
            exportRowsToExcel(data as unknown as Record<string, unknown>[], 'consol-bookings')
          }
          variant="emerald"
        />
        <BottomActionButton
          icon="pdf"
          label="GENERATE PDF"
          onClick={() => printRowsAsPdf('Consol Booking Search')}
        />
      </div>

      {viewing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">
                Master Consol — {viewing.bookingNo}
              </span>
              <button type="button" onClick={() => setViewing(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4 text-xs">
              <div><span className="font-bold text-slate-500">Type:</span> {viewing.consolType}</div>
              <div><span className="font-bold text-slate-500">Date:</span> {viewing.bookingDate}</div>
              <div><span className="font-bold text-slate-500">Origin:</span> {viewing.origin}</div>
              <div><span className="font-bold text-slate-500">Destination:</span> {viewing.destination}</div>
              <div className="col-span-2">
                <span className="font-bold text-slate-500">House Bookings:</span>{' '}
                {viewing.houseBookingNos.join(', ') || '—'}
              </div>
              <div className="col-span-2">
                <span className="font-bold text-slate-500">Consol Agent:</span>{' '}
                {viewing.consolAgent || '—'}
              </div>
              <div><span className="font-bold text-slate-500">Status:</span> <StatusBadge status={viewing.status} /></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
