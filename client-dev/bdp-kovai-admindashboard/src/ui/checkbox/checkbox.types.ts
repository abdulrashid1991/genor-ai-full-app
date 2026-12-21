import type { InputHTMLAttributes } from "react";

/**
 * Checkbox Component Props
 *
 * Checkbox input that works with plain React and Formik.
 */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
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
   * Indeterminate state (mixed/partial selection)
   * @default false
   */
  indeterminate?: boolean;

  /**
   * Label text (optional, renders label next to checkbox)
   */
  label?: string;

  /**
   * Helper text (displayed below checkbox)
   */
  helperText?: string;

  /**
   * Error message (displayed below checkbox)
   */
  errorMessage?: string;
}
