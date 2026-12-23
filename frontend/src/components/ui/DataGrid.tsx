import React, { useMemo, useState } from 'react';
import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useToastStore } from '../../stores/useToastStore';

interface DataGridProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  exportFileName?: string;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  emptyMessage?: string;
  showRecordCapNotice?: boolean;
  initialPageSize?: number;
  enableRowSelection?: boolean;
  selectedRowIds?: Record<string, boolean>;
  onSelectionChange?: (next: Record<string, boolean>) => void;
  getRowId?: (row: TData, index: number) => string;
}

export function DataGrid<TData>({
  columns,
  data,
  exportFileName = 'export',
  isLoading = false,
  isError = false,
  errorMessage = 'Failed to load records.',
  emptyMessage = 'No records found.',
  showRecordCapNotice = false,
  initialPageSize = 10,
  enableRowSelection = false,
  selectedRowIds = {},
  onSelectionChange,
  getRowId,
}: DataGridProps<TData>): React.ReactElement {
  const showToast = useToastStore((s) => s.showToast);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const resolveRowId = (row: TData, index: number): string => {
    if (getRowId) return getRowId(row, index);
    const maybeId = (row as { id?: unknown })?.id;
    return typeof maybeId === 'string' && maybeId ? maybeId : String(index);
  };

  const allSelected =
    enableRowSelection &&
    data.length > 0 &&
    data.every((item, idx) => Boolean(selectedRowIds[resolveRowId(item, idx)]));

  const effectiveColumns = useMemo<ColumnDef<TData, unknown>[]>(() => {
    if (!enableRowSelection) return columns;
    const selectColumn: ColumnDef<TData, unknown> = {
      id: '__select__',
      enableSorting: false,
      header: () => (
        <input
          type="checkbox"
          aria-label="Select all rows"
          checked={allSelected}
          onChange={(e) => {
            if (!onSelectionChange) return;
            if (!e.target.checked) {
              onSelectionChange({});
              return;
            }
            const next: Record<string, boolean> = {};
            data.forEach((item, idx) => {
              next[resolveRowId(item, idx)] = true;
            });
            onSelectionChange(next);
          }}
          className="h-3.5 w-3.5 cursor-pointer rounded border-white/60 accent-amber-400"
        />
      ),
      cell: ({ row }) => {
        const id = resolveRowId(row.original, row.index);
        return (
          <input
            type="checkbox"
            aria-label={`Select row ${id}`}
            checked={Boolean(selectedRowIds[id])}
            onChange={(e) => {
              if (!onSelectionChange) return;
              onSelectionChange({
                ...selectedRowIds,
                [id]: e.target.checked,
              });
            }}
            className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-[var(--skin-banner)]"
          />
        );
      },
    };
    return [selectColumn, ...columns];
  }, [enableRowSelection, columns, allSelected, data, selectedRowIds, onSelectionChange]);

  const table = useReactTable({
    data,
    columns: effectiveColumns,
    state: {
      sorting,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: initialPageSize,
      },
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleExportExcel = (): void => {
    const visibleRows = table.getFilteredRowModel().rows.map((row) => {
      const record: Record<string, string> = {};
      for (const cell of row.getVisibleCells()) {
        const header = cell.column.columnDef.header;
        if (
          cell.column.id !== '__select__' &&
          typeof header === 'string' &&
          header !== 'VIEW' &&
          header !== 'DELETE' &&
          header !== 'PRINT' &&
          header !== 'UNLOCK'
        ) {
          const val = cell.getValue();
          record[header] =
            val !== null && val !== undefined ? String(val) : '';
        }
      }
      return record;
    });

    const ws = XLSX.utils.json_to_sheet(visibleRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Records');
    XLSX.writeFile(wb, `${exportFileName}.xlsx`);
    showToast(`Exported ${visibleRows.length} row(s) to ${exportFileName}.xlsx`);
  };

  const pageCount = Math.max(1, table.getPageCount());
  const currentPage = table.getState().pagination.pageIndex;

  return (
    <div className="space-y-2.5">
      {showRecordCapNotice ? (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>
            NOTE: Result count is restricted to maximum limit of 200 records.
            Kindly narrow down the search as required.
          </span>
        </div>
      ) : null}

      {/* Top Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleExportExcel}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          <span>EXCEL</span>
        </button>

        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Global Filter"
            aria-label="Global Filter"
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none"
          />
        </div>
      </div>

      {/* Mobile Card List (< 640px) */}
      <div className="space-y-2.5 sm:hidden">
        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            Loading records...
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-xs text-red-600">
            {errorMessage}
          </div>
        ) : table.getRowModel().rows.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-400">
            {emptyMessage}
          </div>
        ) : (
          table.getRowModel().rows.map((row) => {
            const cells = row.getVisibleCells();
            const actionCells = cells.filter(
              (c) =>
                c.column.columnDef.header === 'VIEW' ||
                c.column.columnDef.header === 'DELETE'
            );
            const dataCells = cells.filter(
              (c) =>
                c.column.columnDef.header !== 'VIEW' &&
                c.column.columnDef.header !== 'DELETE'
            );

            const primaryCell = dataCells[0];
            const restCells = dataCells.slice(1);
            const isExpanded = Boolean(expandedCards[row.id]);
            const visibleDetailCells = isExpanded
              ? restCells
              : restCells.slice(0, 4);

            return (
              <div
                key={row.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
              >
                {/* Card Header: Full-width Title + Top-Right Action */}
                <div className="flex items-start justify-between gap-2.5 border-b border-slate-100 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    {primaryCell ? (
                      <>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {typeof primaryCell.column.columnDef.header === 'string'
                            ? primaryCell.column.columnDef.header
                            : primaryCell.column.id}
                        </div>
                        <div className="mt-0.5 text-xs font-bold leading-snug text-slate-900">
                          {flexRender(
                            primaryCell.column.columnDef.cell,
                            primaryCell.getContext()
                          )}
                        </div>
                      </>
                    ) : null}
                  </div>

                  {actionCells.length > 0 ? (
                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                      {actionCells.map((cell) => (
                        <div key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Metadata Grid */}
                {visibleDetailCells.length > 0 ? (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2 bg-slate-50/60 px-3.5 py-2.5 text-[11px]">
                    {visibleDetailCells.map((cell) => (
                      <div key={cell.id} className="min-w-0">
                        <div className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          {typeof cell.column.columnDef.header === 'string'
                            ? cell.column.columnDef.header
                            : cell.column.id}
                        </div>
                        <div className="truncate font-medium text-slate-700">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {restCells.length > 4 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCards((prev) => ({
                        ...prev,
                        [row.id]: !prev[row.id],
                      }))
                    }
                    className="w-full border-t border-slate-100 bg-white py-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  >
                    {isExpanded
                      ? 'Show Less'
                      : `Show All (${restCells.length - 4} more)`}
                  </button>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {/* Tablet & Desktop Table (>= 640px) */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white sm:block">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-[var(--skin-banner)] text-[11px] text-white"
              >
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sortDir = header.column.getIsSorted();

                  return (
                    <th
                      key={header.id}
                      className="border-r border-white/15 px-3 py-2.5 font-bold uppercase tracking-wider last:border-r-0"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 whitespace-nowrap hover:opacity-90"
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </span>
                          {sortDir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-amber-300" />
                          ) : sortDir === 'desc' ? (
                            <ArrowDown className="h-3 w-3 text-amber-300" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              Array.from({ length: 4 }, (_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {effectiveColumns.map((_, cIdx) => (
                    <td key={cIdx} className="px-3 py-2.5">
                      <div className="h-3.5 rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td
                  colSpan={effectiveColumns.length}
                  className="px-4 py-8 text-center text-xs text-red-600"
                >
                  {errorMessage}
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={effectiveColumns.length}
                  className="px-4 py-8 text-center text-xs text-slate-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={`transition-colors hover:bg-blue-50/50 ${
                    idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="whitespace-nowrap border-r border-slate-100 px-3 py-2 text-slate-700 last:border-r-0"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
        <span>
          Page <strong className="text-slate-700">{currentPage + 1}</strong> of{' '}
          <strong className="text-slate-700">{pageCount}</strong> (
          {table.getFilteredRowModel().rows.length} records)
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label="First page"
            className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-35"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="Previous page"
            className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {Array.from({ length: Math.min(5, pageCount) }, (_, i) => i).map(
            (pageIdx) => (
              <button
                key={pageIdx}
                type="button"
                onClick={() => table.setPageIndex(pageIdx)}
                className={`min-w-[26px] rounded-lg px-2 py-1 text-[11px] font-bold ${
                  currentPage === pageIdx
                    ? 'bg-[var(--skin-banner)] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pageIdx + 1}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="Next page"
            className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => table.setPageIndex(pageCount - 1)}
            disabled={!table.getCanNextPage()}
            aria-label="Last page"
            className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-35"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>

          <select
            aria-label="Rows per page"
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="ml-2 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
          >
            {[10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
