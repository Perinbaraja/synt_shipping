import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  Download,
  FileSpreadsheet,
  FileUp,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  CustomizedReportModal,
  ReportColumnOption,
} from '../../components/ui/CustomizedReportModal';
import { DataGrid } from '../../components/ui/DataGrid';
import { MultiSelectDropdown } from '../../components/ui/MultiSelectDropdown';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import { getApiErrorMessage } from '../../utils/apiError';
import { MASTER_OPTIONS } from './salesMockData';
import { LeadFilterParams } from './salesService';
import { LeadCompany } from './salesTypes';
import { useBulkCreateLeads, useLeads } from './useSalesQueries';

function thirtyDaysAgoIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().slice(0, 10);
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const LeadCompanyList: React.FC = () => {
  const openTab = useTabStore((s) => s.openTab);
  const showToast = useToastStore((s) => s.showToast);

  const [companyName, setCompanyName] = useState('');
  const [salesContact, setSalesContact] = useState('');
  const [domesticOverseas, setDomesticOverseas] = useState('ALL');
  const [country, setCountry] = useState('ALL');
  const [prospect, setProspect] = useState('ALL');
  const [leadSource, setLeadSource] = useState('ALL');
  const [reportTemplate, setReportTemplate] = useState('STANDARD');
  const [statuses, setStatuses] = useState<string[]>([]);
  const [cargoTypes, setCargoTypes] = useState<string[]>([]);
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);
  const [createdFrom, setCreatedFrom] = useState(thirtyDaysAgoIso);
  const [createdTo, setCreatedTo] = useState(todayIso);
  const [orderByField, setOrderByField] = useState('createdDate');
  const [orderByDir, setOrderByDir] = useState<'ASC' | 'DSC'>('DSC');
  const [appliedFilters, setAppliedFilters] = useState<LeadFilterParams>({});
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [customReportOpen, setCustomReportOpen] = useState(false);

  const reportColumns = useMemo<ReportColumnOption<LeadCompany>[]>(
    () => [
      { key: 'companyName', label: 'COMPANY NAME', getValue: (r) => r.companyName, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'domesticOverseas', label: 'DOMESTIC / OVERSEAS', getValue: (r) => r.domesticOverseas },
      { key: 'city', label: 'CITY', getValue: (r) => r.city, presets: ['STANDARD'] },
      { key: 'state', label: 'STATE', getValue: (r) => r.state },
      { key: 'country', label: 'COUNTRY', getValue: (r) => r.country, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'website', label: 'WEBSITE', getValue: (r) => r.website, presets: ['STANDARD'] },
      { key: 'prospect', label: 'PROSPECT', getValue: (r) => r.prospect, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'salesContact', label: 'SALES CONTACT', getValue: (r) => r.salesContact, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'status', label: 'STATUS', getValue: (r) => r.status, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'leadSource', label: 'LEAD SOURCE', getValue: (r) => r.leadSource, presets: ['STANDARD'] },
      { key: 'cargoType', label: 'CARGO TYPE', getValue: (r) => r.cargoType },
      { key: 'serviceType', label: 'SERVICE TYPE', getValue: (r) => r.serviceType },
      { key: 'createdDate', label: 'CREATED DATE', getValue: (r) => r.createdDate, presets: ['STANDARD'] },
      { key: 'nextFollowupDate', label: 'NEXT FOLLOWUP DATE', getValue: (r) => r.nextFollowupDate, presets: ['STANDARD', 'EXECUTIVE SUMMARY'] },
      { key: 'contactsCount', label: 'CONTACTS COUNT', getValue: (r) => r.contacts.length },
      { key: 'address', label: 'ADDRESS', getValue: (r) => r.address },
    ],
    []
  );

  const {
    data: filteredData = [],
    isLoading,
    isError,
  } = useLeads(appliedFilters);
  const bulkCreateMutation = useBulkCreateLeads();

  const handleDownloadBulkTemplate = (): void => {
    const templateRows = [
      {
        'COMPANY NAME': 'SAMPLE LOGISTICS PVT LTD',
        'CARGO TYPE': 'GENERAL CARGO',
        'SERVICE TYPE': 'SEA FCL',
        WEBSITE: 'https://samplelogistics.com',
        'LEAD SOURCE': 'COLD CALL',
        PROSPECT: 'HOT',
        'APPLICABLE TO': 'Shipper, Consignee',
        'SALES CONTACT': 'RAMSIVA',
        STATUS: 'OPEN',
        'COMPANY PROFILE': 'Sample bulk import row',
        'DOMESTIC/OVERSEAS': 'DOMESTIC',
        ADDRESS: '12 Harbour Road, Chennai',
        CITY: 'CHENNAI',
        STATE: 'TAMIL NADU',
        COUNTRY: 'INDIA',
        'PIN CODE': '600001',
        'NEXT FOLLOWUP DATE': todayIso(),
        'CONTACT NAME': 'ARUN KUMAR',
        'CONTACT DESIGNATION': 'EXPORT MANAGER',
        'CONTACT COUNTRY CODE': '+91',
        'CONTACT MOBILE': '9876543210',
        'CONTACT PHONE': '04425221100',
        'CONTACT EMAIL': 'arun@samplelogistics.com',
        'CONTACT TEAMS ID': 'arun.sample',
        'KEY PERSON': 'YES',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'LeadTemplate');
    XLSX.writeFile(wb, 'lead_company_bulk_template.xlsx');
    showToast('Downloaded lead_company_bulk_template.xlsx');
  };

  const handleBulkFileUpload = async (file: File): Promise<void> => {
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        showToast('Uploaded file has no worksheet.', 'error');
        return;
      }

      const sheet = workbook.Sheets[firstSheetName];
      if (!sheet) {
        showToast('Unable to read worksheet from file.', 'error');
        return;
      }

      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
      });

      const formatCellValue = (val: unknown): string => {
        if (val instanceof Date && !Number.isNaN(val.getTime())) {
          return val.toISOString().slice(0, 10);
        }
        return String(val ?? '').trim();
      };

      const formatExcelDate = (val: string): string => {
        if (!val) return '';
        const num = Number(val);
        if (!Number.isNaN(num) && num > 25000 && num < 80000) {
          const utcDays = Math.floor(num - 25569);
          return new Date(utcDays * 86400 * 1000).toISOString().slice(0, 10);
        }
        return val;
      };

      const getField = (
        row: Record<string, unknown>,
        candidates: string[]
      ): string => {
        for (const [k, v] of Object.entries(row)) {
          const normalizedKey = k.trim().toUpperCase();
          if (candidates.includes(normalizedKey)) {
            return formatCellValue(v);
          }
        }
        return '';
      };

      const groupedLeads = new Map<string, Omit<LeadCompany, 'id'>>();

      rawRows.forEach((row, index) => {
        const company = getField(row, [
          'COMPANY NAME',
          'COMPANYNAME',
          'COMPANY',
        ]);
        if (!company) return;

        const domOv = getField(row, [
          'DOMESTIC/OVERSEAS',
          'DOMESTICOVERSEAS',
        ]).toUpperCase();
        const countryVal = getField(row, ['COUNTRY']) || 'INDIA';
        const domesticOverseas =
          domOv === 'OVERSEAS' || (domOv !== 'DOMESTIC' && countryVal.toUpperCase() !== 'INDIA')
            ? 'OVERSEAS'
            : 'DOMESTIC';

        const applicableRaw = getField(row, ['APPLICABLE TO', 'APPLICABLETO']);
        const applicableTo = applicableRaw
          ? applicableRaw
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : ['Shipper'];

        const contactName = getField(row, [
          'CONTACT NAME',
          'CONTACTNAME',
          'CONTACT PERSON',
          'NAME',
        ]);
        const contactDesignation = getField(row, [
          'CONTACT DESIGNATION',
          'DESIGNATION',
        ]);
        const contactCountryCode =
          getField(row, [
            'CONTACT COUNTRY CODE',
            'COUNTRY CODE',
            'MOBILE COUNTRY CODE',
          ]) || '+91';
        const contactMobile = getField(row, [
          'CONTACT MOBILE',
          'MOBILE',
          'MOBILE NO',
        ]);
        const contactPhone = getField(row, [
          'CONTACT PHONE',
          'PHONE',
          'LANDLINE',
        ]);
        const contactEmail = getField(row, ['CONTACT EMAIL', 'EMAIL']);
        const contactTeamsId = getField(row, [
          'CONTACT TEAMS ID',
          'TEAMS ID',
          'TEAMSID',
        ]);
        const keyPersonRaw = getField(row, [
          'KEY PERSON',
          'KEYPERSON',
          'IS KEY PERSON',
        ]).toUpperCase();
        const isKeyPerson =
          keyPersonRaw === 'YES' ||
          keyPersonRaw === 'TRUE' ||
          keyPersonRaw === '1' ||
          keyPersonRaw === 'Y';

        const hasContact = Boolean(
          contactName || contactMobile || contactEmail || contactPhone
        );
        const contactEntry = hasContact
          ? {
              id: `c-bulk-${Date.now()}-${index}`,
              name: contactName,
              designation: contactDesignation,
              countryCode: contactCountryCode,
              mobile: contactMobile,
              phone: contactPhone,
              email: contactEmail,
              teamsId: contactTeamsId,
              keyPerson: isKeyPerson,
            }
          : null;

        const key = company.toLowerCase();
        const existing = groupedLeads.get(key);
        if (existing) {
          if (contactEntry) {
            existing.contacts.push(contactEntry);
          }
          return;
        }

        groupedLeads.set(key, {
          companyName: company,
          domesticOverseas,
          city: getField(row, ['CITY']),
          state: getField(row, ['STATE']),
          country: countryVal,
          pinCode: getField(row, ['PIN CODE', 'PINCODE']),
          address: getField(row, ['ADDRESS']),
          website: getField(row, ['WEBSITE']),
          prospect: getField(row, ['PROSPECT']) || 'HOT',
          salesContact: getField(row, ['SALES CONTACT', 'SALESCONTACT']),
          createdDate:
            formatExcelDate(getField(row, ['CREATED DATE', 'CREATEDDATE'])) ||
            todayIso(),
          nextFollowupDate: formatExcelDate(
            getField(row, ['NEXT FOLLOWUP DATE', 'NEXTFOLLOWUPDATE'])
          ),
          leadSource: getField(row, ['LEAD SOURCE', 'LEADSOURCE']) || 'COLD CALL',
          cargoType:
            getField(row, ['CARGO TYPE', 'CARGOTYPE']) || 'GENERAL CARGO',
          serviceType:
            getField(row, ['SERVICE TYPE', 'SERVICETYPE']) || 'SEA FCL',
          applicableTo,
          status: getField(row, ['STATUS']) || 'OPEN',
          companyProfile: getField(row, ['COMPANY PROFILE', 'COMPANYPROFILE']),
          contacts: contactEntry ? [contactEntry] : [],
          progressUpdates: [],
          attachments: [],
          history: [],
        });
      });

      const parsedLeads = Array.from(groupedLeads.values());

      if (parsedLeads.length === 0) {
        showToast(
          'No valid rows found. Ensure a "COMPANY NAME" column is present.',
          'error'
        );
        return;
      }

      const result = await bulkCreateMutation.mutateAsync(parsedLeads);
      setBulkUploadOpen(false);
      showToast(`Imported ${result.count} lead company record(s) into database.`);
    } catch (error: unknown) {
      showToast(
        getApiErrorMessage(error, 'Failed to process bulk upload file.'),
        'error'
      );
    }
  };

  const handleSearch = (): void => {
    setAppliedFilters({
      companyName,
      salesContact,
      domesticOverseas,
      country,
      prospect,
      leadSource,
      statuses,
      cargoTypes,
      serviceTypes,
      createdFrom,
      createdTo,
      orderByField,
      orderByDir,
    });
  };

  const handleClear = (): void => {
    setCompanyName('');
    setSalesContact('');
    setDomesticOverseas('ALL');
    setCountry('ALL');
    setProspect('ALL');
    setLeadSource('ALL');
    setReportTemplate('STANDARD');
    setStatuses([]);
    setCargoTypes([]);
    setServiceTypes([]);
    setCreatedFrom(thirtyDaysAgoIso());
    setCreatedTo(todayIso());
    setOrderByField('createdDate');
    setOrderByDir('DSC');
    setAppliedFilters({});
  };

  const handleExportLeadsExcel = (fileName: string): void => {
    const ws = XLSX.utils.json_to_sheet(
      filteredData.map((l) => ({
        'COMPANY NAME': l.companyName,
        CITY: l.city,
        COUNTRY: l.country,
        WEBSITE: l.website,
        PROSPECT: l.prospect,
        'SALES CONTACT': l.salesContact,
        'CREATED DATE': l.createdDate,
        'NEXT FOLLOWUP DATE': l.nextFollowupDate,
        'LEAD SOURCE': l.leadSource,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'LeadCompany');
    XLSX.writeFile(wb, `${fileName}.xlsx`);
    showToast(`Exported ${fileName}.xlsx`);
  };

  const handleExportLeadContacts = (): void => {
    const rows = filteredData.flatMap((l) =>
      (Array.isArray(l.contacts) ? l.contacts : []).map((c) => ({
        'COMPANY NAME': l.companyName,
        NAME: c.name,
        DESIGNATION: c.designation,
        MOBILE: `${c.countryCode} ${c.mobile}`,
        PHONE: c.phone,
        EMAIL: c.email,
        'KEY PERSON': c.keyPerson ? 'YES' : 'NO',
      }))
    );

    if (rows.length === 0) {
      showToast(
        'No contact persons found for these Lead Companies. Open a Lead Company and add contacts first.',
        'info'
      );
      return;
    }

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'LeadContacts');
    XLSX.writeFile(wb, 'lead_contacts.xlsx');
    showToast(`Exported ${rows.length} contact(s) to lead_contacts.xlsx`);
  };

  const columns = useMemo<ColumnDef<LeadCompany, unknown>[]>(
    () => [
      { accessorKey: 'companyName', header: 'COMPANY NAME' },
      { accessorKey: 'city', header: 'CITY' },
      { accessorKey: 'country', header: 'COUNTRY' },
      { accessorKey: 'website', header: 'WEBSITE' },
      { accessorKey: 'prospect', header: 'PROSPECT' },
      { accessorKey: 'salesContact', header: 'SALES CONTACT' },
      { accessorKey: 'createdDate', header: 'CREATED DATE' },
      { accessorKey: 'nextFollowupDate', header: 'NEXT FOLLOWUP DATE' },
      { accessorKey: 'leadSource', header: 'LEAD SOURCE' },
      {
        id: 'view',
        header: 'VIEW',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() =>
              openTab({
                id: `lead-detail-${row.original.id}`,
                title: `LEAD: ${row.original.companyName}`,
                moduleKey: 'LEADCOMPANY_DETAIL',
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
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--skin-banner)] px-4 py-2.5 text-white">
          <h2 className="text-xs font-bold tracking-wider">
            LEADCOMPANY LISTING
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openTab({
                  id: `lead-new-${Date.now()}`,
                  title: 'NEW LEAD COMPANY',
                  moduleKey: 'LEADCOMPANY_DETAIL',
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

        {/* 13-input 6-column Filter Panel */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              COMPANY NAME
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Search company..."
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              SALES CONTACT
            </label>
            <input
              type="text"
              value={salesContact}
              onChange={(e) => setSalesContact(e.target.value)}
              placeholder="Sales contact..."
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              DOMESTIC/OVERSEAS
            </label>
            <select
              value={domesticOverseas}
              onChange={(e) => setDomesticOverseas(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">ALL</option>
              <option value="DOMESTIC">DOMESTIC</option>
              <option value="OVERSEAS">OVERSEAS</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              COUNTRY
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">ALL</option>
              {MASTER_OPTIONS.countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              PROSPECT
            </label>
            <select
              value={prospect}
              onChange={(e) => setProspect(e.target.value)}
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
              LEAD SOURCE
            </label>
            <select
              value={leadSource}
              onChange={(e) => setLeadSource(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">ALL</option>
              {MASTER_OPTIONS.leadSources.map((s) => (
                <option key={s} value={s}>
                  {s}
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

          <MultiSelectDropdown
            label="CARGO TYPE"
            options={MASTER_OPTIONS.cargoTypes}
            value={cargoTypes}
            onChange={setCargoTypes}
          />

          <MultiSelectDropdown
            label="SERVICE TYPE"
            options={MASTER_OPTIONS.serviceTypes}
            value={serviceTypes}
            onChange={setServiceTypes}
          />

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              CREATED DATE FROM
            </label>
            <input
              type="date"
              value={createdFrom}
              onChange={(e) => setCreatedFrom(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
              CREATED DATE TO
            </label>
            <input
              type="date"
              value={createdTo}
              onChange={(e) => setCreatedTo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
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
              {MASTER_OPTIONS.reportTemplates.map((t) => (
                <option key={t} value={t}>
                  {t}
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
                <option value="createdDate">CREATED DATE</option>
                <option value="companyName">COMPANY NAME</option>
                <option value="prospect">PROSPECT</option>
                <option value="nextFollowupDate">NEXT FOLLOWUP DATE</option>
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

        {/* DataGrid */}
        <div className="p-4">
          <DataGrid
            columns={columns}
            data={filteredData}
            exportFileName="lead_companies"
            isLoading={isLoading}
            isError={isError}
            showRecordCapNotice
          />
        </div>

        {/* Bottom Action Bar */}
        <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setBulkUploadOpen(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90 sm:w-auto sm:py-1.5"
          >
            <FileUp className="h-3.5 w-3.5" />
            EXCEL BULK UPLOAD
          </button>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleExportLeadContacts}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 sm:py-1.5"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              LEADCONTACT EXCEL
            </button>
            <button
              type="button"
              onClick={() => handleExportLeadsExcel('leadcompany_report')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 sm:py-1.5"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              GENERATE EXCEL
            </button>
            <button
              type="button"
              onClick={() => setCustomReportOpen(true)}
              className="rounded-lg bg-[var(--skin-banner)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90 sm:py-1.5"
            >
              CUSTOMIZED REPORT
            </button>
          </div>
        </div>
      </div>

      {bulkUploadOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-2xl bg-[var(--skin-banner)] px-5 py-3 text-white">
              <span className="text-xs font-bold">
                LEAD COMPANY EXCEL BULK UPLOAD
              </span>
              <button
                type="button"
                onClick={() => setBulkUploadOpen(false)}
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">
                  Upload `.xlsx`, `.xls`, or `.csv` with a `COMPANY NAME` column.
                </span>
                <button
                  type="button"
                  onClick={handleDownloadBulkTemplate}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Template
                </button>
              </div>

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f && !bulkCreateMutation.isPending) {
                    void handleBulkFileUpload(f);
                  }
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:border-[var(--skin-banner)]"
              >
                {bulkCreateMutation.isPending ? (
                  <>
                    <Loader2 className="h-8 w-8 animate-spin text-[var(--skin-banner)]" />
                    <span className="mt-2 text-xs font-bold text-slate-700">
                      Importing rows into database...
                    </span>
                  </>
                ) : (
                  <>
                    <FileUp className="h-8 w-8 text-[var(--skin-banner)]" />
                    <span className="mt-2 text-xs font-bold text-slate-700">
                      Drag &amp; drop Excel (.xlsx / .csv) file here
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  disabled={bulkCreateMutation.isPending}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void handleBulkFileUpload(f);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}

      <CustomizedReportModal
        isOpen={customReportOpen}
        onClose={() => setCustomReportOpen(false)}
        moduleKey="SALES_LEAD_COMPANY"
        reportTitle="LEAD COMPANY"
        initialTemplate={reportTemplate}
        rows={filteredData}
        columns={reportColumns}
        fileNamePrefix="lead_company_custom_report"
      />
    </div>
  );
};
