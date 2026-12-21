import { forwardRef, createContext, useContext } from "react";
import { twMerge } from "tailwind-merge";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import type {
  TableProps,
  TableHeaderProps,
  TableBodyProps,
  TableFooterProps,
  TableRowProps,
  TableHeadProps,
  TableCellProps,
  TableCaptionProps,
} from "./table.types";
import {
  tableContainerVariants,
  tableVariants,
  tableHeaderVariants,
  tableRowVariants,
  tableHeadVariants,
  tableCellVariants,
  tableCaptionVariants,
} from "./table.variants";

/**
 * Table Context for passing size and striped props
 */
interface TableContextValue {
  size: "sm" | "md" | "lg";
  striped: boolean;
  hoverable: boolean;
}

const TableContext = createContext<TableContextValue>({
  size: "md",
  striped: false,
  hoverable: false,
});

/**
 * Table Component
 *
 * Simple, accessible table for displaying data.
 *
 * @example
 * ```tsx
 * <Table striped hoverable>
 *   <TableHeader>
 *     <TableRow>
 *       <TableHead>Name</TableHead>
 *       <TableHead>Email</TableHead>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell>John Doe</TableCell>
 *       <TableCell>john@example.com</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 * ```
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(
  (
    {
      variant = "default",
      size = "md",
      striped = false,
      hoverable = false,
      fullWidth = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <TableContext.Provider value={{ size, striped, hoverable }}>
        <div className={tableContainerVariants()}>
          <table
            ref={ref}
            className={twMerge(tableVariants({ variant, size, fullWidth }), className)}
            {...props}
          >
            {children}
          </table>
        </div>
      </TableContext.Provider>
    );
  }
);

Table.displayName = "Table";

/**
 * TableHeader Component
 */
export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <thead ref={ref} className={twMerge(tableHeaderVariants(), className)} {...props}>
        {children}
      </thead>
    );
  }
);

TableHeader.displayName = "TableHeader";

/**
 * TableBody Component
 */
export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <tbody ref={ref} className={className} {...props}>
        {children}
      </tbody>
    );
  }
);

TableBody.displayName = "TableBody";

/**
 * TableFooter Component
 */
export const TableFooter = forwardRef<HTMLTableSectionElement, TableFooterProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <tfoot ref={ref} className={twMerge("bg-muted font-medium", className)} {...props}>
        {children}
      </tfoot>
    );
  }
);

TableFooter.displayName = "TableFooter";

/**
 * TableRow Component
 */
export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ selected = false, className, children, ...props }, ref) => {
    const { striped, hoverable } = useContext(TableContext);

    return (
      <tr
        ref={ref}
        className={twMerge(tableRowVariants({ hoverable, selected, striped }), className)}
        {...props}
      >
        {children}
      </tr>
    );
  }
);

TableRow.displayName = "TableRow";

/**
 * TableHead Component
 */
export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  (
    {
      align = "left",
      sortable = false,
      sortDirection = null,
      onSort,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { size } = useContext(TableContext);

    return (
      <th
        ref={ref}
        className={twMerge(tableHeadVariants({ size, align, sortable }), className)}
        onClick={sortable ? onSort : undefined}
        {...props}
      >
        <div className="flex items-center gap-2">
          {children}
          {sortable && (
            <span className="inline-flex">
              {sortDirection === "asc" && <ChevronUp className="w-4 h-4" />}
              {sortDirection === "desc" && <ChevronDown className="w-4 h-4" />}
              {sortDirection === null && <ChevronsUpDown className="w-4 h-4 text-muted-foreground" />}
            </span>
          )}
        </div>
      </th>
    );
  }
);

TableHead.displayName = "TableHead";

/**
 * TableCell Component
 */
export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ align = "left", className, children, ...props }, ref) => {
    const { size } = useContext(TableContext);

    return (
      <td ref={ref} className={twMerge(tableCellVariants({ size, align }), className)} {...props}>
        {children}
      </td>
    );
  }
);

TableCell.displayName = "TableCell";

/**
 * TableCaption Component
 */
export const TableCaption = forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <caption ref={ref} className={twMerge(tableCaptionVariants(), className)} {...props}>
        {children}
      </caption>
    );
  }
);

TableCaption.displayName = "TableCaption";
