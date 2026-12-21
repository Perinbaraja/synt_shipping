import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ExternalLink, Loader2, Search, X, Zap } from 'lucide-react';
import {
  FINANCIAL_YEARS,
  FinancialYear,
  QUICK_SEARCH_FIELDS,
  QuickSearchField,
} from '../../config/themeConfig';
import {
  QuickSearchResult,
  salesService,
} from '../../features/sales/salesService';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';

const FIELD_DEFAULT_SCREEN: Partial<
  Record<QuickSearchField, { title: string; moduleKey: string }>
> = {
  'Lead Company (Sales)': { title: 'LEAD COMPANY', moduleKey: 'SALES_LEAD_COMPANY' },
  'Enquiry No (Sales)': { title: 'ENQUIRY', moduleKey: 'SALES_ENQUIRY' },
  'Quotation No (Sales)': { title: 'QUOTATION', moduleKey: 'SALES_QUOTATION' },
  'Contract No (Sales)': { title: 'CONTRACT', moduleKey: 'SALES_CONTRACT' },
};

export const QuickSearchModal: React.FC = () => {
  const isOpen = useThemeStore((s) => s.isQuickSearchOpen);
  const setOpen = useThemeStore((s) => s.setQuickSearchOpen);
  const globalFy = useThemeStore((s) => s.financialYear);
  const openTab = useTabStore((s) => s.openTab);

  const [searchBy, setSearchBy] = useState<QuickSearchField>(
    'Booking No (Booking)'
  );
  const [financialYear, setFinancialYear] = useState<FinancialYear>(globalFy);
  const [inputValue, setInputValue] = useState('');
  const [debouncedInput, setDebouncedInput] = useState('');
  const [topPx, setTopPx] = useState(50);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedInput(inputValue.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  const { data: liveMatches = [], isFetching: isSearching } = useQuery({
    queryKey: ['quick-search-modal', debouncedInput, searchBy, financialYear],
    queryFn: () =>
      salesService.quickSearch({
        q: debouncedInput,
        searchBy,
        financialYear,
      }),
    enabled: isOpen && debouncedInput.length >= 2,
  });

  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFinancialYear(globalFy);
  }, [globalFy]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent): void => {
      if (!isDraggingRef.current) return;
      didDragRef.current = true;
      const pct = Math.min(85, Math.max(15, (e.clientY / window.innerHeight) * 100));
      setTopPx(pct);
    };
    const onMouseUp = (): void => {
      isDraggingRef.current = false;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const openResultTab = (item: QuickSearchResult): void => {
    openTab({
      id: `${item.entityType.toLowerCase()}-${item.id}`,
      title: `${item.entityType}: ${item.referenceNo}`,
      moduleKey: item.moduleKey,
      params: { id: item.id },
    });
    setOpen(false);
  };

  const handleGo = (mode: 'open' | 'deep'): void => {
    const trimmed = inputValue.trim();

    if (mode === 'open') {
      if (!trimmed) {
        const targetScreen = FIELD_DEFAULT_SCREEN[searchBy];
        if (targetScreen) {
          openTab({
            id: `module-${targetScreen.moduleKey}`,
            title: targetScreen.title,
            moduleKey: targetScreen.moduleKey,
          });
          setOpen(false);
          return;
        }
      } else {
        const exactMatch = liveMatches.find(
          (m) => m.referenceNo.toLowerCase() === trimmed.toLowerCase()
        );
        const singleMatch = liveMatches.length === 1 ? liveMatches[0] : undefined;
        const directTarget = exactMatch ?? singleMatch;
        if (directTarget) {
          openResultTab(directTarget);
          return;
        }
      }
    }

    const labelPrefix = mode === 'deep' ? 'DEEP SEARCH' : 'QUICK SEARCH';
    const tabTitle = trimmed
      ? `${labelPrefix}: ${trimmed}`
      : `${labelPrefix}: ${searchBy}`;

    openTab({
      id: `search-${mode}-${searchBy}-${trimmed || 'all'}`,
      title: tabTitle,
      moduleKey: mode === 'deep' ? 'DEEP_SEARCH' : 'QUICK_SEARCH',
      params: {
        searchBy,
        financialYear,
        query: trimmed,
      },
    });
    setOpen(false);
  };

  return (
    <>
      {/* Draggable Floating Lightning-Search Button */}
      <button
        type="button"
        onMouseDown={() => {
          isDraggingRef.current = true;
          didDragRef.current = false;
        }}
        onClick={() => {
          if (!didDragRef.current) {
            setOpen(true);
          }
        }}
        style={{ top: `${topPx}%` }}
        title="Quick Search (Ctrl + K) — Drag vertically to reposition"
        aria-label="Open global quick search"
        className="fixed right-2 z-40 hidden h-10 w-10 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border border-gray-200 bg-white text-[#428bca] shadow-lg transition-shadow hover:shadow-xl active:cursor-grabbing lg:flex"
      >
        <Search className="h-4 w-4" />
        <Zap className="absolute right-1.5 top-1.5 h-2.5 w-2.5 fill-amber-400 text-amber-500" />
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-lg bg-[var(--skin-banner)] px-5 py-3 text-white">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Zap className="h-4 w-4 text-amber-300" />
                <span>GLOBAL QUICK SEARCH (Ctrl + K)</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close quick search"
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGo('open');
              }}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-gray-700">
                  SEARCH BY (21 QUICK FIELDS)
                </label>
                <select
                  value={searchBy}
                  onChange={(e) =>
                    setSearchBy(e.target.value as QuickSearchField)
                  }
                  className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-800 focus:border-synt-primary focus:outline-none"
                >
                  {QUICK_SEARCH_FIELDS.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-gray-700">
                  FINANCIAL YEAR
                </label>
                <select
                  value={financialYear}
                  onChange={(e) =>
                    setFinancialYear(e.target.value as FinancialYear)
                  }
                  className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-800 focus:border-synt-primary focus:outline-none"
                >
                  {FINANCIAL_YEARS.map((fy) => (
                    <option key={fy} value={fy}>
                      {fy}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-gray-700">
                  INPUT VALUE
                </label>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enter reference / company / port and press Enter..."
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-synt-primary focus:outline-none"
                />
                {debouncedInput.length >= 2 ? (
                  <div className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/70">
                    {isSearching ? (
                      <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-slate-500">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--skin-accent)]" />
                        Searching...
                      </div>
                    ) : liveMatches.length === 0 ? (
                      <div className="px-3 py-2.5 text-xs text-slate-500">
                        No live matches for &ldquo;{debouncedInput}&rdquo;. Click Deep Search to search all modules.
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-200">
                        {liveMatches.slice(0, 6).map((item) => (
                          <li key={`${item.entityType}-${item.id}`}>
                            <button
                              type="button"
                              onClick={() => openResultTab(item)}
                              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-white"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">
                                    {item.entityType}
                                  </span>
                                  <span className="truncate font-bold text-slate-900">
                                    {item.referenceNo}
                                  </span>
                                </div>
                                <p className="truncate text-[11px] text-slate-500">
                                  {item.title} — {item.subtitle}
                                </p>
                              </div>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="rounded bg-[var(--skin-banner)] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                >
                  GO (OPEN SCREEN)
                </button>
                <button
                  type="button"
                  onClick={() => handleGo('deep')}
                  className="inline-flex items-center justify-center gap-1.5 rounded border border-[#428bca] bg-white px-4 py-2 text-xs font-bold text-[#428bca] hover:bg-blue-50"
                >
                  <span>Deep Search &amp; Linked Records</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
};
