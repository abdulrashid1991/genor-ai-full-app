import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { dividerVariants } from "./divider.variants";

/**
 * Valid HTML elements for polymorphic Divider rendering
 */
export type DividerElement = "hr" | "div";

/**
 * Divider Component Props
 *
 * Visual separator line for content sections.
 * Use className with Tailwind utilities for spacing (e.g., className="my-6")
 */
export interface DividerProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof dividerVariants> {
  /**
   * Orientation of the divider
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";

  /**
   * Color variant (semantic tokens)
   * @default "default"
   */
  variant?: "default" | "muted" | "strong" | "accent";

  /**
   * Thickness of the divider line
   * @default "default"
   */
  thickness?: "thin" | "default" | "thick";

  /**
   * Optional label text (centered)
   */
  label?: string;

  /**
   * HTML element to render
   * @default "hr" for horizontal, "div" for vertical
   */
  as?: DividerElement;

  /**
   * Children (for custom label content)
   */
  children?: React.ReactNode;
}
