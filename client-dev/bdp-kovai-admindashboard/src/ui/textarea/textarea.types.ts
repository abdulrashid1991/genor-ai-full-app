import type { TextareaHTMLAttributes } from "react";

/**
 * Textarea Component Props
 *
 * Multi-line text input field that works with plain React and Formik.
 */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /**
   * Textarea variant
   * @default "default"
   */
  variant?: "default" | "filled" | "unstyled";

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Error state (shows error styling)
   * Can be boolean or error message string
   * @default false
   */
  error?: boolean | string;

  /**
   * Success state (shows success styling)
   * @default false
   */
  success?: boolean;

  /**
   * Full width
   * @default false
   */
  fullWidth?: boolean;

  /**
   * Auto-resize based on content
   * @default false
   */
  autoResize?: boolean;

  /**
   * Helper text (displayed below textarea)
   */
  helperText?: string;

  /**
   * Show character count (requires maxLength)
   */
  showCount?: boolean;
}
