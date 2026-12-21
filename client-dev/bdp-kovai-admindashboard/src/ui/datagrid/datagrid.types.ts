import type { ColumnDef } from "@tanstack/react-table";

/**
 * DataGrid Component Props
 */
export interface DataGridProps<TData> {
  /**
   * Table data
   */
  data: TData[];

  /**
   * Column definitions
   */
  columns: ColumnDef<TData, any>[];

  /**
   * Enable sorting
   * @default true
   */
  enableSorting?: boolean;

  /**
   * Enable filtering
   * @default false
   */
  enableFiltering?: boolean;

  /**
   * Enable pagination
   * @default true
   */
  enablePagination?: boolean;

  /**
   * Enable row selection
   * @default false
   */
  enableRowSelection?: boolean;

  /**
   * Enable column visibility toggle
   * @default false
   */
  enableColumnVisibility?: boolean;

  /**
   * Page size options
   * @default [10, 25, 50, 100]
   */
  pageSizeOptions?: number[];

  /**
   * Initial page size
   * @default 10
   */
  initialPageSize?: number;

  /**
   * Row click handler
   */
  onRowClick?: (row: TData) => void;

  /**
   * Selected rows change handler (when enableRowSelection is true)
   */
  onRowSelectionChange?: (selectedRows: TData[]) => void;

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Striped rows
   * @default true
   */
  striped?: boolean;

  /**
   * Hoverable rows
   * @default true
   */
  hoverable?: boolean;

  /**
   * Loading state
   * @default false
   */
  loading?: boolean;

  /**
   * Empty state message
   * @default "No data available"
   */
  emptyMessage?: string;

  /**
   * Additional className
   */
  className?: string;
}
