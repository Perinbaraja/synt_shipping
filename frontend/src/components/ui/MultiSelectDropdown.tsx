import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

export const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select options...',
  required = false,
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent): void => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, search]);

  const allSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((opt) => value.includes(opt));

  const toggleOption = (opt: string): void => {
    if (value.includes(opt)) {
      onChange(value.filter((v) => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };

  const handleSelectAll = (): void => {
    if (allSelected) {
      onChange(value.filter((v) => !filteredOptions.includes(v)));
    } else {
      const merged = new Set([...value, ...filteredOptions]);
      onChange(Array.from(merged));
    }
  };

  const summaryText =
    value.length === 0
      ? placeholder
      : value.length === 1
        ? value[0]
        : `${value.length} items selected`;

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-600">
        {label}
        {required ? <span className="ml-0.5 text-red-500">*</span> : null}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between rounded-lg border bg-white px-2.5 py-1.5 text-left text-xs transition-colors ${
          error
            ? 'border-red-400 focus:border-red-500'
            : 'border-slate-300 hover:border-slate-400 focus:border-[var(--skin-banner)]'
        }`}
      >
        <span
          className={`truncate ${
            value.length === 0 ? 'text-slate-400' : 'font-medium text-slate-800'
          }`}
        >
          {summaryText}
        </span>
        <span className="flex items-center gap-1">
          {value.length > 0 ? (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.stopPropagation();
                  onChange([]);
                }
              }}
              aria-label={`Clear ${label}`}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3 w-3" />
            </span>
          ) : null}
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </span>
      </button>

      {error ? <p className="mt-1 text-[11px] text-red-600">{error}</p> : null}

      {isOpen ? (
        <div className="absolute left-0 z-40 mt-1 w-full min-w-[210px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1 pl-8 pr-2.5 text-xs focus:border-[var(--skin-banner)] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleSelectAll}
            className="mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] font-bold text-[var(--skin-banner)] hover:bg-slate-50"
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                allSelected
                  ? 'border-[var(--skin-banner)] bg-[var(--skin-banner)] text-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {allSelected ? <Check className="h-2.5 w-2.5" /> : null}
            </span>
            <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
          </button>

          <div className="max-h-44 space-y-0.5 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <p className="px-2 py-2 text-center text-[11px] text-slate-400">
                No matches
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const checked = value.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleOption(opt)}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[var(--skin-banner)] bg-[var(--skin-banner)] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span className="truncate">{opt}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
