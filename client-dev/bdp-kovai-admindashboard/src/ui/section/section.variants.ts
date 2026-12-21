import { cva } from "class-variance-authority";

/**
 * Section Component Variants
 *
 * CVA configuration for full-width sections with backgrounds and spacing.
 * Typically wraps Container components for content constraint.
 */
export const sectionVariants = cva("", {
  variants: {
    /**
     * Background color (semantic tokens)
     */
    background: {
      base: "bg-surface",
      surface: "bg-surface",
      secondary: "bg-surface-secondary",
      tertiary: "bg-surface-tertiary",
      soft: "bg-surface-soft",
      dark: "bg-surface-dark",
      darker: "bg-surface-darker",
      brand: "bg-brand text-content-inverse",
      accent: "bg-accent text-content-inverse",
      card: "bg-card",
      transparent: "bg-transparent",
    },

    /**
     * Vertical padding (both top and bottom)
     */
    py: {
      none: "py-0",
      xs: "py-4",
      sm: "py-8",
      md: "py-12",
      lg: "py-16",
      xl: "py-24",
      "2xl": "py-32",
      "3xl": "py-40",
    },

    /**
     * Top padding only
     */
    pt: {
      none: "pt-0",
      xs: "pt-4",
      sm: "pt-8",
      md: "pt-12",
      lg: "pt-16",
      xl: "pt-24",
      "2xl": "pt-32",
      "3xl": "pt-40",
    },

    /**
     * Bottom padding only
     */
    pb: {
      none: "pb-0",
      xs: "pb-4",
      sm: "pb-8",
      md: "pb-12",
      lg: "pb-16",
      xl: "pb-24",
      "2xl": "pb-32",
      "3xl": "pb-40",
    },

    /**
     * Full width
     */
    fullWidth: {
      true: "w-full",
      false: "",
    },
  },
  defaultVariants: {
    background: "base",
    py: "lg",
    fullWidth: true,
  },
});
