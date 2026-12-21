import { cva } from "class-variance-authority";

/**
 * Switch Container Variants
 */
export const switchContainerVariants = cva("inline-flex items-center gap-2", {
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
 * Switch Track Variants
 */
export const switchTrackVariants = cva(
  [
    "relative inline-flex items-center rounded-full transition-all duration-200",
    "focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2",
    "shrink-0",
  ],
  {
    variants: {
      size: {
        sm: "h-5 w-9",
        md: "h-6 w-11",
        lg: "h-7 w-14",
      },
      checked: {
        true: "bg-brand",
        false: "bg-border",
      },
      error: {
        true: "bg-error",
        false: "",
      },
      disabled: {
        true: "cursor-not-allowed opacity-50",
        false: "cursor-pointer",
      },
    },
    compoundVariants: [
      {
        checked: true,
        error: false,
        disabled: false,
        className: "hover:bg-brand/90",
      },
      {
        checked: false,
        error: false,
        disabled: false,
        className: "hover:bg-border/80",
      },
    ],
    defaultVariants: {
      size: "md",
      checked: false,
      error: false,
      disabled: false,
    },
  }
);

/**
 * Switch Thumb Variants
 */
export const switchThumbVariants = cva(
  [
    "absolute bg-white rounded-full shadow-sm transition-transform duration-200",
    "pointer-events-none",
  ],
  {
    variants: {
      size: {
        sm: "h-4 w-4",
        md: "h-5 w-5",
        lg: "h-6 w-6",
      },
      checked: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      // Translate positions when checked
      { size: "sm", checked: true, className: "translate-x-4" },
      { size: "sm", checked: false, className: "translate-x-0.5" },
      { size: "md", checked: true, className: "translate-x-5" },
      { size: "md", checked: false, className: "translate-x-0.5" },
      { size: "lg", checked: true, className: "translate-x-7" },
      { size: "lg", checked: false, className: "translate-x-0.5" },
    ],
    defaultVariants: {
      size: "md",
      checked: false,
    },
  }
);

/**
 * Switch Label Variants
 */
export const switchLabelVariants = cva("text-foreground select-none", {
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
