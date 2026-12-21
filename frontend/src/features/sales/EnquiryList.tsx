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
import { EnquiryFilterParams } from './salesService';
import { EnquiryRecord } from './salesTypes';
import { useEnquiries } from './useSalesQueries';

export const EnquiryList: React.FC = () => {
  const openTab = useTabStore((s) => s.openTab);
  const showToast = useToastStore((s) => s.showToast);

  const [enquiryNo, setEnquiryNo] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [shipmentType, setShipmentType] = useState('ALL');
  const [enquiryProspect, setEnquiryProspect] = useState('ALL');
  const [quotationSent, setQuotationSent] = useState('ALL');
  const [statuses, setStatuses] = useState<string[]>([]);
  const [financialYear, setFinancialYear] = useState('2026-27');
  const [orderByField, setOrderByField] = useState('enquiryDate');
  const [orderByDir, setOrderByDir] = useState<'ASC' | 'DSC'>('DSC');
  const [reportTemplate, setReportTemplate] = useState('STANDARD');
  const [appliedFilters, setAppliedFilters] = useState<EnquiryFilterParams>({});
  const [customReportOpen, setCustomReportOpen] = useState(false);

  const reportColumns = useMemo<ReportColumnOption<EnquiryRecord>[]>(
    () => [
      { key: 'enquiryNo', label: 'ENQUIRY NO', getValue: (r) => r.enquiryNo, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'enquiryDate', label: 'ENQUIRY DATE', getValue: (r) => r.enquiryDate, presets: ['STANDARD'] },
      { key: 'cutoffDate', label: 'CUT-OFF DATE', getValue: (r) => r.cutoffDate },
      { key: 'company', label: 'COMPANY', getValue: (r) => r.company, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'contactName', label: 'CONTACT NAME', getValue: (r) => r.contactName, presets: ['STANDARD'] },
      { key: 'shipmentType', label: 'SHIPMENT TYPE', getValue: (r) => r.shipmentType, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'originPort', label: 'ORIGIN PORT', getValue: (r) => r.originPort, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'destinationPort', label: 'DESTINATION PORT', getValue: (r) => r.destinationPort, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'placeOfReceipt', label: 'PLACE OF RECEIPT', getValue: (r) => r.placeOfReceipt },
      { key: 'portOfDischarge', label: 'PORT OF DISCHARGE', getValue: (r) => r.portOfDischarge },
      { key: 'enquiryProspect', label: 'PROSPECT', getValue: (r) => r.enquiryProspect, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'quotationSent', label: 'QUOTATION SENT', getValue: (r) => r.quotationSent, presets: ['STANDARD'] },
      { key: 'salesContact', label: 'SALES CONTACT', getValue: (r) => r.salesContact },
      { key: 'status', label: 'STATUS', getValue: (r) => r.status, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'grossWt', label: 'GROSS WT', getValue: (r) => `${r.grossWt} ${r.wtUnit}` },
      { key: 'invoiceValue', label: 'INVOICE VALUE', getValue: (r) => `${r.invoiceValue} ${r.invoiceCurrency}` },
    ],
    []
  );

  const {
    data: filteredData = [],
    isLoading,
    isError,
  } = useEnquiries(appliedFilters);

  const handleSearch = (): void => {
    setAppliedFilters({
      enquiryNo,
      fromDate,
      toDate,
      company,
      contactName,
      shipmentType,
      enquiryProspect,
      quotationSent,
      statuses,
      financialYear,
      orderByField,
      orderByDir,
    });
  };

  const handleClear = (): void => {
    setEnquiryNo('');
    setFromDate('');
    setToDate('');
    setCompany('');
    setContactName('');
    setShipmentType('ALL');
    setEnquiryProspect('ALL');
    setQuotationSent('ALL');
    setStatuses([]);
    setFinancialYear('2026-27');
    setOrderByField('enquiryDate');
    setOrderByDir('DSC');
    setReportTemplate('STANDARD');
    setAppliedFilters({});
  };

  const columns = useMemo<ColumnDef<EnquiryRecord, unknown>[]>(
    () => [
      { accessorKey: 'enquiryNo', header: 'ENQUIRY NO' },
      { accessorKey: 'company', header: 'COMPANY' },
      { accessorKey: 'originPort', header: 'ORIGIN PORT' },
      { accessorKey: 'destinationPort', header: 'DESTINATION PORT' },
      { accessorKey: 'contactName', header: 'CONTACT NAME' },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'placeOfReceipt', header: 'PLACE OF RECEIPT' },
      { accessorKey: 'portOfDischarge', header: 'PORT OF DISCHARGE' },
      { accessorKey: 'enquiryDate', header: 'CREATED DATE' },
      { accessorKey: 'quotationSent', header: 'QUOTATION SENT' },
      { accessorKey: 'enquiryProspect', header: 'ENQUIRY PROSPECT' },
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
                id: `enquiry-detail-${row.original.id}`,
                title: `ENQ: ${row.original.enquiryNo}`,
                moduleKey: 'ENQUIRY_DETAIL',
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
        <h2 className="text-xs font-bold tracking-wider">ENQUIRY LISTING</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openTab({
                id: `enquiry-new-${Date.now()}`,
                title: 'NEW ENQUIRY',
                moduleKey: 'ENQUIRY_DETAIL',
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

      {/* 12-input Filter Panel */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            ENQUIRY NO
          </label>
          <input
            type="text"
            value={enquiryNo}
            onChange={(e) => setEnquiryNo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            FROM DATE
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
            TO DATE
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
            COMPANY
          </label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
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
            ENQUIRY PROSPECT
          </label>
          <select
            value={enquiryProspect}
            onChange={(e) => setEnquiryProspect(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            {MASTER_OPTIONS.prospects.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            QUOTATION SENT
          </label>
          <select
            value={quotationSent}
            onChange={(e) => setQuotationSent(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            <option value="YES">YES</option>
            <option value="NO">NO</option>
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
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            ORDER BY
          </label>
          <div className="flex gap-1.5">
            <select
              value={orderByField}
              onChange={(e) => setOrderByField(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
            >
              <option value="enquiryDate">CREATED DATE</option>
              <option value="enquiryNo">ENQUIRY NO</option>
              <option value="company">COMPANY</option>
            </select>
            <select
              value={orderByDir}
              onChange={(e) => setOrderByDir(e.target.value as 'ASC' | 'DSC')}
              className="w-16 rounded-lg border border-slate-300 bg-white px-1.5 py-1.5 text-xs font-semibold"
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
          exportFileName="enquiries"
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            const ws = XLSX.utils.json_to_sheet(filteredData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Enquiries');
            XLSX.writeFile(wb, 'enquiry_report.xlsx');
            showToast('Exported enquiry_report.xlsx');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
          GENERATE EXCEL
        </button>
        <button
          type="button"
          onClick={() => setCustomReportOpen(true)}
          className="rounded-lg bg-[var(--skin-banner)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          CUSTOMIZED REPORT
        </button>
      </div>

      <CustomizedReportModal
        isOpen={customReportOpen}
        onClose={() => setCustomReportOpen(false)}
        moduleKey="SALES_ENQUIRY"
        reportTitle="ENQUIRY"
        initialTemplate={reportTemplate}
        rows={filteredData}
        columns={reportColumns}
        fileNamePrefix="enquiry_custom_report"
      />
    </div>
  );
};
