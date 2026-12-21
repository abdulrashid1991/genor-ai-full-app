import { cva } from "class-variance-authority";

/**
 * Checkbox Container Variants
 */
export const checkboxContainerVariants = cva("inline-flex items-start gap-2", {
  variants: {
    disabled: {
      true: "cursor-not-allowed opacity-50",
      false: "cursor-pointer",
    },
  },
  defaultVariants: {
    disabled: false,
  },
});

/**
 * Checkbox Input Variants
 */
export const checkboxVariants = cva(
  [
    "appearance-none rounded border transition-all duration-200",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "cursor-pointer shrink-0",
  ],
  {
    variants: {
      size: {
        sm: "w-4 h-4",
        md: "w-5 h-5",
        lg: "w-6 h-6",
      },
      error: {
        true: "border-error bg-error/10",
        false: "border-border bg-background",
      },
      checked: {
        true: "bg-brand border-brand",
        false: "",
      },
    },
    compoundVariants: [
      {
        checked: true,
        error: false,
        className: "hover:bg-brand/90",
      },
      {
        checked: false,
        error: false,
        className: "hover:border-brand/50",
      },
    ],
    defaultVariants: {
      size: "md",
      error: false,
      checked: false,
    },
  }
);

/**
 * Checkbox Label Variants
 */
export const checkboxLabelVariants = cva("text-foreground select-none", {
  variants: {
    size: {
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    },
    disabled: {
      true: "text-foreground/40 cursor-not-allowed",
      false: "cursor-pointer",
    },
  },
  defaultVariants: {
    size: "md",
    disabled: false,
  },
});

/**
 * Icon size map
 */
export const checkboxIconSizeMap = {
  sm: "w-3 h-3",
  md: "w-4 h-4",
  lg: "w-5 h-5",
} as const;
