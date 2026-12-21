import type { HTMLAttributes } from "react";

/**
 * FormHelper Component Props
 *
 * Displays helper text for form fields.
 */
export interface FormHelperProps extends HTMLAttributes<HTMLParagraphElement> {
  /**
   * Size variant (matches form field size)
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}
