import { cva } from "class-variance-authority";

/**
 * FormField Container Variants
 */
export const formFieldVariants = cva("flex flex-col", {
  variants: {
    size: {
      sm: "gap-1",
      md: "gap-1.5",
      lg: "gap-2",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
