import React, { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { RotateCcw, Search } from 'lucide-react';
import { DataGrid } from '../../components/ui/DataGrid';
import { MultiSelectDropdown } from '../../components/ui/MultiSelectDropdown';
import { useToastStore } from '../../stores/useToastStore';
import { MASTER_OPTIONS } from './salesMockData';
import { CallActivityFilterParams } from './salesService';
import { CallActivityRecord } from './salesTypes';
import { useCallActivities } from './useSalesQueries';

export const CallActivityReport: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  const [modules, setModules] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedFilters, setAppliedFilters] =
    useState<CallActivityFilterParams>({});

  const {
    data: filteredData = [],
    isLoading,
    isError,
  } = useCallActivities(appliedFilters);

  const columns = useMemo<ColumnDef<CallActivityRecord, unknown>[]>(
    () => [
      { accessorKey: 'name', header: 'NAME' },
      { accessorKey: 'contactPerson', header: 'CONTACT PERSON' },
      { accessorKey: 'mobile', header: 'MOBILE' },
      { accessorKey: 'designation', header: 'DESIGNATION' },
      { accessorKey: 'prospect', header: 'PROSPECT' },
      { accessorKey: 'city', header: 'CITY' },
      { accessorKey: 'country', header: 'COUNTRY' },
      { accessorKey: 'salesContact', header: 'SALES CONTACT' },
      { accessorKey: 'callDate', header: 'CALL DATE' },
      { accessorKey: 'createdBy', header: 'CREATED BY' },
      { accessorKey: 'remarks', header: 'REMARKS' },
      { accessorKey: 'followType', header: 'FOLLOW TYPE' },
      { accessorKey: 'followupDate', header: 'FOLLOWUP DATE' },
      { accessorKey: 'nextAction', header: 'NEXT ACTION' },
      { accessorKey: 'authorizationPerson', header: 'AUTHORIZATION PERSON' },
    ],
    []
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--skin-banner)] px-4 py-2.5 text-white">
        <h2 className="text-xs font-bold tracking-wider">
          CALL ACTIVITY REPORT
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAppliedFilters({ modules, fromDate, toDate })}
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/25"
          >
            <Search className="h-3.5 w-3.5" />
            SEARCH
          </button>
          <button
            type="button"
            onClick={() => {
              setModules([]);
              setFromDate('');
              setToDate('');
              setAppliedFilters({});
              showToast('Filters cleared.', 'info');
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            CLEAR
          </button>
        </div>
      </div>

      {/* 3-Input Filter Panel */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
        <MultiSelectDropdown
          label="MODULE"
          options={MASTER_OPTIONS.modules}
          value={modules}
          onChange={setModules}
        />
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
      </div>

      <div className="p-4">
        <DataGrid
          columns={columns}
          data={filteredData}
          exportFileName="call_activity_report"
          isLoading={isLoading}
          isError={isError}
        />
      </div>
    </div>
  );
};
