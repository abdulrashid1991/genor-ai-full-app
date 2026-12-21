import type { HTMLAttributes } from "react";

export interface ColorPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /**
   * Current color value (hex)
   */
  value?: string;
  
  /**
   * Default color value (uncontrolled)
   */
  defaultValue?: string;
  
  /**
   * Callback when color changes
   */
  onChange?: (color: string) => void;
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Show preset colors
   * @default true
   */
  showPresets?: boolean;
  
  /**
   * Preset colors
   */
  presets?: string[];
}
