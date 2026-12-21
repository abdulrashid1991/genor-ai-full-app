import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { rowVariants } from "./row.variants";

/**
 * Valid HTML elements for polymorphic Row rendering
 */
export type RowElement =
  | "div"
  | "section"
  | "header"
  | "footer"
  | "nav"
  | "article"
  | "aside"
  | "main";

/**
 * Row Component Props
 *
 * Horizontal flexbox layout primitive with responsive support.
 * Use className with Tailwind utilities for gap spacing (e.g., className="gap-4")
 */
export interface RowProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof rowVariants> {
  /**
   * Cross-axis alignment (vertical alignment in row)
   * @default undefined
   */
  align?: "start" | "center" | "end" | "stretch" | "baseline";

  /**
   * Main-axis alignment (horizontal alignment in row)
   * @default undefined
   */
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";

  /**
   * Allow items to wrap to next line
   * @default false
   */
  wrap?: boolean;

  /**
   * Enable responsive behavior (stacks vertically on mobile, horizontal on md+)
   * Applies: flex-col md:flex-row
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
  as?: RowElement;

  /**
   * Children elements
   */
  children?: React.ReactNode;
}
