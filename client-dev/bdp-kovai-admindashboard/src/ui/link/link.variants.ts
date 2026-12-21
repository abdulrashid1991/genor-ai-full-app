import { cva } from "class-variance-authority";

/**
 * Link Component Variants
 *
 * CVA configuration for navigation links with semantic colors and states.
 */
export const linkVariants = cva(
  "inline-flex items-center gap-1 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
  {
    variants: {
      /**
       * Color variants (semantic tokens)
       */
      variant: {
        default: "text-content hover:text-accent",
        accent: "text-accent hover:text-accent-dark",
        muted: "text-content-secondary hover:text-content",
        inverse: "text-content-inverse hover:text-content-inverse/80",
        unstyled: "",
      },

      /**
       * Underline behavior
       */
      underline: {
        none: "no-underline",
        hover: "no-underline hover:underline",
        always: "underline",
      },

      /**
       * Font weight
       */
      weight: {
        normal: "font-normal",
        medium: "font-medium",
        semibold: "font-semibold",
        bold: "font-bold",
      },

      /**
       * Active state (current page)
       */
      active: {
        true: "text-accent font-medium",
        false: "",
      },

      /**
       * Disabled state
       */
      disabled: {
        true: "opacity-50 cursor-not-allowed pointer-events-none",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      underline: "hover",
      active: false,
      disabled: false,
    },
  },
);
