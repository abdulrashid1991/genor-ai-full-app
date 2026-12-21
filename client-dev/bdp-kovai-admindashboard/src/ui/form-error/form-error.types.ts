import type { HTMLAttributes } from "react";

/**
 * FormError Component Props
 *
 * Displays error messages for form fields.
 */
export interface FormErrorProps extends HTMLAttributes<HTMLParagraphElement> {
  /**
   * Size variant (matches form field size)
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Show error icon
   * @default true
   */
  showIcon?: boolean;
}
