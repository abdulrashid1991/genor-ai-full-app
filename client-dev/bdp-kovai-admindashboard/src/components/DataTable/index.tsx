import { useState } from "react";
import { Card, CardBody, Row, Button, Text } from "@app/ui";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

interface Column<T> {
  key: keyof T;
  header: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  enablePagination?: boolean;
  enableSorting?: boolean;
  enableRowSelection?: boolean;
  pageSize?: number;
}

export default function DataTable<T extends Record<string, any>>({
  data,
  columns,
  enablePagination = true,
  enableSorting = true,
  enableRowSelection = false,
  pageSize = 10,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<keyof T | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  // Sorting logic
  const sortedData = sortColumn
    ? [...data].sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      })
    : data;

  // Pagination logic
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = enablePagination ? sortedData.slice(startIndex, endIndex) : sortedData;

  const handleSort = (column: keyof T) => {
    if (!enableSorting) return;
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const toggleRowSelection = (index: number) => {
    const newSelection = new Set(selectedRows);
    if (newSelection.has(index)) {
      newSelection.delete(index);
    } else {
      newSelection.add(index);
    }
    setSelectedRows(newSelection);
  };

  const toggleAllRows = () => {
    if (selectedRows.size === paginatedData.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(paginatedData.map((_, i) => i)));
    }
  };

  return (
    <div className="w-full!" data-testid="data_table_001">
      {/* Table Container */}
      <div className="overflow-x-auto! border! border-border! rounded-md!">
        <table className="w-full! text-sm!">
          <thead className="bg-surface-elevated! border-b! border-border!">
            <tr>
              {enableRowSelection && (
                <th className="px-3! py-2! text-left!">
                  <input
                    type="checkbox"
                    checked={selectedRows.size === paginatedData.length && paginatedData.length > 0}
                    onChange={toggleAllRows}
                    className="w-4! h-4! rounded! border-border!"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th key={String(column.key)} className="px-3! py-2! text-left!">
                  <button
                    onClick={() => column.sortable && handleSort(column.key)}
                    className={`flex! items-center! gap-2! font-semibold! text-content! ${
                      column.sortable ? "hover:text-brand-accent! cursor-pointer!" : ""
                    }`}
                    disabled={!column.sortable}
                  >
                    {column.header}
                    {column.sortable && (
                      <span className="text-content-secondary!">
                        {sortColumn === column.key ? (
                          sortDirection === "asc" ? (
                            <ArrowUp className="w-3! h-3!" />
                          ) : (
                            <ArrowDown className="w-3! h-3!" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3! h-3!" />
                        )}
                      </span>
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y! divide-border!">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (enableRowSelection ? 1 : 0)} className="px-3! py-8! text-center!">
                  <Text className="text-content-secondary!">No data available</Text>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-surface-elevated! transition-colors!">
                  {enableRowSelection && (
                    <td className="px-3! py-2!">
                      <input
                        type="checkbox"
                        checked={selectedRows.has(rowIndex)}
                        onChange={() => toggleRowSelection(rowIndex)}
                        className="w-4! h-4! rounded! border-border!"
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td key={String(column.key)} className="px-3! py-2! text-content!">
                      {column.render ? column.render(row[column.key], row) : String(row[column.key])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {enablePagination && totalPages > 1 && (
        <Row className="justify-between! items-center! mt-4! gap-4!">
          <Text className="text-sm! text-content-secondary!">
            Showing {startIndex + 1} to {Math.min(endIndex, sortedData.length)} of {sortedData.length} entries
          </Text>
          <Row className="gap-1!">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="w-9! h-9! p-0! border! border-border!"
            >
              <ChevronsLeft className="w-4! h-4!" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="w-9! h-9! p-0! border! border-border!"
            >
              <ChevronLeft className="w-4! h-4!" />
            </Button>
            <Text className="px-3! py-1! text-sm! text-content!">
              Page {currentPage} of {totalPages}
            </Text>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="w-9! h-9! p-0! border! border-border!"
            >
              <ChevronRight className="w-4! h-4!" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="w-9! h-9! p-0! border! border-border!"
            >
              <ChevronsRight className="w-4! h-4!" />
            </Button>
          </Row>
        </Row>
      )}
    </div>
  );
}

// bde_lmsp_component_data_table_001_version: 1.0.0
