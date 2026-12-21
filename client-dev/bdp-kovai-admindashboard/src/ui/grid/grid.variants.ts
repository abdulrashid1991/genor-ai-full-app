import { cva } from "class-variance-authority";

/**
 * Grid Component Variants
 *
 * CVA configuration for CSS Grid layouts.
 * Optimized for responsive design with Tailwind utilities.
 */
export const gridVariants = cva("grid", {
  variants: {
    /**
     * Number of columns
     */
    cols: {
      1: "grid-cols-1",
      2: "grid-cols-2",
      3: "grid-cols-3",
      4: "grid-cols-4",
      5: "grid-cols-5",
      6: "grid-cols-6",
      7: "grid-cols-7",
      8: "grid-cols-8",
      9: "grid-cols-9",
      10: "grid-cols-10",
      11: "grid-cols-11",
      12: "grid-cols-12",
      "auto-fit": "grid-cols-[repeat(auto-fit,minmax(0,1fr))]",
      "auto-fill": "grid-cols-[repeat(auto-fill,minmax(0,1fr))]",
    },

    /**
     * Number of rows
     */
    rows: {
      1: "grid-rows-1",
      2: "grid-rows-2",
      3: "grid-rows-3",
      4: "grid-rows-4",
      5: "grid-rows-5",
      6: "grid-rows-6",
      auto: "grid-rows-auto",
    },

    /**
     * Vertical alignment of items in grid cells
     */
    alignItems: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
    },

    /**
     * Horizontal alignment of items in grid cells
     */
    justifyItems: {
      start: "justify-items-start",
      center: "justify-items-center",
      end: "justify-items-end",
      stretch: "justify-items-stretch",
    },

    /**
     * Responsive behavior - 1 col on mobile, 2 on tablet, 3+ on desktop
     */
    responsive: {
      true: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
      false: "",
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
    responsive: false,
    fullWidth: false,
  },
});

/**
 * GridItem Component Variants
 *
 * CVA configuration for grid item positioning and spanning.
 */
export const gridItemVariants = cva("", {
  variants: {
    /**
     * Column span
     */
    colSpan: {
      1: "col-span-1",
      2: "col-span-2",
      3: "col-span-3",
      4: "col-span-4",
      5: "col-span-5",
      6: "col-span-6",
      7: "col-span-7",
      8: "col-span-8",
      9: "col-span-9",
      10: "col-span-10",
      11: "col-span-11",
      12: "col-span-12",
      full: "col-span-full",
    },

    /**
     * Row span
     */
    rowSpan: {
      1: "row-span-1",
      2: "row-span-2",
      3: "row-span-3",
      4: "row-span-4",
      5: "row-span-5",
      6: "row-span-6",
      full: "row-span-full",
    },

    /**
     * Column start position
     */
    colStart: {
      1: "col-start-1",
      2: "col-start-2",
      3: "col-start-3",
      4: "col-start-4",
      5: "col-start-5",
      6: "col-start-6",
      7: "col-start-7",
      8: "col-start-8",
      9: "col-start-9",
      10: "col-start-10",
      11: "col-start-11",
      12: "col-start-12",
      13: "col-start-13",
      auto: "col-start-auto",
    },

    /**
     * Column end position
     */
    colEnd: {
      1: "col-end-1",
      2: "col-end-2",
      3: "col-end-3",
      4: "col-end-4",
      5: "col-end-5",
      6: "col-end-6",
      7: "col-end-7",
      8: "col-end-8",
      9: "col-end-9",
      10: "col-end-10",
      11: "col-end-11",
      12: "col-end-12",
      13: "col-end-13",
      auto: "col-end-auto",
    },

    /**
     * Row start position
     */
    rowStart: {
      1: "row-start-1",
      2: "row-start-2",
      3: "row-start-3",
      4: "row-start-4",
      5: "row-start-5",
      6: "row-start-6",
      7: "row-start-7",
      auto: "row-start-auto",
    },

    /**
     * Row end position
     */
    rowEnd: {
      1: "row-end-1",
      2: "row-end-2",
      3: "row-end-3",
      4: "row-end-4",
      5: "row-end-5",
      6: "row-end-6",
      7: "row-end-7",
      auto: "row-end-auto",
    },
  },
  defaultVariants: {},
});
