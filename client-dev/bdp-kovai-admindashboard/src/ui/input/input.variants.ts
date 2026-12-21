import { cva } from "class-variance-authority";

/**
 * Input Component Variants
 *
 * CVA configuration for text inputs.
 */
export const inputVariants = cva(
  "w-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-0 disabled:opacity-50 disabled:cursor-not-allowed",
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
        sm: "text-sm px-3 py-1.5 h-8",
        md: "text-base px-4 py-2 h-10",
        lg: "text-lg px-5 py-3 h-12",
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
       * Has left icon
       */
      hasIconLeft: {
        true: "",
        false: "",
      },

      /**
       * Has right icon
       */
      hasIconRight: {
        true: "",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      rounded: "md",
      error: false,
      success: false,
      fullWidth: false,
      hasIconLeft: false,
      hasIconRight: false,
    },
    compoundVariants: [
      // Padding adjustments for icons
      {
        hasIconLeft: true,
        size: "sm",
        className: "pl-9",
      },
      {
        hasIconLeft: true,
        size: "md",
        className: "pl-10",
      },
      {
        hasIconLeft: true,
        size: "lg",
        className: "pl-12",
      },
      {
        hasIconRight: true,
        size: "sm",
        className: "pr-9",
      },
      {
        hasIconRight: true,
        size: "md",
        className: "pr-10",
      },
      {
        hasIconRight: true,
        size: "lg",
        className: "pr-12",
      },
    ],
  },
);

/**
 * Input Container Variants
 */
export const inputContainerVariants = cva("relative", {
  variants: {
    fullWidth: {
      true: "w-full",
      false: "w-auto inline-block",
    },
  },
  defaultVariants: {
    fullWidth: false,
  },
});

/**
 * Input Icon Variants
 */
export const inputIconVariants = cva("absolute top-1/2 -translate-y-1/2 pointer-events-none", {
  variants: {
    position: {
      left: "left-3",
      right: "right-3",
    },
    size: {
      sm: "w-4 h-4",
      md: "w-5 h-5",
      lg: "w-6 h-6",
    },
    error: {
      true: "text-error",
      false: "text-content-secondary",
    },
    success: {
      true: "text-success",
      false: "",
    },
  },
  defaultVariants: {
    position: "left",
    size: "md",
    error: false,
    success: false,
  },
});

/**
 * Helper Text Variants
 */
export const helperTextVariants = cva("text-sm mt-1", {
  variants: {
    error: {
      true: "text-error",
      false: "text-content-secondary",
    },
    success: {
      true: "text-success",
      false: "",
    },
  },
  defaultVariants: {
    error: false,
    success: false,
  },
});
