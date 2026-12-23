import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Lock, Plus, Printer, RotateCcw, Search, Unlock, Upload, X } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { CustomizedReportModal } from '../../components/ui/CustomizedReportModal';
import { useToastStore } from '../../stores/useToastStore';
import {
  APPLICABLE_TO_OPTIONS,
  BILL_STATUSES,
  BILL_TYPES,
  COMPANY_TYPES,
  EXPORT_SHIPMENT_TYPES,
  FINANCIAL_YEARS,
  REPORT_TEMPLATES,
} from './exportMasterData';
import { ExportBillFilters } from './exportService';
import { ExportBillRecord } from './exportTypes';
import {
  BottomActionButton,
  MultiSelectDropdown,
  StatusBadge,
  exportRowsToExcel,
  printRowsAsPdf,
} from './exportUiHelpers';
import {
  useCreateExportBillMutation,
  useExportBillsQuery,
  useToggleExportBillUnlockMutation,
} from './useExportQueries';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600';

export function ExportBillList(): React.ReactElement {
  const showToast = useToastStore((s) => s.showToast);

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedApplicableTo, setSelectedApplicableTo] = useState<string[]>([]);
  const [reportTemplate, setReportTemplate] = useState('Standard Export');

  const [draft, setDraft] = useState<ExportBillFilters>({
    billNo: '',
    bookingNo: '',
    bookingRef: '',
    billFromDate: '',
    billToDate: '',
    bookingFromDate: '',
    bookingToDate: '',
    companyType: '',
    companyName: '',
    financialYear: '2026-27',
    containerNos: '',
    billType: '',
    shipmentType: '',
    orderBy: 'billNo',
    orderDir: 'DSC',
    sbNo: '',
    beNo: '',
    hblNo: '',
    mblNo: '',
    invoiceNo: '',
    hawbNo: '',
    mawbNo: '',
  });
  const [applied, setApplied] = useState<ExportBillFilters>({ financialYear: '2026-27' });
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingBill, setViewingBill] = useState<ExportBillRecord | null>(null);

  const [newBill, setNewBill] = useState({
    billNo: '',
    billDate: new Date().toISOString().slice(0, 10),
    billTo: '',
    billType: 'FREIGHT BILL',
    billStatus: 'DRAFT_BILL',
    bookingNo: '',
    bookingRef: '',
    shipmentType: 'EXP_SEA_FCL',
    blAwbDetails: '',
    billCurrency: 'INR',
    netTotalTax: 0,
    netTotalNonTax: 0,
  });

  const { data = [], isLoading, isError } = useExportBillsQuery(applied);
  const createMutation = useCreateExportBillMutation();
  const unlockMutation = useToggleExportBillUnlockMutation();

  const handleSearch = () => {
    setApplied({
      ...draft,
      status: selectedStatuses.join(','),
      applicableTo: selectedApplicableTo.join(','),
    });
  };

  const handleClear = () => {
    const reset: ExportBillFilters = {
      orderBy: 'billNo',
      orderDir: 'DSC',
      financialYear: '2026-27',
    };
    setSelectedStatuses([]);
    setSelectedApplicableTo([]);
    setDraft(reset);
    setApplied(reset);
  };

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBill.billTo.trim() || !newBill.bookingNo.trim()) {
      showToast('Bill To and Booking No are required', 'error');
      return;
    }
    try {
      await createMutation.mutateAsync(newBill);
      showToast('Export bill created');
      setShowAddModal(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create bill', 'error');
    }
  };

  const columns = useMemo<ColumnDef<ExportBillRecord, unknown>[]>(
    () => [
      {
        id: 'print',
        header: 'PRINT',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => printRowsAsPdf(`Bill ${row.original.billNo || row.original.bookingNo}`)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3 w-3" />
            <span>PRINT</span>
          </button>
        ),
      },
      {
        id: 'view',
        header: 'VIEW',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setViewingBill(row.original)}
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
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-bold ${
              row.original.unlocked
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            {row.original.unlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
          </button>
        ),
      },
      {
        accessorKey: 'billStatus',
        header: 'BILL STATUS',
        cell: ({ row }) => <StatusBadge status={row.original.billStatus} />,
      },
      { accessorKey: 'billNo', header: 'BILL NO' },
      { accessorKey: 'billDate', header: 'BILL DATE' },
      { accessorKey: 'billTo', header: 'BILL TO' },
      { accessorKey: 'billType', header: 'BILL TYPE' },
      { accessorKey: 'bookingNo', header: 'BOOKING NO' },
      { accessorKey: 'bookingRef', header: 'BOOKING REF' },
      { accessorKey: 'bookingDate', header: 'BOOKING DATE' },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'blAwbDetails', header: 'BL/AWB DETAILS' },
      { accessorKey: 'billCurrency', header: 'BILL CURRENCY' },
      { accessorKey: 'netTotalTax', header: 'NET TOTAL(TAX)' },
      { accessorKey: 'netTotalNonTax', header: 'NET TOTAL(NON TAX)' },
    ],
    [unlockMutation]
  );

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="bg-[var(--skin-banner)] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
          BILL LISTING
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className={labelCls}>Bill No</label>
            <input
              value={draft.billNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, billNo: e.target.value }))}
              placeholder="ENTER"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Booking No</label>
            <input
              value={draft.bookingNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingNo: e.target.value }))}
              placeholder="ENTER"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Booking Ref</label>
            <input
              value={draft.bookingRef ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingRef: e.target.value }))}
              placeholder="ENTER"
              className={inputCls}
            />
          </div>
          <MultiSelectDropdown
            label="Status"
            options={BILL_STATUSES}
            selected={selectedStatuses}
            onChange={setSelectedStatuses}
          />
          <div>
            <label className={labelCls}>Bill From Date</label>
            <input
              type="date"
              value={draft.billFromDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, billFromDate: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bill To Date</label>
            <input
              type="date"
              value={draft.billToDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, billToDate: e.target.value }))}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Booking From Date</label>
            <input
              type="date"
              value={draft.bookingFromDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingFromDate: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Booking To Date</label>
            <input
              type="date"
              value={draft.bookingToDate ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, bookingToDate: e.target.value }))}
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
              <option value="">All</option>
              {COMPANY_TYPES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Company Name</label>
            <input
              value={draft.companyName ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, companyName: e.target.value }))}
              className={inputCls}
            />
          </div>
          <MultiSelectDropdown
            label="Applicable To"
            options={APPLICABLE_TO_OPTIONS}
            selected={selectedApplicableTo}
            onChange={setSelectedApplicableTo}
          />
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
            <label className={labelCls}>Container Nos</label>
            <input
              value={draft.containerNos ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, containerNos: e.target.value }))}
              placeholder="ENTER Container Nos"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bill Type</label>
            <select
              value={draft.billType ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, billType: e.target.value }))}
              className={inputCls}
            >
              <option value="">All</option>
              {BILL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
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
            <label className={labelCls}>Order By</label>
            <div className="flex gap-1">
              <select
                value={draft.orderBy ?? 'billNo'}
                onChange={(e) => setDraft((p) => ({ ...p, orderBy: e.target.value }))}
                className={inputCls}
              >
                <option value="billNo">BILL NO</option>
                <option value="billDate">BILL DATE</option>
                <option value="bookingNo">BOOKING NO</option>
                <option value="createdAt">LATEST</option>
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
            <label className={labelCls}>SB No</label>
            <input
              value={draft.sbNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, sbNo: e.target.value }))}
              placeholder="ENTER Sb No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>BE No</label>
            <input
              value={draft.beNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, beNo: e.target.value }))}
              placeholder="ENTER Be No"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>HBL No</label>
            <input
              value={draft.hblNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, hblNo: e.target.value }))}
              placeholder="ENTER Hbl No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>MBL No</label>
            <input
              value={draft.mblNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, mblNo: e.target.value }))}
              placeholder="ENTER Mbl No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Invoice No</label>
            <input
              value={draft.invoiceNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, invoiceNo: e.target.value }))}
              placeholder="ENTER Invoice No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>HAWB No</label>
            <input
              value={draft.hawbNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, hawbNo: e.target.value }))}
              placeholder="ENTER Hawb No"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>MAWB No</label>
            <input
              value={draft.mawbNo ?? ''}
              onChange={(e) => setDraft((p) => ({ ...p, mawbNo: e.target.value }))}
              placeholder="ENTER Mawb No"
              className={inputCls}
            />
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
          exportFileName="export-bills"
          isLoading={isLoading}
          isError={isError}
          showRecordCapNotice
        />
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => showToast('Bill Bulk Upload ready — select Excel template', 'info')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>BILL BULK UPLOAD</span>
        </button>
        <BottomActionButton
          label="CUSTOMIZED REPORT"
          onClick={() => setShowReportModal(true)}
          variant="secondary"
        />
        <BottomActionButton
          icon="excel"
          label="Excel bill"
          onClick={() => exportRowsToExcel(data as unknown as Record<string, unknown>[], 'excel-bill')}
          variant="emerald"
        />
        <BottomActionButton
          label="BILL RELEASE REPORT"
          onClick={() =>
            exportRowsToExcel(data as unknown as Record<string, unknown>[], 'bill-release-report')
          }
          variant="secondary"
        />
        <BottomActionButton
          icon="excel"
          label="GENERATE EXCEL"
          onClick={() => exportRowsToExcel(data as unknown as Record<string, unknown>[], 'bill-listing')}
          variant="emerald"
        />
        <BottomActionButton
          icon="pdf"
          label="GENERATE PDF"
          onClick={() => printRowsAsPdf('Bill Listing')}
        />
        <BottomActionButton
          label="VIEW"
          onClick={() => {
            if (data[0]) setViewingBill(data[0]);
            else showToast('No bill selected to view', 'info');
          }}
          variant="secondary"
        />
        <BottomActionButton
          label="DELIVERY REPORT"
          onClick={() =>
            exportRowsToExcel(data as unknown as Record<string, unknown>[], 'delivery-report')
          }
          variant="secondary"
        />
      </div>

      {showReportModal ? (
        <CustomizedReportModal<ExportBillRecord>
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          moduleKey="EXPORT_BILLING"
          reportTitle="Bill Listing — Customized Report"
          initialTemplate={reportTemplate}
          fileNamePrefix="bill-listing"
          rows={data}
          columns={[
            { key: 'billNo', label: 'BILL NO', getValue: (r) => r.billNo },
            { key: 'billDate', label: 'BILL DATE', getValue: (r) => r.billDate },
            { key: 'billTo', label: 'BILL TO', getValue: (r) => r.billTo },
            { key: 'billType', label: 'BILL TYPE', getValue: (r) => r.billType },
            { key: 'billStatus', label: 'BILL STATUS', getValue: (r) => r.billStatus },
            { key: 'bookingNo', label: 'BOOKING NO', getValue: (r) => r.bookingNo },
            { key: 'shipmentType', label: 'SHIPMENT TYPE', getValue: (r) => r.shipmentType },
            { key: 'billCurrency', label: 'CURRENCY', getValue: (r) => r.billCurrency },
            { key: 'netTotalTax', label: 'NET TOTAL(TAX)', getValue: (r) => r.netTotalTax },
            { key: 'netTotalNonTax', label: 'NET TOTAL(NON TAX)', getValue: (r) => r.netTotalNonTax },
          ]}
        />
      ) : null}

      {showAddModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateBill}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">Add Export Bill</span>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Bill To *</label>
                <input
                  required
                  value={newBill.billTo}
                  onChange={(e) => setNewBill((p) => ({ ...p, billTo: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Booking No *</label>
                <input
                  required
                  value={newBill.bookingNo}
                  onChange={(e) => setNewBill((p) => ({ ...p, bookingNo: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Bill Type</label>
                <select
                  value={newBill.billType}
                  onChange={(e) => setNewBill((p) => ({ ...p, billType: e.target.value }))}
                  className={inputCls}
                >
                  {BILL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Bill Date</label>
                <input
                  type="date"
                  value={newBill.billDate}
                  onChange={(e) => setNewBill((p) => ({ ...p, billDate: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Net Total (Tax)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newBill.netTotalTax}
                  onChange={(e) =>
                    setNewBill((p) => ({ ...p, netTotalTax: Number(e.target.value) }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Net Total (Non Tax)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newBill.netTotalNonTax}
                  onChange={(e) =>
                    setNewBill((p) => ({ ...p, netTotalNonTax: Number(e.target.value) }))
                  }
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
                {createMutation.isPending ? 'Saving...' : 'Create Bill'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {viewingBill ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-extrabold uppercase">
                Bill Details — {viewingBill.billNo || viewingBill.bookingNo}
              </span>
              <button type="button" onClick={() => setViewingBill(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4 text-xs">
              <div><span className="font-bold text-slate-500">Bill To:</span> {viewingBill.billTo}</div>
              <div><span className="font-bold text-slate-500">Bill Type:</span> {viewingBill.billType}</div>
              <div><span className="font-bold text-slate-500">Booking No:</span> {viewingBill.bookingNo}</div>
              <div><span className="font-bold text-slate-500">Currency:</span> {viewingBill.billCurrency}</div>
              <div><span className="font-bold text-slate-500">Tax Total:</span> {viewingBill.netTotalTax}</div>
              <div><span className="font-bold text-slate-500">Non-Tax Total:</span> {viewingBill.netTotalNonTax}</div>
              <div><span className="font-bold text-slate-500">Status:</span> <StatusBadge status={viewingBill.billStatus} /></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
