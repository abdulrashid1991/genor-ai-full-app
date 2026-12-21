import type { HTMLAttributes } from "react";

export interface OTPInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /**
   * Number of OTP digits
   * @default 6
   */
  length?: number;
  
  /**
   * Current OTP value
   */
  value?: string;
  
  /**
   * Default OTP value (uncontrolled)
   */
  defaultValue?: string;
  
  /**
   * Callback when OTP changes
   */
  onChange?: (value: string) => void;
  
  /**
   * Callback when OTP is complete
   */
  onComplete?: (value: string) => void;
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Input type
   * @default "text"
   */
  type?: "text" | "number" | "password";
  
  /**
   * Error state
   * @default false
   */
  error?: boolean;
}
