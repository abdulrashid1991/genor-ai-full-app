import { cva } from "class-variance-authority";

/**
 * Textarea Component Variants
 *
 * CVA configuration for textarea inputs.
 */
export const textareaVariants = cva(
  "w-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-0 disabled:opacity-50 disabled:cursor-not-allowed resize-y",
  {
    variants: {
      /**
       * Visual variant
       */
      variant: {
        default: "border border-border bg-surface",
        filled: "border-0 bg-surface-secondary",
        unstyled: "border-0 bg-transparent p-0",
      },

      /**
       * Size variants
       */
      size: {
        sm: "text-sm px-3 py-2 min-h-20",
        md: "text-base px-4 py-2.5 min-h-24",
        lg: "text-lg px-5 py-3 min-h-32",
      },

      /**
       * Rounded corners
       */
      rounded: {
        none: "rounded-none",
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
      },

      /**
       * Error state
       */
      error: {
        true: "border-error focus:ring-error",
        false: "",
      },

      /**
       * Success state
       */
      success: {
        true: "border-success focus:ring-success",
        false: "",
      },

      /**
       * Full width
       */
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },

      /**
       * Auto-resize
       */
      autoResize: {
        true: "resize-none overflow-hidden",
        false: "resize-y",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      rounded: "md",
      error: false,
      success: false,
      fullWidth: true,
      autoResize: false,
    },
  },
);
