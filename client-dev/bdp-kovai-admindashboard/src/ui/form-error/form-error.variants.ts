import { cva } from "class-variance-authority";

/**
 * FormError Variants
 */
export const formErrorVariants = cva("text-error flex items-start gap-1.5", {
  variants: {
    size: {
      sm: "text-xs mt-1",
      md: "text-sm mt-1.5",
      lg: "text-sm mt-2",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

/**
 * Icon size map
 */
export const errorIconSizeMap = {
  sm: "w-3 h-3 mt-0.5",
  md: "w-3.5 h-3.5 mt-0.5",
  lg: "w-4 h-4 mt-0.5",
} as const;
