import type { HTMLAttributes, ReactElement } from "react";

/**
 * FormField Component Props
 *
 * Wrapper that combines Label + Input/Textarea + Error + Helper text.
 */
export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Label text
   */
  label?: string;

  /**
   * Input element (Input, Textarea, etc.)
   */
  children: ReactElement;

  /**
   * Error message (string) or state (boolean)
   */
  error?: string | boolean;

  /**
   * Helper text (shown when no error)
   */
  helperText?: string;

  /**
   * Show required indicator on label
   * @default false
   */
  required?: boolean;

  /**
   * Size variant (applied to label, error, helper)
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Label htmlFor attribute
   */
  htmlFor?: string;

  /**
   * Optional label description
   */
  labelDescription?: string;

  /**
   * Hide label (keeps it for accessibility)
   * @default false
   */
  hideLabel?: boolean;
}
