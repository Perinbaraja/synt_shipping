import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  CheckSquare,
  Download,
  FileSpreadsheet,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useTenant } from '../../hooks/useTenant';
import { useToastStore } from '../../stores/useToastStore';

export interface ReportColumnOption<T> {
  key: string;
  label: string;
  getValue: (row: T) => string | number;
  presets?: Array<'STANDARD' | 'EXECUTIVE SUMMARY' | 'DETAILED CRM'>;
}

interface SavedCustomTemplate {
  name: string;
  columnKeys: string[];
}

interface CustomizedReportModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  moduleKey: string;
  reportTitle: string;
  initialTemplate?: string;
  rows: T[];
  columns: ReportColumnOption<T>[];
  fileNamePrefix: string;
}

const BUILTIN_PRESETS = ['STANDARD', 'EXECUTIVE SUMMARY', 'DETAILED CRM'] as const;

function getStorageKey(tenantId: string | undefined, moduleKey: string): string {
  return `synt_custom_reports_${tenantId ?? 'default'}_${moduleKey}`;
}

function loadSavedTemplates(storageKey: string): SavedCustomTemplate[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedCustomTemplate =>
        Boolean(item) &&
        typeof (item as SavedCustomTemplate).name === 'string' &&
        Array.isArray((item as SavedCustomTemplate).columnKeys)
    );
  } catch {
    return [];
  }
}

