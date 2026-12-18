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
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { QueueConfig, RowActionType } from '../../config/dashboardConfig';
import { useDashboardQueueQuery } from '../../hooks/useDashboardQueries';
import { DashboardRow } from '../../services/dashboardService';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';

interface DashboardSectionTableProps {
  queue: QueueConfig;
  isOpen: boolean;
  onOpenPrintModal?: (quotationNo: string) => void;
}

export const DashboardSectionTable: React.FC<DashboardSectionTableProps> = ({
  queue,
  isOpen,
  onOpenPrintModal,
}) => {
  const financialYear = useThemeStore((s) => s.financialYear);
  const skin = useThemeStore((s) => s.getActiveSkin());
  const openTab = useTabStore((s) => s.openTab);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const { data = [], isLoading, isError } = useDashboardQueueQuery({
    endpointKey: queue.endpointKey,
    financialYear,
    enabled: isOpen,
  });

  const handleRowAction = (action: RowActionType, row: DashboardRow): void => {
    const refNo = String(
      row.quotationNo ?? row.enquiryNo ?? row.bookingNo ?? row.voucherNo ?? 'RECORD'
    );

    if (action === 'PREVIEW' && queue.opensPrintModalOnPreview && onOpenPrintModal) {
      onOpenPrintModal(refNo);
      return;
    }

    if (action === 'VIEW' || action === 'PREVIEW') {
      openTab({
        id: `record-${queue.id}-${refNo}`,
        title: `${action}: ${refNo}`,
        moduleKey: `${queue.id.toUpperCase()}_${action}`,
        params: { refNo, financialYear },
      });
      return;
    }

    setActionMessage(`${action} triggered for ${refNo}.`);
    window.setTimeout(() => setActionMessage(null), 2500);
  };

  const columns = useMemo<ColumnDef<DashboardRow>[]>(() => {
    const actionCols: ColumnDef<DashboardRow>[] = (queue.actions ?? []).map(
      (action) => ({
        id: `action-${action}`,
        header: action,
        enableSorting: false,
        enableResizing: false,
        size: 92,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => handleRowAction(action, row.original)}
            style={{ backgroundColor: skin.accentBg }}
            className="rounded-md px-2.5 py-1 text-[10px] font-bold text-white shadow-xs transition-opacity hover:opacity-90"
          >
            {action}
          </button>
        ),
      })
    );

    const dataCols: ColumnDef<DashboardRow>[] = queue.columns.map((col) => ({
      accessorKey: col.key,
      header: col.label,
      enableResizing: true,
      cell: ({ getValue }) => {
        const val = getValue();
        return (
          <span className="whitespace-nowrap">
            {val !== null && val !== undefined ? String(val) : ''}
          </span>
        );
      },
    }));

    return [...actionCols, ...dataCols];
  }, [queue, skin.accentBg]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    columnResizeMode: 'onChange',
    initialState: {
      pagination: {
        pageSize: 10,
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
    const filteredRows = table
      .getFilteredRowModel()
      .rows.map((r) => {
        const obj: Record<string, string> = {};
        for (const col of queue.columns) {
          const val = r.original[col.key];
          obj[col.label] =
            val !== null && val !== undefined ? String(val) : '';
        }
        return obj;
      });

    const worksheet = XLSX.utils.json_to_sheet(filteredRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    XLSX.writeFile(
      workbook,
      `${queue.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${financialYear}.xlsx`
    );
  };

  const pageCount = Math.max(1, table.getPageCount());
  const currentPage = table.getState().pagination.pageIndex;

  return (
    <div className="space-y-3">
      {/* Modern Top Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>EXCEL</span>
          </button>

          {actionMessage ? (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
              {actionMessage}
            </span>
          ) : null}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Global Filter"
            aria-label={`Filter ${queue.title}`}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 transition-colors focus:border-slate-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Modern Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table
          className="w-full border-collapse text-left text-xs"
          style={{ minWidth: '100%' }}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                style={{ backgroundColor: skin.tableHeaderBg }}
                className="border-b border-slate-200 text-[11px] text-slate-600"
              >
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  return (
                    <th
                      key={header.id}
                      style={{ width: header.getSize() }}
                      className="relative px-3.5 py-2.5 font-bold uppercase tracking-wider"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-slate-900"
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </span>
                          <ArrowUpDown className="h-3 w-3 text-slate-400" />
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}

                      {header.column.getCanResize() ? (
                        <div
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize select-none hover:bg-slate-300/60"
                        />
                      ) : null}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-xs text-slate-500"
                >
                  Loading records...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-xs text-red-600"
                >
                  Unable to load queue data.
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-xs text-slate-400"
                >
                  No records found
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-slate-50/90"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-3.5 py-2.5 text-slate-700"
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

      {/* Modern Paginator */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
        <span>
          Showing page <strong className="text-slate-700">{currentPage + 1}</strong> of{' '}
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
                style={
                  currentPage === pageIdx
                    ? { backgroundColor: skin.accentBg }
                    : undefined
                }
                className={`min-w-[28px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  currentPage === pageIdx
                    ? 'text-white shadow-xs'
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
            className="ml-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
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
};
