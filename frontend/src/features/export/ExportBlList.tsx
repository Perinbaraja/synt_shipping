import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Lock, Plus, RotateCcw, Search, Unlock, X } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { CustomizedReportModal } from '../../components/ui/CustomizedReportModal';
import { useToastStore } from '../../stores/useToastStore';
import {
  BL_STATUSES,
  BL_TYPES,
  COMPANY_TYPES,
  EXPORT_SHIPMENT_TYPES,
  FINANCIAL_YEARS,
  REPORT_TEMPLATES,
} from './exportMasterData';
import { ExportBlFilters } from './exportService';
import { ExportBlRecord } from './exportTypes';
import {
  BottomActionButton,
  MultiSelectDropdown,
  StatusBadge,
  exportRowsToExcel,
  printRowsAsPdf,
} from './exportUiHelpers';
import {
  useCreateExportBlMutation,
  useExportBlsQuery,
  useToggleExportBlUnlockMutation,
} from './useExportQueries';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600';

export function ExportBlList(): React.ReactElement {
  const showToast = useToastStore((s) => s.showToast);

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [draft, setDraft] = useState<ExportBlFilters>({
    blNo: '',
    fromDate: '',
    toDate: '',
    bookingNo: '',
    bookingRef: '',
    blRef: '',
    containerNo: '',
    bookingFrom: '',
    bookingTo: '',
    blType: '',
    companyType: '',
    orderBy: 'createdAt',
    orderDir: 'DSC',
    shipmentType: '',
    financialYear: '2026-27',
  });
  const [reportTemplate, setReportTemplate] = useState('Standard Export');
  const [applied, setApplied] = useState<ExportBlFilters>({ financialYear: '2026-27' });
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingBl, setViewingBl] = useState<ExportBlRecord | null>(null);

  const [newBl, setNewBl] = useState({
    blNo: '',
    bookingNo: '',
    shipmentType: 'EXP_SEA_FCL',
    bookingRef: '',
    blRef: '',
    bookingDate: new Date().toISOString().slice(0, 10),
    blType: 'HOUSE',
    shipper: '',
    containerNo: '',
    status: 'DRAFT_BL',
  });

  const { data = [], isLoading, isError } = useExportBlsQuery(applied);
  const createMutation = useCreateExportBlMutation();
  const unlockMutation = useToggleExportBlUnlockMutation();

  const handleSearch = () => {
    setApplied({
      ...draft,
      status: selectedStatuses.join(','),
    });
  };

  const handleClear = () => {
    const reset: ExportBlFilters = {
      orderBy: 'createdAt',
      orderDir: 'DSC',
      financialYear: '2026-27',
    };
    setSelectedStatuses([]);
    setDraft(reset);
    setApplied(reset);
  };

  const handleCreateBl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBl.bookingNo.trim()) {
      showToast('Booking No is required', 'error');
      return;
    }
    try {
      await createMutation.mutateAsync(newBl);
      showToast('Bill of Lading created');
      setShowAddModal(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create BL', 'error');
    }
  };

  const columns = useMemo<ColumnDef<ExportBlRecord, unknown>[]>(
    () => [
      { accessorKey: 'blNo', header: 'BL NO' },
      { accessorKey: 'bookingNo', header: 'BOOKING NO' },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'bookingRef', header: 'BOOKING REF' },
      { accessorKey: 'blRef', header: 'BL REF' },
      { accessorKey: 'bookingDate', header: 'BOOKING DATE' },
      { accessorKey: 'blType', header: 'BL TYPE' },
      { accessorKey: 'shipper', header: 'SHIPPER' },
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
            onClick={() => setViewingBl(row.original)}
            className="inline-flex items-center gap-1 rounded-md bg-[var(--skin-banner)] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
          >
            <Eye className="h-3 w-3" />
            <span>VIEW</span>
          </button>
        ),
      },
      {
        id: 'unlock',
        header: 'UNLOCK',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => unlockMutation.mutate(row.original.id)}
            title={row.original.unlocked ? 'Unlocked' : 'Locked — click to unlock'}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-bold ${
              row.original.unlocked
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {row.original.unlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
            <span>{row.original.unlocked ? 'OPEN' : 'LOCK'}</span>
          </button>
        ),
      },
    ],
    [unlockMutation]
  );

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="bg-[var(--skin-banner)] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
          SEARCH BL
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className={labelCls}>BL No</label>
            <input
              value={draft.blNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, blNo: e.target.value }))}
              placeholder="ENTER Bl No"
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
            <label className={labelCls}>Booking No</label>
            <input
              value={draft.bookingNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingNo: e.target.value }))}
              placeholder="ENTER Booking No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Booking Ref</label>
            <input
              value={draft.bookingRef ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingRef: e.target.value }))}
              placeholder="ENTER Booking Ref"
              className={inputCls}
            />
          </div>
          <MultiSelectDropdown
            label="Status"
            options={BL_STATUSES}
            selected={selectedStatuses}
            onChange={setSelectedStatuses}
          />

          <div>
            <label className={labelCls}>BL Ref</label>
            <input
              value={draft.blRef ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, blRef: e.target.value }))}
              placeholder="ENTER Bl Ref"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Container No</label>
            <input
              value={draft.containerNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, containerNo: e.target.value }))}
              placeholder="ENTER Container No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Booking From</label>
            <input
              type="date"
              value={draft.bookingFrom ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingFrom: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Booking To</label>
            <input
              type="date"
              value={draft.bookingTo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingTo: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>BL Type</label>
            <select
              value={draft.blType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, blType: e.target.value }))}
              className={inputCls}
            >
              <option value="">All</option>
              {BL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Company Type</label>
            <select
              value={draft.companyType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, companyType: e.target.value }))}
              className={inputCls}
            >
              <option value="">---SELECT---</option>
              {COMPANY_TYPES.map((c) => (
                <option key={c} value={c}>
                  {c}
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
                <option value="blNo">BL No</option>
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
            <label className={labelCls}>Shipment Type</label>
            <select
              value={draft.shipmentType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, shipmentType: e.target.value }))}
              className={inputCls}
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
            <label className={labelCls}>Financial Year</label>
            <select
              value={draft.financialYear ?? '2026-27'}
              onChange={(e) => setDraft((p) => ({ ...p, financialYear: e.target.value }))}
              className={inputCls}
            >
              {FINANCIAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Report Template</label>
            <select
              value={reportTemplate}
              onChange={(e) => setReportTemplate(e.target.value)}
              className={inputCls}
            >
              {REPORT_TEMPLATES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD</span>
          </button>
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
        <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-700">
          SEARCH RESULTS
        </div>
        <DataGrid
          columns={columns}
          data={data}
          exportFileName="export-bl-list"
          isLoading={isLoading}
          isError={isError}
          showRecordCapNotice
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <BottomActionButton
          label="CUSTOMIZED REPORT"
          onClick={() => setShowReportModal(true)}
          variant="secondary"
        />
        <BottomActionButton
          icon="excel"
          label="GENERATE EXCEL"
          onClick={() => exportRowsToExcel(data as unknown as Record<string, unknown>[], 'search-bl')}
          variant="emerald"
        />
        <BottomActionButton
          icon="pdf"
          label="GENERATE PDF"
          onClick={() => printRowsAsPdf('Search BL')}
        />
      </div>

      {showReportModal ? (
        <CustomizedReportModal<ExportBlRecord>
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          moduleKey="EXPORT_BILL_OF_LADING"
          reportTitle="Search BL — Customized Report"
          initialTemplate={reportTemplate}
          fileNamePrefix="search-bl"
          rows={data}
          columns={[
            { key: 'blNo', label: 'BL NO', getValue: (r) => r.blNo },
            { key: 'bookingNo', label: 'BOOKING NO', getValue: (r) => r.bookingNo },
            { key: 'shipmentType', label: 'SHIPMENT TYPE', getValue: (r) => r.shipmentType },
            { key: 'bookingRef', label: 'BOOKING REF', getValue: (r) => r.bookingRef },
            { key: 'blRef', label: 'BL REF', getValue: (r) => r.blRef },
            { key: 'bookingDate', label: 'BOOKING DATE', getValue: (r) => r.bookingDate },
            { key: 'blType', label: 'BL TYPE', getValue: (r) => r.blType },
            { key: 'shipper', label: 'SHIPPER', getValue: (r) => r.shipper },
            { key: 'status', label: 'STATUS', getValue: (r) => r.status },
          ]}
        />
      ) : null}

      {showAddModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateBl}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">Add Bill of Lading</span>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>BL No</label>
                <input
                  value={newBl.blNo}
                  onChange={(e) => setNewBl((p) => ({ ...p, blNo: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Booking No *</label>
                <input
                  required
                  value={newBl.bookingNo}
                  onChange={(e) => setNewBl((p) => ({ ...p, bookingNo: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Shipment Type</label>
                <select
                  value={newBl.shipmentType}
                  onChange={(e) => setNewBl((p) => ({ ...p, shipmentType: e.target.value }))}
                  className={inputCls}
                >
                  {EXPORT_SHIPMENT_TYPES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>BL Type</label>
                <select
                  value={newBl.blType}
                  onChange={(e) => setNewBl((p) => ({ ...p, blType: e.target.value }))}
                  className={inputCls}
                >
                  {BL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Booking Date</label>
                <input
                  type="date"
                  value={newBl.bookingDate}
                  onChange={(e) => setNewBl((p) => ({ ...p, bookingDate: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Shipper</label>
                <input
                  value={newBl.shipper}
                  onChange={(e) => setNewBl((p) => ({ ...p, shipper: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="rounded-lg bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-bold text-white"
              >
                {createMutation.isPending ? 'Saving...' : 'Create BL'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {viewingBl ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">BL Details — {viewingBl.blNo || viewingBl.bookingNo}</span>
              <button type="button" onClick={() => setViewingBl(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4 text-xs">
              <div><span className="font-bold text-slate-500">BL No:</span> {viewingBl.blNo || '—'}</div>
              <div><span className="font-bold text-slate-500">Booking No:</span> {viewingBl.bookingNo}</div>
              <div><span className="font-bold text-slate-500">Shipment Type:</span> {viewingBl.shipmentType}</div>
              <div><span className="font-bold text-slate-500">BL Type:</span> {viewingBl.blType}</div>
              <div className="col-span-2"><span className="font-bold text-slate-500">Shipper:</span> {viewingBl.shipper || '—'}</div>
              <div><span className="font-bold text-slate-500">Status:</span> <StatusBadge status={viewingBl.status} /></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
