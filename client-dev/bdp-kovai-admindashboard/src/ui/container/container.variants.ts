import { cva } from "class-variance-authority";

/**
 * Container Component Variants
 *
 * CVA configuration for max-width content containers.
 * Provides responsive padding and centering for content.
 */
export const containerVariants = cva("w-full px-4 md:px-6", {
  variants: {
    /**
     * Maximum width of container
     */
    size: {
      sm: "max-w-screen-sm", // ~640px
      md: "max-w-screen-md", // ~768px
      lg: "max-w-screen-lg", // ~1024px
      xl: "max-w-screen-xl", // ~1280px
      "2xl": "max-w-screen-2xl", // ~1536px
      full: "max-w-full", // No max-width constraint
    },

    /**
     * Center horizontally
     */
    center: {
      true: "mx-auto",
      false: "",
    },
  },
  defaultVariants: {
    size: "lg",
    center: true,
  },
});