export function CustomizedReportModal<T>({
  isOpen,
  onClose,
  moduleKey,
  reportTitle,
  initialTemplate = 'STANDARD',
  rows,
  columns,
  fileNamePrefix,
}: CustomizedReportModalProps<T>) {
  const { tenant } = useTenant();
  const showToast = useToastStore((s) => s.showToast);
  const storageKey = getStorageKey(tenant?.id, moduleKey);

  const [savedTemplates, setSavedTemplates] = useState<SavedCustomTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState(initialTemplate);
  const [orderedColumnKeys, setOrderedColumnKeys] = useState<string[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  const applyTemplateColumns = (
    templateName: string,
    templatesList: SavedCustomTemplate[]
  ) => {
    const custom = templatesList.find((t) => t.name === templateName);
    if (custom) {
      const validSet = new Set(columns.map((c) => c.key));
      const validSaved = custom.columnKeys.filter((k) => validSet.has(k));
      const remaining = columns.map((c) => c.key).filter((k) => !validSaved.includes(k));
      setOrderedColumnKeys([...validSaved, ...remaining]);
      setSelectedKeys(validSaved);
      return;
    }

    const allKeys = columns.map((c) => c.key);
    setOrderedColumnKeys(allKeys);

    if (templateName === 'DETAILED CRM') {
      setSelectedKeys(allKeys);
      return;
    }

    if (templateName === 'EXECUTIVE SUMMARY') {
      const execKeys = columns
        .filter((c) => c.presets?.includes('EXECUTIVE SUMMARY'))
        .map((c) => c.key);
      setSelectedKeys(execKeys.length > 0 ? execKeys : allKeys.slice(0, 6));
      return;
    }

    const standardKeys = columns
      .filter((c) => !c.presets || c.presets.includes('STANDARD'))
      .map((c) => c.key);
    setSelectedKeys(standardKeys.length > 0 ? standardKeys : allKeys.slice(0, 8));
  };

  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadSavedTemplates(storageKey);
    setSavedTemplates(loaded);
    setSelectedTemplate(initialTemplate);
    applyTemplateColumns(initialTemplate, loaded);
    setShowSaveInput(false);
    setNewTemplateName('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialTemplate, storageKey]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const columnMap = useMemo(() => {
    const map = new Map<string, ReportColumnOption<T>>();
    columns.forEach((col) => map.set(col.key, col));
    return map;
  }, [columns]);

  const activeColumns = useMemo(
    () =>
      orderedColumnKeys
        .filter((key) => selectedKeys.includes(key))
        .map((key) => columnMap.get(key))
        .filter((col): col is ReportColumnOption<T> => Boolean(col)),
    [orderedColumnKeys, selectedKeys, columnMap]
  );

  if (!isOpen) {
    return null;
  }

  const toggleColumn = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const moveColumn = (key: string, direction: -1 | 1) => {
    setOrderedColumnKeys((prev) => {
      const idx = prev.indexOf(key);
      const nextIdx = idx + direction;
      if (idx === -1 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      if (moved) {
        copy.splice(nextIdx, 0, moved);
      }
      return copy;
    });
  };

  const handleSaveTemplate = () => {
    const trimmed = newTemplateName.trim().toUpperCase();
    if (!trimmed) {
      showToast('Enter a template name to save.', 'error');
      return;
    }
    if (selectedKeys.length === 0) {
      showToast('Select at least one column.', 'error');
      return;
    }
    const orderedSelected = orderedColumnKeys.filter((k) => selectedKeys.includes(k));
    const nextTemplates = [
      ...savedTemplates.filter((t) => t.name !== trimmed),
      { name: trimmed, columnKeys: orderedSelected },
    ];
    localStorage.setItem(storageKey, JSON.stringify(nextTemplates));
    setSavedTemplates(nextTemplates);
    setSelectedTemplate(trimmed);
    setShowSaveInput(false);
    setNewTemplateName('');
    showToast(`Saved custom report template "${trimmed}".`);
  };

  const handleDeleteTemplate = (name: string) => {
    const nextTemplates = savedTemplates.filter((t) => t.name !== name);
    localStorage.setItem(storageKey, JSON.stringify(nextTemplates));
    setSavedTemplates(nextTemplates);
    setSelectedTemplate('STANDARD');
    applyTemplateColumns('STANDARD', nextTemplates);
    showToast(`Deleted template "${name}".`, 'info');
  };

  const buildFormattedRows = (): Record<string, string | number>[] =>
    rows.map((row) => {
      const obj: Record<string, string | number> = {};
      activeColumns.forEach((col) => {
        obj[col.label] = col.getValue(row);
      });
      return obj;
    });

  const handleExportExcel = () => {
    if (activeColumns.length === 0) {
      showToast('Select at least one column to export.', 'error');
      return;
    }
    const formatted = buildFormattedRows();
    const ws = XLSX.utils.json_to_sheet(formatted);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Customized Report');
    const safeTemplate = selectedTemplate.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const fileName = `${fileNamePrefix}_${safeTemplate}.xlsx`;
    XLSX.writeFile(wb, fileName);
    showToast(`Exported ${fileName} (${formatted.length} rows).`);
  };

  const handleExportCsv = () => {
    if (activeColumns.length === 0) {
      showToast('Select at least one column to export.', 'error');
      return;
    }
    const formatted = buildFormattedRows();
    const ws = XLSX.utils.json_to_sheet(formatted);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTemplate = selectedTemplate.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const fileName = `${fileNamePrefix}_${safeTemplate}.csv`;
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${fileName} (${formatted.length} rows).`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5">
      <div className="flex h-[90vh] max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between bg-[var(--skin-banner)] px-5 py-3 text-white">
          <div>
            <h3 className="text-sm font-bold tracking-wide">{reportTitle} — CUSTOMIZED REPORT</h3>
            <p className="text-[11px] text-white/80">
              Choose columns, reorder layout, save templates, or export ({rows.length} records)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-white/15"
            aria-label="Close customized report"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Template Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[11px] font-bold text-slate-600">TEMPLATE:</label>
            <select
              value={selectedTemplate}
              onChange={(e) => {
                setSelectedTemplate(e.target.value);
                applyTemplateColumns(e.target.value, savedTemplates);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <optgroup label="Built-in Presets">
                {BUILTIN_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </optgroup>
              {savedTemplates.length > 0 ? (
                <optgroup label="Saved Custom Templates">
                  {savedTemplates.map((tpl) => (
                    <option key={tpl.name} value={tpl.name}>
                      {tpl.name}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>

            {savedTemplates.some((t) => t.name === selectedTemplate) ? (
              <button
                type="button"
                onClick={() => handleDeleteTemplate(selectedTemplate)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-100"
                title="Delete saved template"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showSaveInput ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="Template name..."
                  className="w-40 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={handleSaveTemplate}
                  className="rounded-lg bg-[var(--skin-banner)] px-2.5 py-1 text-xs font-bold text-white hover:opacity-90"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveInput(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSaveInput(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-[var(--skin-accent)]" />
                SAVE AS TEMPLATE
              </button>
            )}
          </div>
        </div>

        {/* Body: Column Picker + Live Preview */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          {/* Left: Column Selector */}
          <div className="flex min-h-0 flex-col border-b border-slate-200 bg-white lg:w-1/3 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
              <span className="text-xs font-bold text-slate-700">
                COLUMNS ({selectedKeys.length}/{columns.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedKeys(columns.map((c) => c.key))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--skin-accent)] hover:underline"
                >
                  <CheckSquare className="h-3 w-3" />
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedKeys([])}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:underline"
                >
                  <Square className="h-3 w-3" />
                  Clear
                </button>
              </div>
            </div>

            <div className="max-h-56 flex-1 space-y-1 overflow-y-auto overscroll-contain p-3 lg:max-h-none">
              {orderedColumnKeys.map((key, idx) => {
                const col = columnMap.get(key);
                if (!col) return null;
                const checked = selectedKeys.includes(key);
                return (
                  <div
                    key={key}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                      checked
                        ? 'border-slate-300 bg-slate-50 text-slate-800'
                        : 'border-slate-200 bg-white text-slate-400'
                    }`}
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleColumn(key)}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-[var(--skin-accent)]"
                      />
                      <span className="font-semibold">{col.label}</span>
                    </label>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveColumn(key, -1)}
                        className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedColumnKeys.length - 1}
                        onClick={() => moveColumn(key, 1)}
                        className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="flex min-h-0 flex-1 flex-col bg-slate-50/40 lg:w-2/3">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
              <span className="text-xs font-bold text-slate-700">
                LIVE PREVIEW ({Math.min(rows.length, 50)} of {rows.length} rows)
              </span>
              <span className="text-[11px] text-slate-500">
                Exports include all {rows.length} filtered rows
              </span>
            </div>
            <div className="flex-1 overflow-auto p-3">
              {activeColumns.length === 0 ? (
                <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500">
                  Select at least one column on the left to preview the report.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-[var(--skin-banner)] text-white">
                        {activeColumns.map((col) => (
                          <th
                            key={col.key}
                            className="whitespace-nowrap border-r border-white/15 px-3 py-2 text-[11px] font-bold last:border-r-0"
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={activeColumns.length}
                            className="px-4 py-8 text-center text-xs text-slate-400"
                          >
                            No records match the current search filters.
                          </td>
                        </tr>
                      ) : (
                        rows.slice(0, 50).map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50">
                            {activeColumns.map((col) => (
                              <td
                                key={col.key}
                                className="whitespace-nowrap px-3 py-2 text-slate-700"
                              >
                                {col.getValue(row) || '-'}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            EXPORT CSV
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            EXPORT EXCEL
          </button>
        </div>
      </div>
    </div>
  );
}
