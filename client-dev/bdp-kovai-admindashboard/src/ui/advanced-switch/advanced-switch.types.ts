import type { ReactSwitchProps } from "react-switch";

/**
 * Advanced Switch Component Props
 *
 * Toggle switch using react-switch with more customization options.
 */
export interface AdvancedSwitchProps extends Omit<ReactSwitchProps, "onChange"> {
  /**
   * Checked state
   */
  checked: boolean;

  /**
   * Change handler
   */
  onChange: (checked: boolean) => void;

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Error state
   * @default false
   */
  error?: boolean;

  /**
   * Label text
   */
  label?: string;

  /**
   * Label position
   * @default "right"
   */
  labelPosition?: "left" | "right";

  /**
   * Helper text
   */
  helperText?: string;

  /**
   * Error message
   */
  errorMessage?: string;

  /**
   * Show on/off icons
   * @default false
   */
  showIcons?: boolean;
}
