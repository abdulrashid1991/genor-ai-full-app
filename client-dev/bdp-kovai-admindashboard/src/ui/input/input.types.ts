import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Input Component Props
 *
 * Text input field that works with plain React and Formik.
 */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /**
   * Input variant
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
   * Left icon (Lucide icon component)
   */
  iconLeft?: LucideIcon;

  /**
   * Right icon (Lucide icon component)
   */
  iconRight?: LucideIcon;

  /**
   * Helper text (displayed below input)
   */
  helperText?: string;

  /**
   * Show character count (requires maxLength)
   */
  showCount?: boolean;
}
