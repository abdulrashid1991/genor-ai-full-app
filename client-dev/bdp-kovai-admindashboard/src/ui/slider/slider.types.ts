import type { HTMLAttributes } from "react";

export interface SliderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  /**
   * Current value
   */
  value?: number | [number, number];

  /**
   * Default value (uncontrolled)
   */
  defaultValue?: number | [number, number];

  /**
   * Callback when value changes
   */
  onChange?: (value: number | [number, number]) => void;

  /**
   * Minimum value
   * @default 0
   */
  min?: number;

  /**
   * Maximum value
   * @default 100
   */
  max?: number;

  /**
   * Step increment
   * @default 1
   */
  step?: number;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Show value label
   * @default false
   */
  showLabel?: boolean;

  /**
   * Slider size
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}
