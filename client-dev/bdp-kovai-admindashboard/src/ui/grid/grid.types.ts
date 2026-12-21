import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { gridVariants } from "./grid.variants";

/**
 * Valid HTML elements for polymorphic Grid rendering
 */
export type GridElement = "div" | "section" | "article" | "main" | "aside" | "ul" | "ol";

/**
 * Grid Component Props
 *
 * CSS Grid layout primitive with responsive column support.
 * Use className with Tailwind utilities for gap spacing (e.g., className="gap-4" or className="gap-x-4 gap-y-6")
 */
export interface GridProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof gridVariants> {
  /**
   * Vertical alignment of items in grid cells
   * @default undefined
   */
  alignItems?: "start" | "center" | "end" | "stretch";

  /**
   * Horizontal alignment of items in grid cells
   * @default undefined
   */
  justifyItems?: "start" | "center" | "end" | "stretch";

  /**
   * Enable responsive columns (1 col on mobile, 2 on tablet, 3+ on desktop)
   * @default false
   */
  responsive?: boolean;

  /**
   * Full width container
   * @default false
   */
  fullWidth?: boolean;

  /**
   * HTML element to render
   * @default "div"
   */
  as?: GridElement;

  /**
   * Children elements
   */
  children?: React.ReactNode;
}

/**
 * Valid HTML elements for polymorphic GridItem rendering
 */
export type GridItemElement = "div" | "article" | "section" | "li";

/**
 * GridItem Component Props
 *
 * Advanced grid item positioning and spanning.
 */
export interface GridItemProps extends HTMLAttributes<HTMLElement> {
  /**
   * Number of columns to span
   * @default undefined
   */
  colSpan?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "full";

  /**
   * Number of rows to span
   * @default undefined
   */
  rowSpan?: 1 | 2 | 3 | 4 | 5 | 6 | "full";

  /**
   * Column start position
   * @default undefined
   */
  colStart?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | "auto";

  /**
   * Column end position
   * @default undefined
   */
  colEnd?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | "auto";

  /**
   * Row start position
   * @default undefined
   */
  rowStart?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | "auto";

  /**
   * Row end position
   * @default undefined
   */
  rowEnd?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | "auto";

  /**
   * HTML element to render
   * @default "div"
   */
  as?: GridItemElement;

  /**
   * Children elements
   */
  children?: React.ReactNode;
}
