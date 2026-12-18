import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X, Zap } from 'lucide-react';
import {
  FINANCIAL_YEARS,
  FinancialYear,
  QUICK_SEARCH_FIELDS,
  QuickSearchField,
} from '../../config/themeConfig';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';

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
  const [topPx, setTopPx] = useState(50);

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

  const handleGo = (mode: 'open' | 'deep'): void => {
    const trimmed = inputValue.trim();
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
                  placeholder="Enter reference / number and press Enter..."
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-synt-primary focus:outline-none"
                />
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
