import { cva } from "class-variance-authority";

/**
 * Radio Container Variants
 */
export const radioContainerVariants = cva("inline-flex items-start gap-2", {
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
 * Radio Input Variants
 */
export const radioVariants = cva(
  [
    "appearance-none rounded-full border-2 transition-all duration-200",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "cursor-pointer shrink-0 relative",
  ],
  {
    variants: {
      size: {
        sm: "w-4 h-4",
        md: "w-5 h-5",
        lg: "w-6 h-6",
      },
      error: {
        true: "border-error",
        false: "border-border",
      },
      checked: {
        true: "border-brand",
        false: "",
      },
    },
    compoundVariants: [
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
 * Radio Label Variants
 */
export const radioLabelVariants = cva("text-foreground select-none", {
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
 * Radio inner dot size map
 */
export const radioDotSizeMap = {
  sm: "w-2 h-2",
  md: "w-2.5 h-2.5",
  lg: "w-3 h-3",
} as const;

/**
 * RadioGroup Container Variants
 */
export const radioGroupVariants = cva("flex", {
  variants: {
    direction: {
      horizontal: "flex-row flex-wrap gap-4",
      vertical: "flex-col gap-2",
    },
  },
  defaultVariants: {
    direction: "vertical",
  },
});
