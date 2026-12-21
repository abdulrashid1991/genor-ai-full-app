import { cva } from "class-variance-authority";

/**
 * DatePicker Input Variants
 */
export const datePickerInputVariants = cva(
  [
    "rounded-md border transition-all duration-200",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "bg-background text-foreground",
  ],
  {
    variants: {
      size: {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-base",
        lg: "px-5 py-3 text-lg",
      },
      error: {
        true: "border-error bg-error/5 focus:ring-error",
        false: "border-border",
      },
      success: {
        true: "border-success bg-success/5 focus:ring-success",
        false: "",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      error: false,
      success: false,
      fullWidth: false,
    },
  }
);

/**
 * DatePicker Container Variants
 */
export const datePickerContainerVariants = cva("", {
  variants: {
    fullWidth: {
      true: "w-full",
      false: "inline-block",
    },
  },
  defaultVariants: {
    fullWidth: false,
  },
});
