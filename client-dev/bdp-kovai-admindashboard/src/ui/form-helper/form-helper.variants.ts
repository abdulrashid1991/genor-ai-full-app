import { cva } from "class-variance-authority";

/**
 * FormHelper Variants
 */
export const formHelperVariants = cva("text-muted-foreground", {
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
