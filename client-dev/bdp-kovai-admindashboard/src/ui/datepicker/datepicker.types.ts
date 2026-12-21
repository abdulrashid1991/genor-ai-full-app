/**
 * DatePicker Component Props
 *
 * Date picker using react-datepicker with our design system.
 */
export interface DatePickerProps {
  /**
   * Selected date
   */
  selected?: Date | null;

  /**
   * Change handler
   */
  onChange: (date: Date | null) => void;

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
   * Date format
   * @default "MM/dd/yyyy"
   */
  dateFormat?: string;

  /**
   * Placeholder text
   * @default "Select date..."
   */
  placeholderText?: string;

  /**
   * Show time selector
   * @default false
   */
  showTimeSelect?: boolean;

  /**
   * Minimum date
   */
  minDate?: Date;

  /**
   * Maximum date
   */
  maxDate?: Date;

  /**
   * Disabled
   */
  disabled?: boolean;

  /**
   * Additional className
   */
  className?: string;

  /**
   * ID attribute
   */
  id?: string;

  /**
   * Name attribute
   */
  name?: string;

  /**
   * Any other react-datepicker props
   */
  [key: string]: any;
}
