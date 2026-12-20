'use client';

// NS-BPG-010 & NS-M13-010: Reusable sortable, searchable, paginated @tanstack/react-table for Admin governance records
import { useState } from 'react';
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from '@/components/icons';

export const governanceTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

export type GovernanceTableFeatures = typeof governanceTableFeatures;
export type GovernanceColumnDef<TData extends object> = ColumnDef<
  GovernanceTableFeatures,
  TData,
  any
>;

interface GovernanceDataTableProps<TData extends object> {
  data: TData[];
  columns: GovernanceColumnDef<TData>[];
  searchPlaceholder?: string;
  emptyMessage: string;
  initialSorting?: SortingState;
  pageSize?: number;
}

export function GovernanceDataTable<TData extends object>({
  data,
  columns,
  searchPlaceholder = 'Filter records...',
  emptyMessage,
  initialSorting = [],
  pageSize = 10,
}: GovernanceDataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useTable({
    features: governanceTableFeatures,
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  const filteredCount = table.getFilteredRowModel().rows.length;
  const pageIndex = table.state.pagination.pageIndex;
  const activePageSize = table.state.pagination.pageSize;
  const pageCount = Math.max(1, table.getPageCount());
  const rangeStart = filteredCount === 0 ? 0 : pageIndex * activePageSize + 1;
  const rangeEnd = Math.min(filteredCount, (pageIndex + 1) * activePageSize);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            value={globalFilter}
            onChange={(e) => {
              setGlobalFilter(e.target.value);
              table.setPageIndex(0);
            }}
            placeholder={searchPlaceholder}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5C7C5D]/30"
          />
        </div>
        <p className="font-numeric text-[11px] text-muted-foreground tabular-nums">
          {filteredCount} matching record{filteredCount === 1 ? '' : 's'}
        </p>
      </div>

      <div className="overflow-x-auto border border-border rounded-xl">
        <table className="w-full text-xs text-left border-collapse">
          <thead className="bg-[#F7F5F0] dark:bg-[#222925] text-muted-foreground">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const ariaSort =
                    sorted === 'asc'
                      ? 'ascending'
                      : sorted === 'desc'
                        ? 'descending'
                        : canSort
                          ? 'none'
                          : undefined;

                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={ariaSort}
                      className="px-3 py-2 font-semibold whitespace-nowrap"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer select-none"
                        >
                          <table.FlexRender header={header} />
                          {sorted === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown className="w-3 h-3 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 opacity-50" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-muted-foreground">
                  {globalFilter ? 'No records match your search filter.' : emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-muted/35">
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2 whitespace-nowrap">
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filteredCount > pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="font-numeric tabular-nums">
            Showing {rangeStart}–{rangeEnd} of {filteredCount} · Page {pageIndex + 1} of{' '}
            {pageCount}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card text-foreground font-semibold hover:bg-muted disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card text-foreground font-semibold hover:bg-muted disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
