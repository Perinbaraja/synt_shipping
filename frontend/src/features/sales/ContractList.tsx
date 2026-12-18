import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { FileSpreadsheet, Plus, RotateCcw, Search } from 'lucide-react';
import * as XLSX from 'xlsx';
import { DataGrid } from '../../components/ui/DataGrid';
import { MultiSelectDropdown } from '../../components/ui/MultiSelectDropdown';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import { MASTER_OPTIONS } from './salesMockData';
import { ContractFilterParams } from './salesService';
import { ContractRecord } from './salesTypes';
import { useContracts } from './useSalesQueries';

export const ContractList: React.FC = () => {
  const openTab = useTabStore((s) => s.openTab);
  const showToast = useToastStore((s) => s.showToast);

  const [transactionType, setTransactionType] = useState('ALL');
  const [contractRef, setContractRef] = useState('');
  const [applicableTo, setApplicableTo] = useState('ALL');
  const [extCompany, setExtCompany] = useState('');
  const [statuses, setStatuses] = useState<string[]>([]);
  const [appliedFilters, setAppliedFilters] = useState<ContractFilterParams>(
    {}
  );

  const {
    data: filteredData = [],
    isLoading,
    isError,
  } = useContracts(appliedFilters);

  const columns = useMemo<ColumnDef<ContractRecord, unknown>[]>(
    () => [
      { accessorKey: 'contractRef', header: 'CONTRACT REF' },
      { accessorKey: 'internalCompany', header: 'INT COMPANY' },
      { accessorKey: 'extCompany', header: 'EXT COMPANY' },
      { accessorKey: 'applicableTo', header: 'APPLICABLE TO' },
      { accessorKey: 'fromDate', header: 'FROM' },
      { accessorKey: 'toDate', header: 'TO' },
      { accessorKey: 'origin', header: 'ORIGIN' },
      { accessorKey: 'destination', header: 'DESTINATION' },
      { accessorKey: 'shipmentType', header: 'SHIPMENT TYPE' },
      { accessorKey: 'transactionType', header: 'TRANSACTION TYPE' },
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
                id: `contract-detail-${row.original.id}`,
                title: `CTR: ${row.original.contractRef}`,
                moduleKey: 'CONTRACT_DETAIL',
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
        <h2 className="text-xs font-bold tracking-wider">CONTRACT LISTING</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openTab({
                id: `contract-new-${Date.now()}`,
                title: 'NEW CONTRACT',
                moduleKey: 'CONTRACT_DETAIL',
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            ADD
          </button>
          <button
            type="button"
            onClick={() =>
              setAppliedFilters({
                transactionType,
                contractRef,
                applicableTo,
                extCompany,
                statuses,
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/25"
          >
            <Search className="h-3.5 w-3.5" />
            SEARCH
          </button>
          <button
            type="button"
            onClick={() => {
              setTransactionType('ALL');
              setContractRef('');
              setApplicableTo('ALL');
              setExtCompany('');
              setStatuses([]);
              setAppliedFilters({});
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            CLEAR
          </button>
        </div>
      </div>

      {/* 5-Input Filter Panel */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            TRANSACTION TYPE
          </label>
          <select
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            <option value="SELLING">SELLING</option>
            <option value="BUYING">BUYING</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            CONTRACT REF
          </label>
          <input
            type="text"
            value={contractRef}
            onChange={(e) => setContractRef(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            APPLICABLE TO
          </label>
          <select
            value={applicableTo}
            onChange={(e) => setApplicableTo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">ALL</option>
            {MASTER_OPTIONS.applicableTo.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            EXT COMPANY
          </label>
          <input
            type="text"
            value={extCompany}
            onChange={(e) => setExtCompany(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <MultiSelectDropdown
          label="STATUS"
          options={MASTER_OPTIONS.statuses}
          value={statuses}
          onChange={setStatuses}
        />
      </div>

      <div className="p-4">
        <DataGrid
          columns={columns}
          data={filteredData}
          exportFileName="contracts"
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            const ws = XLSX.utils.json_to_sheet(filteredData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Contracts');
            XLSX.writeFile(wb, 'contract_report.xlsx');
            showToast('Exported contract_report.xlsx');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
          GENERATE EXCEL
        </button>
      </div>
    </div>
  );
};
