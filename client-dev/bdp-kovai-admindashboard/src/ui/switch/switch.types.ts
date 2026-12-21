import type { InputHTMLAttributes } from "react";

/**
 * Switch Component Props
 *
 * Toggle switch for boolean values.
 */
export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Error state (shows error styling)
   * @default false
   */
  error?: boolean;

  /**
   * Label text (optional, renders label next to switch)
   */
  label?: string;

  /**
   * Label position
   * @default "right"
   */
  labelPosition?: "left" | "right";

  /**
   * Helper text (displayed below switch)
   */
  helperText?: string;

  /**
   * Error message (displayed below switch)
   */
  errorMessage?: string;
}
