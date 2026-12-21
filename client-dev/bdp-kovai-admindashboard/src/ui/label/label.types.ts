import type { LabelHTMLAttributes } from "react";

/**
 * Label Component Props
 *
 * Accessible form label with required indicator and optional description.
 */
export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Show required indicator (*)
   * @default false
   */
  required?: boolean;

  /**
   * Disabled state styling
   * @default false
   */
  disabled?: boolean;

  /**
   * Optional description text below label
   */
  description?: string;

  /**
   * For attribute (input id)
   */
  htmlFor?: string;
}
