import type { HTMLAttributes, ComponentType, ReactElement } from "react";
import type { LucideIcon } from "lucide-react";

export interface RatingProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /**
   * Current rating value
   */
  value?: number;

  /**
   * Default rating value (uncontrolled)
   */
  defaultValue?: number;

  /**
   * Callback when rating changes
   */
  onChange?: (value: number) => void;

  /**
   * Maximum rating
   * @default 5
   */
  max?: number;

  /**
   * Read-only mode
   * @default false
   */
  readOnly?: boolean;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Rating size
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Custom icon component or element (defaults to star)
   */
  icon?: LucideIcon | ComponentType<any> | ReactElement;
}
