import type { HTMLAttributes } from "react";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Progress value (0-100)
   * @default 0
   */
  value?: number;
  
  /**
   * Maximum value
   * @default 100
   */
  max?: number;
  
  /**
   * Progress variant
   * @default "linear"
   */
  variant?: "linear" | "circular";
  
  /**
   * Progress size
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  
  /**
   * Color variant
   * @default "brand"
   */
  color?: "brand" | "success" | "warning" | "error" | "info";
  
  /**
   * Show percentage label
   * @default false
   */
  showLabel?: boolean;
  
  /**
   * Custom label (overrides percentage)
   */
  label?: string;
  
  /**
   * Indeterminate state (loading animation)
   * @default false
   */
  indeterminate?: boolean;
}
