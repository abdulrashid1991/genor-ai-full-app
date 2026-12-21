import { cva } from "class-variance-authority";

/**
 * Select Container Variants
 */
export const selectContainerVariants = cva("relative", {
  variants: {
    fullWidth: {
      true: "w-full",
      false: "block",
    },
  },
  defaultVariants: {
    fullWidth: false,
  },
});

/**
 * Select Input Variants
 */
export const selectVariants = cva(
  [
    "w-full appearance-none rounded-md transition-all duration-200",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "bg-background text-foreground",
    "pr-10", // Space for chevron icon
  ],
  {
    variants: {
      variant: {
        default: "border border-border",
        filled: "border-0 bg-muted",
        unstyled: "border-0 bg-transparent p-0",
      },
      size: {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-base",
        lg: "px-5 py-3 text-lg",
      },
      error: {
        true: "border-error bg-error/5 focus:ring-error",
        false: "",
      },
      success: {
        true: "border-success bg-success/5 focus:ring-success",
        false: "",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
      hasIconLeft: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      // Add left padding when icon is present
      { hasIconLeft: true, size: "sm", className: "pl-9" },
      { hasIconLeft: true, size: "md", className: "pl-10" },
      { hasIconLeft: true, size: "lg", className: "pl-12" },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      error: false,
      success: false,
      fullWidth: false,
      hasIconLeft: false,
    },
  },
);

/**
 * Select Icon Variants (Left Icon)
 */
export const selectIconVariants = cva(
  "absolute left-0 top-1/2 -translate-y-1/2 text-muted-foreground",
  {
    variants: {
      size: {
        sm: "w-4 h-4 left-3",
        md: "w-5 h-5 left-3",
        lg: "w-6 h-6 left-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/**
 * Chevron Icon Variants (Right side dropdown indicator)
 */
export const selectChevronVariants = cva(
  "absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none",
  {
    variants: {
      size: {
        sm: "w-4 h-4 right-2",
        md: "w-5 h-5 right-3",
        lg: "w-6 h-6 right-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/**
 * Helper Text Variants
 */
export const selectHelperVariants = cva("text-muted-foreground", {
  variants: {
    size: {
      sm: "text-xs mt-1",
      md: "text-sm mt-1.5",
      lg: "text-sm mt-2",
    },
    error: {
      true: "text-error",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    error: false,
  },
});
