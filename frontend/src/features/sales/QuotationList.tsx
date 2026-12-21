import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { FileSpreadsheet, Plus, RotateCcw, Search } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  CustomizedReportModal,
  ReportColumnOption,
} from '../../components/ui/CustomizedReportModal';
import { DataGrid } from '../../components/ui/DataGrid';
import { MultiSelectDropdown } from '../../components/ui/MultiSelectDropdown';
import { FINANCIAL_YEARS } from '../../config/themeConfig';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import { MASTER_OPTIONS } from './salesMockData';
import { QuotationFilterParams } from './salesService';
import { QuotationRecord } from './salesTypes';
import { useQuotations } from './useSalesQueries';

export const QuotationList: React.FC = () => {
  const openTab = useTabStore((s) => s.openTab);
  const showToast = useToastStore((s) => s.showToast);

  const [quotationNo, setQuotationNo] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [quotationRef, setQuotationRef] = useState('');
  const [contactName, setContactName] = useState('');
  const [shipmentType, setShipmentType] = useState('ALL');
  const [shipmentTerm, setShipmentTerm] = useState('ALL');
  const [statuses, setStatuses] = useState<string[]>([]);
  const [customerType, setCustomerType] = useState('ALL');
  const [quotationType, setQuotationType] = useState('ALL');
  const [financialYear, setFinancialYear] = useState('2026-27');
  const [orderByField, setOrderByField] = useState('quotationDate');
  const [orderByDir, setOrderByDir] = useState<'ASC' | 'DSC'>('DSC');
  const [reportTemplate, setReportTemplate] = useState('STANDARD');
  const [appliedFilters, setAppliedFilters] = useState<QuotationFilterParams>(
    {}
  );
  const [customReportOpen, setCustomReportOpen] = useState(false);

  const reportColumns = useMemo<ReportColumnOption<QuotationRecord>[]>(
    () => [
      { key: 'quotationNo', label: 'QUOTATION NO', getValue: (r) => r.quotationNo, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'quotationDate', label: 'QUOTATION DATE', getValue: (r) => r.quotationDate, presets: ['STANDARD'] },
      { key: 'quotationType', label: 'QUOTATION TYPE', getValue: (r) => r.quotationType, presets: ['STANDARD'] },
      { key: 'quotationRef', label: 'QUOTATION REF', getValue: (r) => r.quotationRef },
      { key: 'company', label: 'COMPANY', getValue: (r) => r.company, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'contactName', label: 'CONTACT NAME', getValue: (r) => r.contactName, presets: ['STANDARD'] },
      { key: 'salesContact', label: 'SALES CONTACT', getValue: (r) => r.salesContact, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'shipmentType', label: 'SHIPMENT TYPE', getValue: (r) => r.shipmentType, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'shipmentTerm', label: 'SHIPMENT TERM', getValue: (r) => r.shipmentTerm },
      { key: 'originPort', label: 'ORIGIN PORT', getValue: (r) => r.originPort, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'destinationPort', label: 'DESTINATION PORT', getValue: (r) => r.destinationPort, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'status', label: 'STATUS', getValue: (r) => r.status, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'chargeWt', label: 'CHARGE WT', getValue: (r) => `${r.chargeWt} ${r.wtUnit}` },
      { key: 'chargeLinesCount', label: 'CHARGE LINES', getValue: (r) => r.chargeLines.length },
      { key: 'overseasAgent', label: 'OVERSEAS AGENT', getValue: (r) => r.overseasAgent },
    ],
    []
  );

  const {
    data: filteredData = [],
    isLoading,
    isError,
  } = useQuotations(appliedFilters);

  const handleSearch = (): void => {
    setAppliedFilters({
      quotationNo,
      fromDate,
      toDate,
      quotationRef,
      contactName,
      shipmentType,
      shipmentTerm,
      statuses,
      customerType,
      quotationType,
      financialYear,
      orderByField,
      orderByDir,
    });
  };

  const handleClear = (): void => {
    setQuotationNo('');
    setFromDate('');
    setToDate('');
    setQuotationRef('');
    setContactName('');
    setShipmentType('ALL');
    setShipmentTerm('ALL');
    setStatuses([]);
    setCustomerType('ALL');
    setQuotationType('ALL');
    setFinancialYear('2026-27');
    setOrderByField('quotationDate');
    setOrderByDir('DSC');
    setReportTemplate('STANDARD');
    setAppliedFilters({});
  };

  const columns = useMemo<ColumnDef<QuotationRecord, unknown>[]>(
    () => [
      { accessorKey: 'quotationNo', header: 'QUOTATION NO' },
      { accessorKey: 'quotationDate', header: 'QUOTATION DATE' },
      { accessorKey: 'quotationType', header: 'QUOTATION TYPE' },
      { accessorKey: 'quotationRef', header: 'QUOTATION REF' },
      { accessorKey: 'salesContact', header: 'SALES CONTACT' },
      { accessorKey: 'company', header: 'COMPANY' },
      { accessorKey: 'contactName', header: 'CONTACT NAME' },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'shipmentTerm', header: 'SHIPMENT TERM' },
      { accessorKey: 'originPort', header: 'ORIGIN' },
      { accessorKey: 'destinationPort', header: 'DESTINATION' },
      { accessorKey: 'status', header: 'STATUS' },
      {
        id: 'view',
        header: 'VIEW',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() =>
              openTab({
                id: `quotation-detail-${row.original.id}`,
                title: `QTN: ${row.original.quotationNo}`,
                moduleKey: 'QUOTATION_DETAIL',
                params: { id: row.original.id },
              })
            }
            className="rounded bg-[var(--skin-banner)] px-2.5 py-1 text-[10px] font-bold text-white hover:opacity-90"
          >
            VIEW
          </button>
        ),
      },
    ],
    [openTab]
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--skin-banner)] px-4 py-2.5 text-white">
        <h2 className="text-xs font-bold tracking-wider">QUOTATION LISTING</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openTab({
                id: `quotation-new-${Date.now()}`,
                title: 'NEW QUOTATION',
                moduleKey: 'QUOTATION_DETAIL',
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            ADD
          </button>
          <button
            type="button"
            onClick={handleSearch}
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/25"
          >
            <Search className="h-3.5 w-3.5" />
            SEARCH
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            CLEAR
          </button>
        </div>
      </div>

      {/* 13-input Filter Panel */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            QUOTATION NO
          </label>
          <input
            type="text"
            value={quotationNo}
            onChange={(e) => setQuotationNo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            QUOTATION FROM DATE
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            QUOTATION TO DATE
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            QUOTATION REF
          </label>
          <input
            type="text"
            value={quotationRef}
            onChange={(e) => setQuotationRef(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            CONTACT NAME
          </label>
          <input
            type="text"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            SHIPMENT TYPE
          </label>
          <select
            value={shipmentType}
            onChange={(e) => setShipmentType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            {MASTER_OPTIONS.shipmentTypes.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            SHIPMENT TERM
          </label>
          <select
            value={shipmentTerm}
            onChange={(e) => setShipmentTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            {MASTER_OPTIONS.incoterms.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <MultiSelectDropdown
          label="STATUS"
          options={MASTER_OPTIONS.statuses}
          value={statuses}
          onChange={setStatuses}
        />
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            CUSTOMER TYPE
          </label>
          <select
            value={customerType}
            onChange={(e) => setCustomerType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            <option value="EXISTING COMPANY">EXISTING COMPANY</option>
            <option value="LEAD COMPANY">LEAD COMPANY</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            QUOTATION TYPE
          </label>
          <select
            value={quotationType}
            onChange={(e) => setQuotationType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            <option value="NORMAL">NORMAL</option>
            <option value="DETAILED">DETAILED</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            FINANCIAL YEAR
          </label>
          <select
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {FINANCIAL_YEARS.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            REPORT TEMPLATE
          </label>
          <select
            value={reportTemplate}
            onChange={(e) => setReportTemplate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {MASTER_OPTIONS.reportTemplates.map((rt) => (
              <option key={rt} value={rt}>
                {rt}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            ORDER BY
          </label>
          <div className="flex gap-2">
            <select
              value={orderByField}
              onChange={(e) => setOrderByField(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="quotationDate">QUOTATION DATE</option>
              <option value="quotationNo">QUOTATION NO</option>
              <option value="company">COMPANY</option>
            </select>
            <select
              value={orderByDir}
              onChange={(e) => setOrderByDir(e.target.value as 'ASC' | 'DSC')}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="ASC">ASC</option>
              <option value="DSC">DSC</option>
            </select>
          </div>
        </div>
      </div>

      <div className="p-4">
        <DataGrid
          columns={columns}
          data={filteredData}
          exportFileName="quotations"
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
        <button
          type="button"
          onClick={() => setCustomReportOpen(true)}
          className="rounded-lg bg-[var(--skin-banner)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          CUSTOMIZED REPORT
        </button>
        <button
          type="button"
          onClick={() => {
            const ws = XLSX.utils.json_to_sheet(filteredData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Quotations');
            XLSX.writeFile(wb, 'quotation_report.xlsx');
            showToast('Exported quotation_report.xlsx');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
          GENERATE EXCEL
        </button>
      </div>

      <CustomizedReportModal
        isOpen={customReportOpen}
        onClose={() => setCustomReportOpen(false)}
        moduleKey="SALES_QUOTATION"
        reportTitle="QUOTATION"
        initialTemplate={reportTemplate}
        rows={filteredData}
        columns={reportColumns}
        fileNamePrefix="quotation_custom_report"
      />
    </div>
  );
};
