import type { ReactNode } from "react";

export interface TooltipProps {
  /**
   * Tooltip trigger element
   */
  children: ReactNode;

  /**
   * Tooltip content
   */
  content: ReactNode;

  /**
   * Tooltip placement
   * @default "top"
   */
  placement?: "top" | "bottom" | "left" | "right";

  /**
   * Delay before showing tooltip (ms)
   * @default 200
   */
  delay?: number;

  /**
   * Disable tooltip
   * @default false
   */
  disabled?: boolean;

  /**
   * Additional className for tooltip content
   */
  className?: string;
}
