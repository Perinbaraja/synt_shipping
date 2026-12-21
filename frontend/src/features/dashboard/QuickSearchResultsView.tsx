import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Loader2, Search, Zap } from 'lucide-react';
import {
  FINANCIAL_YEARS,
  FinancialYear,
  QUICK_SEARCH_FIELDS,
} from '../../config/themeConfig';
import { useTabStore } from '../../stores/useTabStore';
import { QuickSearchResult, salesService } from '../sales/salesService';

interface QuickSearchResultsViewProps {
  initialQuery?: string;
  initialSearchBy?: string;
  initialFinancialYear?: string;
  isDeepSearch?: boolean;
}

const ENTITY_BADGE_COLORS: Record<QuickSearchResult['entityType'], string> = {
  LEAD: 'bg-blue-100 text-blue-800',
  ENQUIRY: 'bg-amber-100 text-amber-800',
  QUOTATION: 'bg-emerald-100 text-emerald-800',
  CONTRACT: 'bg-purple-100 text-purple-800',
};

export const QuickSearchResultsView: React.FC<QuickSearchResultsViewProps> = ({
  initialQuery = '',
  initialSearchBy = 'Booking No (Booking)',
  initialFinancialYear = '2026-27',
  isDeepSearch = false,
}) => {
  const openTab = useTabStore((s) => s.openTab);

  const [queryInput, setQueryInput] = useState(initialQuery);
  const [searchBy, setSearchBy] = useState(initialSearchBy);
  const [financialYear, setFinancialYear] = useState(initialFinancialYear);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery.trim());
  const [submittedSearchBy, setSubmittedSearchBy] = useState(
    isDeepSearch ? '' : initialSearchBy
  );
  const [submittedFy, setSubmittedFy] = useState(initialFinancialYear);

  const { data: results = [], isLoading, isError } = useQuery({
    queryKey: [
      'quick-search-results',
      submittedQuery,
      submittedSearchBy,
      submittedFy,
    ],
    queryFn: () =>
      salesService.quickSearch({
        q: submittedQuery,
        searchBy: submittedSearchBy || undefined,
        financialYear: submittedFy,
      }),
    enabled: submittedQuery.length > 0,
  });

  const handleSearchSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    setSubmittedQuery(queryInput.trim());
    setSubmittedSearchBy(isDeepSearch ? '' : searchBy);
    setSubmittedFy(financialYear);
  };

  const handleOpenRecord = (item: QuickSearchResult): void => {
    openTab({
      id: `${item.entityType.toLowerCase()}-${item.id}`,
      title: `${item.entityType}: ${item.referenceNo}`,
      moduleKey: item.moduleKey,
      params: { id: item.id },
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--skin-banner)] px-5 py-3 text-white">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wide">
          <Zap className="h-4 w-4 text-amber-300" />
          <span>
            {isDeepSearch
              ? 'DEEP SEARCH & LINKED RECORDS'
              : 'GLOBAL QUICK SEARCH RESULTS'}
          </span>
        </div>
        <span className="rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-semibold">
          {results.length} Match(es)
        </span>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12"
      >
        {!isDeepSearch ? (
          <div className="sm:col-span-4">
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              SEARCH BY
            </label>
            <select
              value={searchBy}
              onChange={(e) => setSearchBy(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {QUICK_SEARCH_FIELDS.map((field) => (
                <option key={field} value={field}>
                  {field}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className={isDeepSearch ? 'sm:col-span-3' : 'sm:col-span-2'}>
          <label className="mb-1 block text-[11px] font-bold text-slate-600">
            FINANCIAL YEAR
          </label>
          <select
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value as FinancialYear)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            {FINANCIAL_YEARS.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </div>

        <div className={isDeepSearch ? 'sm:col-span-7' : 'sm:col-span-4'}>
          <label className="mb-1 block text-[11px] font-bold text-slate-600">
            REFERENCE / COMPANY / PORT
          </label>
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Enter company, enquiry no, quotation no, contract ref..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[var(--skin-accent)] focus:outline-none"
          />
        </div>

        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            <Search className="h-3.5 w-3.5" />
            SEARCH
          </button>
        </div>
      </form>

      <div className="p-4">
        {!submittedQuery ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-10 text-center text-xs text-slate-500">
            Enter a reference number, company name, or port above to search across
            Leads, Enquiries, Quotations, and Contracts.
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--skin-accent)]" />
            Searching records...
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-xs text-red-700">
            Failed to fetch search results. Please try again.
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-10 text-center text-xs text-slate-500">
            No matching records found for &ldquo;{submittedQuery}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[var(--skin-banner)] text-white">
                  <th className="px-3.5 py-2.5 text-[11px] font-bold">TYPE</th>
                  <th className="px-3.5 py-2.5 text-[11px] font-bold">REFERENCE NO</th>
                  <th className="px-3.5 py-2.5 text-[11px] font-bold">COMPANY / PARTY</th>
                  <th className="px-3.5 py-2.5 text-[11px] font-bold">DETAILS</th>
                  <th className="px-3.5 py-2.5 text-[11px] font-bold">DATE</th>
                  <th className="px-3.5 py-2.5 text-[11px] font-bold">STATUS</th>
                  <th className="px-3.5 py-2.5 text-right text-[11px] font-bold">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {results.map((item) => (
                  <tr key={`${item.entityType}-${item.id}`} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${ENTITY_BADGE_COLORS[item.entityType]}`}
                      >
                        {item.entityType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-bold text-slate-900">
                      {item.referenceNo}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-medium text-slate-700">
                      {item.title}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">{item.subtitle}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-500">
                      {item.date || '-'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenRecord(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--skin-banner)] px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
                      >
                        OPEN
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
