import type { HTMLAttributes } from "react";

export interface PhoneInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /**
   * Current phone value
   */
  value?: string;
  
  /**
   * Default phone value (uncontrolled)
   */
  defaultValue?: string;
  
  /**
   * Callback when phone changes
   */
  onChange?: (value: string) => void;
  
  /**
   * Country code
   * @default "+1"
   */
  countryCode?: string;
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Error state
   */
  error?: string;
  
  /**
   * Placeholder
   */
  placeholder?: string;
}
