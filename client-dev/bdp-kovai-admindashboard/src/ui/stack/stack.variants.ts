import { cva } from "class-variance-authority";

/**
 * Stack Component Variants
 *
 * CVA configuration for vertical flex layouts.
 * Optimized for responsive design with Tailwind utilities.
 */
export const stackVariants = cva("flex flex-col", {
  variants: {
    /**
     * Cross-axis alignment (items-*)
     */
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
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
     * Responsive behavior - vertical on mobile, horizontal on desktop
     * Less common than Row responsive, but useful for navigation/cards
     */
    responsive: {
      true: "flex-col md:flex-row",
      false: "flex-col",
    },

    /**
     * Full width
     */
    fullWidth: {
      true: "w-full",
      false: "",
    },

    /**
     * Full height
     */
    fullHeight: {
      true: "h-full",
      false: "",
    },
  },
  defaultVariants: {
    responsive: false,
    fullWidth: false,
    fullHeight: false,
  },
});
