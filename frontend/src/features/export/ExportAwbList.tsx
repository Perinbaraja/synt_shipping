import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Plus, RotateCcw, Search, X } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { CustomizedReportModal } from '../../components/ui/CustomizedReportModal';
import { useToastStore } from '../../stores/useToastStore';
import {
  AWB_STATUSES,
  AWB_TYPES,
  COMPANY_TYPES,
  FINANCIAL_YEARS,
  REPORT_TEMPLATES,
} from './exportMasterData';
import { ExportAwbFilters } from './exportService';
import { ExportAwbRecord } from './exportTypes';
import {
  BottomActionButton,
  MultiSelectDropdown,
  StatusBadge,
  exportRowsToExcel,
} from './exportUiHelpers';
import { useCreateExportAwbMutation, useExportAwbsQuery } from './useExportQueries';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600';

export function ExportAwbList(): React.ReactElement {
  const showToast = useToastStore((s) => s.showToast);

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [draft, setDraft] = useState<ExportAwbFilters>({
    awbNo: '',
    fromDate: '',
    toDate: '',
    bookingNo: '',
    bookingRef: '',
    awbRef: '',
    awbType: '',
    bookingFrom: '',
    bookingTo: '',
    companyType: '',
    orderBy: 'createdAt',
    orderDir: 'DSC',
    financialYear: '2026-27',
  });
  const [reportTemplate, setReportTemplate] = useState('Standard Export');
  const [applied, setApplied] = useState<ExportAwbFilters>({ financialYear: '2026-27' });
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingAwb, setViewingAwb] = useState<ExportAwbRecord | null>(null);

  const [newAwb, setNewAwb] = useState({
    awbNo: '',
    bookingNo: '',
    bookingRef: '',
    awbRef: '',
    bookingDate: new Date().toISOString().slice(0, 10),
    awbType: 'HOUSE',
    shipper: '',
    status: 'DRAFT',
  });

  const { data = [], isLoading, isError } = useExportAwbsQuery(applied);
  const createMutation = useCreateExportAwbMutation();

  const handleSearch = () => {
    setApplied({
      ...draft,
      status: selectedStatuses.join(','),
    });
  };

  const handleClear = () => {
    const reset: ExportAwbFilters = {
      orderBy: 'createdAt',
      orderDir: 'DSC',
      financialYear: '2026-27',
    };
    setSelectedStatuses([]);
    setDraft(reset);
    setApplied(reset);
  };

  const handleCreateAwb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAwb.bookingNo.trim()) {
      showToast('Booking No is required', 'error');
      return;
    }
    try {
      await createMutation.mutateAsync(newAwb);
      showToast('Airway Bill created');
      setShowAddModal(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create AWB', 'error');
    }
  };

  const columns = useMemo<ColumnDef<ExportAwbRecord, unknown>[]>(
    () => [
      { accessorKey: 'awbNo', header: 'AWB NO' },
      { accessorKey: 'bookingNo', header: 'BOOKING NO' },
      { accessorKey: 'bookingRef', header: 'BOOKING REF' },
      { accessorKey: 'awbRef', header: 'AWB REF' },
      { accessorKey: 'bookingDate', header: 'BOOKING DATE' },
      { accessorKey: 'awbType', header: 'AWB TYPE' },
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
            onClick={() => setViewingAwb(row.original)}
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
          SEARCH AWB
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className={labelCls}>AWB No</label>
            <input
              value={draft.awbNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, awbNo: e.target.value }))}
              placeholder="ENTER Awb No"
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
            options={AWB_STATUSES}
            selected={selectedStatuses}
            onChange={setSelectedStatuses}
          />

          <div>
            <label className={labelCls}>AWB Ref</label>
            <input
              value={draft.awbRef ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, awbRef: e.target.value }))}
              placeholder="ENTER Awb Ref"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>AWB Type</label>
            <select
              value={draft.awbType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, awbType: e.target.value }))}
              className={inputCls}
            >
              <option value="">All</option>
              {AWB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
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
                <option value="awbNo">AWB No</option>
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
          RESULT
        </div>
        <DataGrid
          columns={columns}
          data={data}
          exportFileName="export-awb-list"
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
          onClick={() => exportRowsToExcel(data as unknown as Record<string, unknown>[], 'search-awb')}
          variant="emerald"
        />
      </div>

      {showReportModal ? (
        <CustomizedReportModal<ExportAwbRecord>
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          moduleKey="EXPORT_AIRWAY_BILL"
          reportTitle="Search AWB — Customized Report"
          initialTemplate={reportTemplate}
          fileNamePrefix="search-awb"
          rows={data}
          columns={[
            { key: 'awbNo', label: 'AWB NO', getValue: (r) => r.awbNo },
            { key: 'bookingNo', label: 'BOOKING NO', getValue: (r) => r.bookingNo },
            { key: 'bookingRef', label: 'BOOKING REF', getValue: (r) => r.bookingRef },
            { key: 'awbRef', label: 'AWB REF', getValue: (r) => r.awbRef },
            { key: 'bookingDate', label: 'BOOKING DATE', getValue: (r) => r.bookingDate },
            { key: 'awbType', label: 'AWB TYPE', getValue: (r) => r.awbType },
            { key: 'shipper', label: 'SHIPPER', getValue: (r) => r.shipper },
            { key: 'status', label: 'STATUS', getValue: (r) => r.status },
          ]}
        />
      ) : null}

      {showAddModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateAwb}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">Add Airway Bill</span>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>AWB No</label>
                <input
                  value={newAwb.awbNo}
                  onChange={(e) => setNewAwb((p) => ({ ...p, awbNo: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Booking No *</label>
                <input
                  required
                  value={newAwb.bookingNo}
                  onChange={(e) => setNewAwb((p) => ({ ...p, bookingNo: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>AWB Type</label>
                <select
                  value={newAwb.awbType}
                  onChange={(e) => setNewAwb((p) => ({ ...p, awbType: e.target.value }))}
                  className={inputCls}
                >
                  {AWB_TYPES.map((t) => (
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
                  value={newAwb.bookingDate}
                  onChange={(e) => setNewAwb((p) => ({ ...p, bookingDate: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Shipper</label>
                <input
                  value={newAwb.shipper}
                  onChange={(e) => setNewAwb((p) => ({ ...p, shipper: e.target.value }))}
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
                {createMutation.isPending ? 'Saving...' : 'Create AWB'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {viewingAwb ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">
                AWB Details — {viewingAwb.awbNo || viewingAwb.bookingNo}
              </span>
              <button type="button" onClick={() => setViewingAwb(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4 text-xs">
              <div><span className="font-bold text-slate-500">AWB No:</span> {viewingAwb.awbNo || '—'}</div>
              <div><span className="font-bold text-slate-500">Booking No:</span> {viewingAwb.bookingNo}</div>
              <div><span className="font-bold text-slate-500">AWB Type:</span> {viewingAwb.awbType}</div>
              <div><span className="font-bold text-slate-500">Booking Date:</span> {viewingAwb.bookingDate}</div>
              <div className="col-span-2"><span className="font-bold text-slate-500">Shipper:</span> {viewingAwb.shipper || '—'}</div>
              <div><span className="font-bold text-slate-500">Status:</span> <StatusBadge status={viewingAwb.status} /></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
