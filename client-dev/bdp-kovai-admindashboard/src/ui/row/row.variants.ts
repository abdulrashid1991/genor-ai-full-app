import { cva } from "class-variance-authority";

/**
 * Row Component Variants
 *
 * CVA configuration for horizontal flex layouts.
 * Optimized for responsive design with Tailwind utilities.
 */
export const rowVariants = cva("flex", {
  variants: {
    /**
     * Cross-axis alignment (items-*)
     */
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },

    /**
     * Main-axis alignment (justify-*)
     */
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
      evenly: "justify-evenly",
    },

    /**
     * Flex wrap behavior
     */
    wrap: {
      true: "flex-wrap",
      false: "flex-nowrap",
    },

    /**
     * Responsive behavior - stacks on mobile, horizontal on desktop
     */
    responsive: {
      true: "flex-col md:flex-row",
      false: "flex-row",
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
    wrap: false,
    responsive: false,
    fullWidth: false,
  },
});
