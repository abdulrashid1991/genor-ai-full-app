import type { SelectHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Select Component Props
 *
 * Native select dropdown that works with plain React and Formik.
 */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /**
   * Select variant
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
   * Helper text (displayed below select)
   */
  helperText?: string;

  /**
   * Placeholder option text
   * @default "Select an option..."
   */
  placeholder?: string;
}
