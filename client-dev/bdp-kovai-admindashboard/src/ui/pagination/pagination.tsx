import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import type { PaginationProps } from "./pagination.types";
import { paginationContainerVariants, paginationButtonVariants } from "./pagination.variants";

/**
 * Generate page numbers array with ellipsis
 */
const generatePagination = (
  currentPage: number,
  totalPages: number,
  siblingCount: number
): (number | "ellipsis")[] => {
  const totalPageNumbers = siblingCount + 5;

  if (totalPages <= totalPageNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const shouldShowLeftEllipsis = leftSiblingIndex > 2;
  const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 1;

  if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const leftItemCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis", totalPages];
  }

  if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
    const rightItemCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightItemCount },
      (_, i) => totalPages - rightItemCount + i + 1
    );
    return [1, "ellipsis", ...rightRange];
  }

  if (shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const middleRange = Array.from(
      { length: rightSiblingIndex - leftSiblingIndex + 1 },
      (_, i) => leftSiblingIndex + i
    );
    return [1, "ellipsis", ...middleRange, "ellipsis", totalPages];
  }

  return [];
};

/**
 * Pagination Component
 *
 * Page navigation with first/last, prev/next, and numbered buttons.
 *
 * @example
 * ```tsx
 * <Pagination
 *   currentPage={currentPage}
 *   totalPages={10}
 *   onPageChange={setCurrentPage}
 * />
 * ```
 */
export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(
  (
    {
      currentPage,
      totalPages,
      onPageChange,
      siblingCount = 1,
      size = "md",
      showFirstLast = true,
      showPrevNext = true,
      disabled = false,
      className,
      ...props
    },
    ref
  ) => {
    const pages = generatePagination(currentPage, totalPages, siblingCount);

    const goToPage = (page: number) => {
      if (disabled || page < 1 || page > totalPages || page === currentPage) return;
      onPageChange(page);
    };

    return (
      <div ref={ref} className={twMerge(paginationContainerVariants(), className)} {...props}>
        {/* First Page */}
        {showFirstLast && (
          <button
            onClick={() => goToPage(1)}
            disabled={disabled || currentPage === 1}
            className={paginationButtonVariants({ size })}
            aria-label="Go to first page"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
        )}

        {/* Previous Page */}
        {showPrevNext && (
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={disabled || currentPage === 1}
            className={paginationButtonVariants({ size })}
            aria-label="Go to previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Page Numbers */}
        {pages.map((page, index) => {
          if (page === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                className={paginationButtonVariants({ size, isEllipsis: true })}
              >
                ...
              </span>
            );
          }

          return (
            <button
              key={page}
              onClick={() => goToPage(page)}
              disabled={disabled}
              className={paginationButtonVariants({ size, active: page === currentPage })}
              aria-label={`Go to page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
            >
              {page}
            </button>
          );
        })}

        {/* Next Page */}
        {showPrevNext && (
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={disabled || currentPage === totalPages}
            className={paginationButtonVariants({ size })}
            aria-label="Go to next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Last Page */}
        {showFirstLast && (
          <button
            onClick={() => goToPage(totalPages)}
            disabled={disabled || currentPage === totalPages}
            className={paginationButtonVariants({ size })}
            aria-label="Go to last page"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }
);

Pagination.displayName = "Pagination";
