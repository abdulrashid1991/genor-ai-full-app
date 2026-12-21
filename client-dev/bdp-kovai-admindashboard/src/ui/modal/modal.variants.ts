import { cva } from "class-variance-authority";

/**
 * Modal Content Variants
 */
export const modalContentVariants = cva(
  [
    "bg-background rounded-lg shadow-2xl",
    "relative flex flex-col",
    "max-h-[90vh] overflow-hidden",
  ],
  {
    variants: {
      size: {
        sm: "w-full max-w-sm",
        md: "w-full max-w-md",
        lg: "w-full max-w-lg",
        xl: "w-full max-w-2xl",
        full: "w-full h-full max-w-full max-h-full rounded-none",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

/**
 * Modal Header Variants
 */
export const modalHeaderVariants = cva(
  "flex items-center justify-between px-6 py-4 border-b border-border"
);

/**
 * Modal Body Variants
 */
export const modalBodyVariants = cva("flex-1 overflow-y-auto px-6 py-4");

/**
 * Modal Footer Variants
 */
export const modalFooterVariants = cva(
  "flex items-center justify-end gap-3 px-6 py-4 border-t border-border"
);
