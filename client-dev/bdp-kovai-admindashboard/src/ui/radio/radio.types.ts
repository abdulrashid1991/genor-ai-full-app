import type { InputHTMLAttributes } from "react";

/**
 * Radio Component Props
 *
 * Single radio button input.
 */
export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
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
   * Label text (optional, renders label next to radio)
   */
  label?: string;

  /**
   * Helper text (displayed below radio)
   */
  helperText?: string;

  /**
   * Radio value (required for radio groups)
   */
  value: string | number;
}

/**
 * RadioGroup Component Props
 *
 * Groups multiple radio buttons together.
 */
export interface RadioGroupProps {
  /**
   * Selected value
   */
  value?: string | number;

  /**
   * Change handler
   */
  onChange?: (value: string | number) => void;

  /**
   * Radio group name (required)
   */
  name: string;

  /**
   * Size variant (applied to all radios)
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Error state (applied to all radios)
   * @default false
   */
  error?: boolean;

  /**
   * Disabled state (applied to all radios)
   * @default false
   */
  disabled?: boolean;

  /**
   * Label for the group
   */
  label?: string;

  /**
   * Helper text for the group
   */
  helperText?: string;

  /**
   * Error message for the group
   */
  errorMessage?: string;

  /**
   * Layout direction
   * @default "vertical"
   */
  direction?: "horizontal" | "vertical";

  /**
   * Children (Radio components)
   */
  children: React.ReactNode;

  /**
   * Additional className
   */
  className?: string;
}
