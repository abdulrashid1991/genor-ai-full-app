import { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
} from "@tanstack/react-table";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../table";
import { Pagination } from "../pagination";
import { Input } from "../input";
import { Select } from "../select";
import { Spinner } from "../spinner";
import { Text } from "../text";
import { Stack } from "../stack";
import { Row } from "../row";
import { Search } from "lucide-react";
import type { DataGridProps } from "./datagrid.types";

/**
 * DataGrid Component
 *
 * Advanced data table with sorting, filtering, pagination using @tanstack/react-table.
 *
 * @example
 * ```tsx
 * const columns: ColumnDef<User>[] = [
 *   { accessorKey: "name", header: "Name" },
 *   { accessorKey: "email", header: "Email" },
 *   { accessorKey: "role", header: "Role" },
 * ];
 *
 * <DataGrid
 *   data={users}
 *   columns={columns}
 *   enableSorting
 *   enableFiltering
 *   enablePagination
 * />
 * ```
 */
export function DataGrid<TData>({
  data,
  columns,
  enableSorting = true,
  enableFiltering = false,
  enablePagination = true,
  enableRowSelection = false,
  enableColumnVisibility = false,
  pageSizeOptions = [10, 25, 50, 100],
  initialPageSize = 10,
  onRowClick,
  onRowSelectionChange,
  size = "md",
  striped = true,
  hoverable = true,
  loading = false,
  emptyMessage = "No data available",
  className,
}: DataGridProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: enableFiltering ? getFilteredRowModel() : undefined,
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    enableRowSelection,
    initialState: {
      pagination: {
        pageSize: initialPageSize,
      },
    },
  });

  // Notify parent of row selection changes
  if (enableRowSelection && onRowSelectionChange) {
    const selectedRows = table.getFilteredSelectedRowModel().rows.map((row) => row.original);
    if (selectedRows.length > 0) {
      onRowSelectionChange(selectedRows);
    }
  }

  return (
    <Stack className={`${className || ""}`}>
      {/* Toolbar */}
      {(enableFiltering || enableColumnVisibility) && (
        <Row justify="between" align="center" className="gap-4 flex-wrap">
          {/* Global Filter */}
          {enableFiltering && (
            <div className="flex-1 min-w-64 p-3">
              <Input
                placeholder="Search..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                iconLeft={Search}
                size="sm"
              />
            </div>
          )}

          {/* Column Visibility (placeholder for future) */}
          {enableColumnVisibility && (
            <div className="text-sm text-muted-foreground">Column visibility</div>
          )}
        </Row>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : data.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <Text variant="body" color="secondary">
            {emptyMessage}
          </Text>
        </div>
      ) : (
        <Table size={size} striped={striped} hoverable={hoverable}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    sortable={header.column.getCanSort()}
                    sortDirection={
                      header.column.getIsSorted() === "asc"
                        ? "asc"
                        : header.column.getIsSorted() === "desc"
                          ? "desc"
                          : null
                    }
                    onSort={() => header.column.toggleSorting()}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                selected={row.getIsSelected()}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Pagination */}
      {enablePagination && !loading && data.length > 0 && (
        <Row justify="between" align="center" className="p-3 gap-4 flex-wrap">
          {/* Page Size Selector */}
          <Row align="center" className="gap-2">
            <Select
              value={table.getState().pagination.pageSize.toString()}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              size="sm"
              className="w-18"
            >
              {pageSizeOptions.map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </Select>
          </Row>

          {/* Page Info */}
          <Text variant="bodySmall" color="secondary">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} (
            {data.length} total)
          </Text>

          {/* Pagination Controls */}
          <Pagination
            currentPage={table.getState().pagination.pageIndex + 1}
            totalPages={table.getPageCount()}
            onPageChange={(page) => table.setPageIndex(page - 1)}
            size="sm"
          />
        </Row>
      )}
    </Stack>
  );
}
