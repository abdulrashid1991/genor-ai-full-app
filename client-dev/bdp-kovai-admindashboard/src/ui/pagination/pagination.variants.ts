import { cva } from "class-variance-authority";

/**
 * Pagination Container Variants
 */
export const paginationContainerVariants = cva("flex items-center justify-center gap-1");

/**
 * Pagination Button Variants
 */
export const paginationButtonVariants = cva(
  [
    "inline-flex items-center justify-center rounded-md font-medium transition-colors",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ],
  {
    variants: {
      size: {
        sm: "h-8 min-w-8 px-2 text-sm",
        md: "h-10 min-w-10 px-3 text-base",
        lg: "h-12 min-w-12 px-4 text-lg",
      },
      active: {
        true: "bg-brand text-white",
        false: "bg-background text-foreground hover:bg-muted border border-border",
      },
      isEllipsis: {
        true: "cursor-default hover:bg-transparent border-0",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      active: false,
      isEllipsis: false,
    },
  }
);
