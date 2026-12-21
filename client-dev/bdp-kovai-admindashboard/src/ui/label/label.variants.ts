import { cva } from "class-variance-authority";

/**
 * Label Variants
 */
export const labelVariants = cva(
  "font-medium text-foreground transition-colors mb-1.5 inline-block",
  {
    variants: {
      size: {
        sm: "text-xs mb-1",
        md: "text-sm mb-1.5",
        lg: "text-base mb-2",
      },
      disabled: {
        true: "text-foreground/40 cursor-not-allowed",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      disabled: false,
    },
  },
);

/**
 * Description text variants
 */
export const descriptionVariants = cva("text-muted-foreground mt-1", {
  variants: {
    size: {
      sm: "text-xs",
      md: "text-xs",
      lg: "text-sm",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
