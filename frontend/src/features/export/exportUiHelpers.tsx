import React, { useState } from 'react';
import { ChevronDown, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useToastStore } from '../../stores/useToastStore';

export function exportRowsToExcel(rows: Record<string, unknown>[], fileName: string): void {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Export');
  XLSX.writeFile(wb, `${fileName}.xlsx`);
  useToastStore.getState().showToast(`Exported ${rows.length} row(s) to ${fileName}.xlsx`);
}

export function printRowsAsPdf(title: string): void {
  useToastStore.getState().showToast(`Preparing ${title} PDF view...`, 'info');
  window.print();
}

export function StatusBadge({ status }: { status: string }): React.ReactElement {
  const upper = status.toUpperCase();
  const color =
    upper.includes('CONFIRMED') || upper.includes('APPROVED') || upper.includes('RELEASED') || upper.includes('PAID')
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : upper.includes('CANCEL')
        ? 'bg-red-50 text-red-700 border-red-200'
        : upper.includes('PROGRESS') || upper.includes('POSTED')
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${color}`}>
      {status}
    </span>
  );
}

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}

export function MultiSelectDropdown({
  label,
  options,
  selected,
  onChange,
}: MultiSelectDropdownProps): React.ReactElement {
  const [open, setOpen] = useState(false);

  const toggle = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((x) => x !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div className="relative">
      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-left text-xs text-slate-700 hover:border-slate-400 focus:border-[var(--skin-banner)] focus:outline-none"
      >
        <span className="truncate">
          {selected.length === 0
            ? 'All'
            : `${selected.length} item${selected.length > 1 ? 's' : ''} selected`}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-30 mt-1 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
          {options.map((opt) => (
            <label
              key={opt}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-[var(--skin-banner)]"
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BottomActionButton({
  icon,
  label,
  onClick,
  variant = 'primary',
}: {
  icon?: 'excel' | 'pdf' | 'default';
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'emerald';
}): React.ReactElement {
  const cls =
    variant === 'emerald'
      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
      : variant === 'secondary'
        ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
        : 'bg-[var(--skin-banner)] text-white hover:opacity-90';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-xs transition-all ${cls}`}
    >
      {icon === 'excel' ? (
        <FileSpreadsheet className="h-3.5 w-3.5" />
      ) : icon === 'pdf' ? (
        <FileText className="h-3.5 w-3.5" />
      ) : null}
      <span>{label}</span>
    </button>
  );
}
