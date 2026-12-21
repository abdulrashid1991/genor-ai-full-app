import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";

/**
 * Table Component Props
 */
export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /**
   * Table variant
   * @default "default"
   */
  variant?: "default" | "bordered" | "borderless";

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Striped rows
   * @default false
   */
  striped?: boolean;

  /**
   * Hoverable rows
   * @default false
   */
  hoverable?: boolean;

  /**
   * Full width
   * @default true
   */
  fullWidth?: boolean;
}

/**
 * TableHeader Props
 */
export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {}

/**
 * TableBody Props
 */
export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {}

/**
 * TableFooter Props
 */
export interface TableFooterProps extends HTMLAttributes<HTMLTableSectionElement> {}

/**
 * TableRow Props
 */
export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /**
   * Selected state
   * @default false
   */
  selected?: boolean;
}

/**
 * TableHead Props
 */
export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /**
   * Column alignment
   * @default "left"
   */
  align?: "left" | "center" | "right";

  /**
   * Sortable column
   * @default false
   */
  sortable?: boolean;

  /**
   * Sort direction
   */
  sortDirection?: "asc" | "desc" | null;

  /**
   * Sort handler
   */
  onSort?: () => void;
}

/**
 * TableCell Props
 */
export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /**
   * Cell alignment
   * @default "left"
   */
  align?: "left" | "center" | "right";
}

/**
 * TableCaption Props
 */
export interface TableCaptionProps extends HTMLAttributes<HTMLTableCaptionElement> {}
