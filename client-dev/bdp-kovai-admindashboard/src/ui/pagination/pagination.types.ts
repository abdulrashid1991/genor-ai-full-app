import type { HTMLAttributes } from "react";

/**
 * Pagination Component Props
 */
export interface PaginationProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Current page (1-indexed)
   */
  currentPage: number;

  /**
   * Total number of pages
   */
  totalPages: number;

  /**
   * Page change handler
   */
  onPageChange: (page: number) => void;

  /**
   * Number of page buttons to show
   * @default 5
   */
  siblingCount?: number;

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Show first/last buttons
   * @default true
   */
  showFirstLast?: boolean;

  /**
   * Show previous/next buttons
   * @default true
   */
  showPrevNext?: boolean;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
}
