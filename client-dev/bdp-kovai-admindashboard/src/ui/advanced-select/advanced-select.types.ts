import type { Props as ReactSelectProps } from "react-select";

/**
 * Option type for Advanced Select
 */
export interface SelectOption {
  label: string;
  value: string | number;
  isDisabled?: boolean;
}

/**
 * Advanced Select Component Props
 *
 * Advanced select using react-select with search, multi-select, etc.
 */
export interface AdvancedSelectProps extends Omit<
  ReactSelectProps<SelectOption>,
  "styles" | "theme" | "onChange" | "value"
> {
  /**
   * Selected option(s)
   */
  value?: SelectOption | SelectOption[] | null;

  /**
   * Change handler
   */
  onChange?: (option: SelectOption | SelectOption[] | null) => void;

  /**
   * Available options
   */
  options: SelectOption[];

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Error state
   * @default false
   */
  error?: boolean | string;

  /**
   * Success state
   * @default false
   */
  success?: boolean;

  /**
   * Full width
   * @default false
   */
  fullWidth?: boolean;

  /**
   * Helper text
   */
  helperText?: string;

  /**
   * Enable multi-select
   * @default false
   */
  isMulti?: boolean;

  /**
   * Enable search
   * @default true
   */
  isSearchable?: boolean;

  /**
   * Enable clear button
   * @default true
   */
  isClearable?: boolean;

  /**
   * Placeholder text
   * @default "Select..."
   */
  placeholder?: string;
}
