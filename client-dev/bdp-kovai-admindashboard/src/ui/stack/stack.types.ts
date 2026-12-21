import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { stackVariants } from "./stack.variants";

/**
 * Valid HTML elements for polymorphic Stack rendering
 */
export type StackElement =
  | "div"
  | "section"
  | "header"
  | "footer"
  | "nav"
  | "article"
  | "aside"
  | "main"
  | "ul"
  | "ol";

/**
 * Stack Component Props
 *
 * Vertical flexbox layout primitive with responsive support.
 * Use className with Tailwind utilities for gap spacing (e.g., className="gap-6")
 */
export interface StackProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof stackVariants> {
  /**
   * Cross-axis alignment (horizontal alignment in column)
   * @default undefined
   */
  align?: "start" | "center" | "end" | "stretch";

  /**
   * Main-axis alignment (vertical alignment in column)
   * @default undefined
   */
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";

  /**
   * Enable responsive behavior (horizontal on md+, vertical on mobile)
   * Applies: flex-col md:flex-row
   * Useful for navigation or card layouts that switch orientation
   * @default false
   */
  responsive?: boolean;

  /**
   * Full width container
   * @default false
   */
  fullWidth?: boolean;

  /**
   * Full height container
   * @default false
   */
  fullHeight?: boolean;

  /**
   * HTML element to render
   * @default "div"
   */
  as?: StackElement;

  /**
   * Children elements
   */
  children?: React.ReactNode;
}
